import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Pencil, Plus } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { ConcreteBlockAssayFields } from './ConcreteBlockAssayFields';
import { ConcreteBlockWorksheet } from './ConcreteBlockWorksheet';
import { BlockReportFields, ConcreteBlockReport } from './ConcreteBlockReport';
import { blockAssayType, blockDimensions, evaluateBlocks } from '../data/concreteBlockAssay';
import { parseLabNumber } from '../data/labNumbers';
import { blockReferences, blockWorksheetCode, calculateBlockWorksheet, describeBlockSample, identifyBlockSpecimens, isCompressionMachine, newBlockWorksheet, normalizeBlockWorksheetUnits } from '../data/concreteBlockWorksheet';

const endpoint = '/lab-assays';
const units = ['Concreto', 'Geotecnia'];
const concreteAssayTypes = [
  blockAssayType,
  'Ensayo de cilindros',
  'Ensayo de vigas',
  'Ensayo de tubos',
];
const fields = [
  { name: 'tipoEnsayo', label: 'Tipo de ensayo', required: true },
  { name: 'codigoMuestra', label: 'Código de muestra' },
  { name: 'norma', label: 'Norma' },
  { name: 'fechaEnsayo', label: 'Fecha del ensayo', type: 'date' },
  { name: 'responsable', label: 'Responsable' },
];

export function LabAssaysModule() {
  const { serviceOrders = [], clients = [], equipments = [] } = useApp();
  const [unit, setUnit] = useState(units[0]);
  const [records, setRecords] = useState([]);
  const [draft, setDraft] = useState(null);
  const [blockData, setBlockData] = useState(null);
  const [worksheet, setWorksheet] = useState(null);
  const [report, setReport] = useState(null);
  const [printSheet, setPrintSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [editorSession, setEditorSession] = useState(0);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const editorTitle = useRef(null);
  const editorForm = useRef(null);
  const edited = useRef(false);
  const editRevision = useRef(0);
  const saveInFlight = useRef(false);
  const busy = saving !== null || deletingId !== null;
  const editorLocked = saving === 'manual' || deletingId !== null;
  const unitRecords = records.filter((record) => record.seccion === unit);
  const worksheetResults = worksheet ? calculateBlockWorksheet(worksheet) : null;
  const compressionMachines = equipments.filter(isCompressionMachine);

  function printBlockWorksheet(sheet, assay) {
    const data = {
      ...normalizeBlockWorksheetUnits(sheet),
      identificacionMadre: sheet.identificacionMadre ?? assay.codigoMuestra,
      ordenImpresion: sheet.informe?.orden ?? (assay.numeroOrden || sheet.solicitud),
      medidaImpresion: describeBlockSample({ ...sheet, descripcion: '' }, 'mm'),
      fechaEnsayo: assay.fechaEnsayo,
      responsable: assay.responsable,
      observaciones: assay.observaciones,
    };
    const clearPrint = () => setPrintSheet(null);
    window.addEventListener('afterprint', clearPrint, { once: true });
    flushSync(() => setPrintSheet({ data, results: calculateBlockWorksheet(sheet) }));
    window.print();
  }

  function openAssay(record) {
    edited.current = false;
    setError('');
    setSaveMessage('');
    setEditorSession((current) => current + 1);
    setDraft(record);
    setBlockData(record?.datosEntrada?.bloques ?? null);
    let savedWorksheet = record?.datosEntrada?.hojaBloques;
    if (savedWorksheet && savedWorksheet.identificacionMadre == null && record.codigoMuestra?.trim() &&
        ![...savedWorksheet.fisicos, ...savedWorksheet.compresion].some(({ codigo }) => codigo?.trim())) {
      savedWorksheet = identifyBlockSpecimens(savedWorksheet, record.codigoMuestra);
    }
    setWorksheet(savedWorksheet ? {
      ...normalizeBlockWorksheetUnits(savedWorksheet),
      ordenServicioId: savedWorksheet.ordenServicioId ?? record.ordenServicioId,
      informe: { ...savedWorksheet.informe, orden: savedWorksheet.informe?.orden ?? record.numeroOrden },
    } : (
      unit === 'Concreto' && record?.tipoEnsayo === blockAssayType && !record.id ? newBlockWorksheet() : null
    ));
  }

  function editAssay(record) {
    if (draft?.id !== record.id) {
      if (edited.current && !window.confirm('¿Descartar los cambios sin guardar y abrir este ensayo?')) return;
      openAssay(record);
    }
    window.requestAnimationFrame(() => editorTitle.current?.focus());
  }

  function markEdited() {
    edited.current = true;
    editRevision.current += 1;
    setSaveMessage('Cambios sin guardar.');
  }

  function moveToNextField(event) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing ||
        !(event.target instanceof HTMLInputElement) ||
        ['button', 'submit', 'reset'].includes(event.target.type)) return;

    event.preventDefault();
    const selector = 'input:not([type="hidden"]):not([readonly]), select, textarea';
    const fields = Array.from(event.currentTarget.querySelectorAll(selector)).filter((field) => (
      !field.matches(':disabled, [readonly]') && field.getClientRects().length > 0
    ));
    const currentIndex = fields.indexOf(event.target);
    if (currentIndex !== -1) fields[currentIndex + 1]?.focus();
  }

  async function deleteAssay(record) {
    if (busy) return;
    const label = record.codigoMuestra || record.id;
    if (!window.confirm(`¿Borrar definitivamente el ensayo ${label}? Si está abierto, también se descartarán sus cambios sin guardar.`)) return;

    setDeletingId(record.id);
    setError('');
    try {
      await api.delete(`${endpoint}/${encodeURIComponent(record.id)}`);
      setRecords((current) => current.filter(({ id }) => id !== record.id));
      if (draft?.id === record.id) openAssay(null);
    } catch (failure) {
      setError(`No se pudo borrar el ensayo. ${failure.message}`);
    } finally {
      setDeletingId(null);
    }
  }

  function selectServiceOrder(orderId) {
    const order = serviceOrders.find((item) => item.id === orderId);
    if (!order && orderId) return;
    if (!order) {
      setWorksheet({
        ...worksheet,
        ordenServicioId: '',
        solicitud: '',
        informe: { ...worksheet.informe, orden: '' },
      });
      return;
    }
    const client = clients.find((item) => item.id === order.clientId);
    setWorksheet({
      ...worksheet,
      ordenServicioId: order.id,
      cliente: order.clientNombre || client?.nombreEmpresa || '',
      informe: {
        ...worksheet.informe,
        orden: order.numeroOrden || order.id,
        contacto: order.responsableProyecto || order.clientContacto || client?.responsableProyecto || client?.contactoNombre || '',
        direccion: order.clientDireccion || order.direccion || client?.direccion || '',
        telefono: order.clientTelefono || order.telefono || client?.telefono || client?.celular || '',
        proyecto: order.proyecto || order.nombreProyecto || '',
        ubicacion: order.ubicacionProyecto || order.ubicacion || '',
      },
    });
  }

  useEffect(() => {
    const controller = new AbortController();
    api.get(endpoint, { signal: controller.signal })
      .then(setRecords)
      .catch((failure) => {
        if (!controller.signal.aborted) setError(`No se pudieron cargar los ensayos. ${failure.message}`);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  function selectUnit(nextUnit) {
    if (nextUnit === unit || busy) return;
    setUnit(nextUnit);
    openAssay(null);
  }

  async function saveAssay(form, automatic = false) {
    if (!draft || busy || saveInFlight.current) return;

    const formData = new FormData(form);
    const payload = Object.fromEntries(
      Array.from(formData, ([name, value]) => [name, value.trim()]),
    );
    if (!payload.tipoEnsayo) {
      setError('Escribe el tipo de ensayo.');
      return;
    }
    if (blockData) {
      const results = evaluateBlocks(blockData);
      const invalidUnit = results.unidades.findIndex((result, index) => (
        result.psi === null ||
        [...blockDimensions, 'paredInterna', 'paredExterna'].some((name) => !(parseLabNumber(blockData.unidades[index][name]) > 0))
      ));
      if (invalidUnit !== -1) {
        setError(`Revisa la unidad ${invalidUnit + 1}. Ingresa mediciones mayores que cero y un área hueca menor que el área total.`);
        return;
      }
      payload.datosEntrada = { ...draft.datosEntrada, bloques: blockData };
      payload.resultados = { ...draft.resultados, bloques: results };
    }
    if (worksheet) {
      payload.formatoSgc = blockWorksheetCode;
      payload.cliente = worksheet.cliente?.trim() ?? '';
      payload.equipoUtilizado = worksheet.maquina?.trim() ?? '';
      payload.ordenServicioId = worksheet.ordenServicioId || null;
      if (worksheet.informe) {
        payload.numeroOrden = worksheet.informe.orden?.trim() ?? (worksheet.solicitud || draft.numeroOrden);
        payload.proyecto = worksheet.informe.proyecto?.trim() ?? draft.proyecto;
        payload.ubicacion = worksheet.informe.ubicacion?.trim() ?? draft.ubicacion;
      }
      payload.datosEntrada = { ...draft.datosEntrada, hojaBloques: worksheet };
      payload.resultados = { ...draft.resultados, hojaBloques: worksheetResults };
    }

    const savedRevision = editRevision.current;
    saveInFlight.current = true;
    setSaving(automatic ? 'automatic' : 'manual');
    setError('');
    setSaveMessage(automatic ? 'Guardando automáticamente…' : '');
    try {
      const saved = draft.id
        ? await api.put(`${endpoint}/${encodeURIComponent(draft.id)}`, payload)
        : await api.post(endpoint, { ...payload, seccion: unit });
      setRecords((current) => draft.id
        ? current.map((record) => record.id === saved.id ? saved : record)
        : [saved, ...current]);
      setDraft(saved);
      if (editRevision.current === savedRevision) {
        edited.current = false;
        setSaveMessage(automatic ? 'Guardado automáticamente.' : 'Datos guardados.');
      }
    } catch (failure) {
      setSaveMessage('Cambios sin guardar.');
      setError(`No se pudo guardar el ensayo. ${failure.message}`);
    } finally {
      saveInFlight.current = false;
      setSaving(null);
    }
  }

  const autosave = useEffectEvent(() => {
    const form = editorForm.current;
    if (edited.current && form?.checkValidity()) void saveAssay(form, true);
  });
  const worksheetOpen = worksheet !== null;
  useEffect(() => {
    if (!worksheetOpen) return;
    const timer = window.setInterval(() => autosave(), 5000);
    return () => window.clearInterval(timer);
  }, [worksheetOpen, editorSession]);

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <h1>ENSAYOS</h1>
      <nav aria-label="Unidades de ensayo" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {units.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={unit === name}
            className={`btn ${unit === name ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => selectUnit(name)}
            disabled={busy || Boolean(draft && unit !== name)}
          >
            {name}
          </button>
        ))}
      </nav>
      <section aria-labelledby="assay-unit-heading" className="glass-card" style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
        <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <h2 id="assay-unit-heading">Unidad de {unit}</h2>
          {unit === 'Geotecnia' && (
            <button type="button" className="btn btn-primary" disabled={loading || busy || Boolean(draft)} onClick={() => openAssay({})}>
              <Plus size={16} /> Nuevo ensayo
            </button>
          )}
        </header>
        {unit === 'Concreto' && (
          <div role="group" aria-label="Tipos de ensayo de concreto" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {concreteAssayTypes.map((type) => (
              <button
                key={type}
                type="button"
                className="btn btn-primary"
                disabled={loading || busy || Boolean(draft)}
                onClick={() => openAssay({ tipoEnsayo: type })}
              >
                {type}
              </button>
            ))}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        {draft && (
          <form key={editorSession} ref={editorForm} onSubmit={(event) => {
            event.preventDefault();
            void saveAssay(event.currentTarget);
          }} onKeyDown={moveToNextField} onChangeCapture={markEdited} style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
              <h3 ref={editorTitle} tabIndex={-1} style={{ scrollMarginTop: '6rem', marginRight: 'auto' }}>{draft.id ? 'Editar ensayo' : 'Registrar ensayo'}</h3>
              <button type="submit" className="btn btn-primary" disabled={busy}>{saving ? 'Guardando…' : 'Guardar datos'}</button>
              {saveMessage && <span role="status">{saveMessage}</span>}
            </div>
            <fieldset disabled={editorLocked} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))', gap: '0.75rem', border: 0, padding: 0, margin: 0 }}>
              {fields.filter(({ name }) => !worksheet || name !== 'codigoMuestra').map(({ name, label, type = 'text', required }) => (
                <label className="form-group" key={name}>
                  {label}
                  <input
                    className="form-input"
                    name={name}
                    type={type}
                    required={required}
                    readOnly={Boolean((blockData || worksheet) && name === 'tipoEnsayo')}
                    defaultValue={draft[name] ?? (worksheet && name === 'norma' ? blockReferences : '')}
                  />
                </label>
              ))}
              <label className="form-group">
                Observaciones
                <textarea className="form-textarea" name="observaciones" defaultValue={draft.observaciones ?? ''} />
              </label>
            </fieldset>
            {blockData && <ConcreteBlockAssayFields data={blockData} onChange={setBlockData} saving={editorLocked} />}
            {worksheet && (
              <>
                <ConcreteBlockWorksheet
                  data={worksheet}
                  results={worksheetResults}
                  onChange={setWorksheet}
                  saving={editorLocked}
                  serviceOrders={serviceOrders}
                  onSelectOrder={selectServiceOrder}
                  compressionMachines={compressionMachines}
                  sampleCode={draft.codigoMuestra}
                />
                <BlockReportFields
                  info={worksheet.informe ?? {}}
                  onChange={(informe) => setWorksheet({ ...worksheet, informe })}
                  saving={editorLocked}
                />
              </>
            )}
            {!blockData && !worksheet && unit === 'Concreto' && draft.tipoEnsayo === blockAssayType && (
              <div><button type="button" className="btn btn-secondary" disabled={busy} onClick={() => {
                markEdited();
                setWorksheet(newBlockWorksheet());
              }}>Agregar hoja HC-LSMCH-002</button></div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={busy}>{saving ? 'Guardando…' : 'Guardar datos'}</button>
              {saveMessage && <span aria-hidden="true">{saveMessage}</span>}
              {worksheet && (
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={(event) => setReport({
                  assay: { ...draft, ...Object.fromEntries(new FormData(event.currentTarget.form)) },
                  worksheet,
                  results: worksheetResults,
                })}>
                  Generar informe
                </button>
              )}
              {worksheet && (
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={(event) => printBlockWorksheet(
                  worksheet, { ...draft, ...Object.fromEntries(new FormData(event.currentTarget.form)) },
                )}>
                  Imprimir hoja de cálculo
                </button>
              )}
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => {
                if (!edited.current || window.confirm('¿Cerrar el ensayo y descartar los cambios sin guardar?')) openAssay(null);
              }}>Cerrar</button>
            </div>
          </form>
        )}
        {loading && <p role="status">Cargando ensayos…</p>}
        {!loading && !error && unitRecords.length === 0 && <p>Aún no hay ensayos registrados en esta unidad.</p>}
        {unitRecords.length > 0 && (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  {fields.map(({ name, label }) => <th key={name} scope="col">{label}</th>)}
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {unitRecords.map((record) => (
                  <tr key={record.id}>
                    {fields.map(({ name }) => <td key={name}>{record[name] || '—'}</td>)}
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => editAssay(record)}>
                          <Pencil size={14} /> Editar
                        </button>
                        {record.datosEntrada?.hojaBloques && (
                          <>
                            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => {
                              const savedWorksheet = record.datosEntrada.hojaBloques;
                              setReport({ assay: record, worksheet: savedWorksheet, results: calculateBlockWorksheet(savedWorksheet) });
                            }}>
                              Generar informe
                            </button>
                            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => printBlockWorksheet(record.datosEntrada.hojaBloques, record)}>
                              Imprimir hoja de cálculo
                            </button>
                          </>
                        )}
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => deleteAssay(record)} style={{ color: '#b91c1c' }}>
                          {deletingId === record.id ? 'Borrando…' : 'Borrar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {report && <ConcreteBlockReport {...report} onClose={() => setReport(null)} />}
      {printSheet && createPortal(
        <div className="block-worksheet-print"><ConcreteBlockWorksheet {...printSheet} printView /></div>,
        document.body,
      )}
    </div>
  );
}
