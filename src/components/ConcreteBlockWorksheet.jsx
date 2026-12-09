import { blockCriteria } from '../data/concreteBlockAssay';
import { blockReferences, blockWorksheetCode, blockWorksheetTitle, compressionMachineLabel, identifyBlockSpecimens } from '../data/concreteBlockWorksheet';
import { OfficialPrintHeader } from './OfficialPrintHeader';
import { LabNumberInput } from './LabNumberInput';
import { formatLabNumber } from '../data/labNumbers';
import './ConcreteBlockWorksheet.css';

const metadata = [
  ['cliente', 'Cliente'],
  ['produccion', 'Fecha de producción', 'date'],
  ['recepcion', 'Fecha de recepción', 'date'],
  ['muestreo', 'Fecha de muestreo', 'date'],
  ['descripcion', 'Detalles adicionales de la muestra'],
  ['temperatura', 'Temperatura ambiental (°C)', 'number'],
  ['humedad', 'Humedad relativa (%)', 'number'],
  ['temperaturaCompresion', 'Temperatura en compresión (°C)', 'number'],
  ['humedadCompresion', 'Humedad relativa en compresión (%)', 'number'],
];
const signatures = [
  ['dimensionadoPor', 'Dimensionado por'],
  ['ensayadoPor', 'Ensayado por'],
  ['verificadoPor', 'Recibido y verificado por'],
];
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 13rem), 1fr))', gap: '0.75rem' };
const fmt = formatLabNumber;
const check = (value) => value == null ? 'Pendiente' : value ? 'Cumple' : 'No cumple';
const input = (key, label) => ({ key, label, input: true });
const output = (key, label) => ({ key, label });
const dimensionOutput = (key, label) => ({ key, label, format: (value) => fmt(value == null ? null : value * 10) });
const dimensions = [
  input('anchoSuperior', 'Ancho superior (mm)'), input('anchoInferior', 'Ancho inferior (mm)'), dimensionOutput('ancho', 'Ancho promedio (mm)'),
  input('largoCara1', 'Largo cara 1 (mm)'), input('largoCara2', 'Largo cara 2 (mm)'), dimensionOutput('largo', 'Largo promedio (mm)'),
  input('altoCara1', 'Alto cara 1 (mm)'), input('altoCara2', 'Alto cara 2 (mm)'), dimensionOutput('alto', 'Alto promedio (mm)'),
];
const thickness = [
  input('pared1', 'Pared 1 (mm)'), input('pared2', 'Pared 2 (mm)'), dimensionOutput('pared', 'Pared promedio (mm)'),
  input('tabique1', 'Tabique 1 (mm)'), input('tabique2', 'Tabique 2 (mm)'), dimensionOutput('tabique', 'Tabique promedio (mm)'),
  input('recibida', 'Masa recibida (kg)'), output('areaBruta', 'Área bruta (cm²)'),
];
const masses = [
  input('seca', 'Masa seca (kg)'), input('sumergida', 'Masa sumergida (kg)'), input('saturada', 'Masa saturada (kg)'),
  output('densidad', 'Densidad (kg/m³)'),
  { key: 'volumen', label: 'Volumen neto (m³)', format: (value) => fmt(value, 6) },
  output('areaNeta', 'Área neta (cm²)'),
  output('absorcion', 'Absorción (kg/m³)'), output('absorcionPct', 'Absorción (%)'),
];
const compression = [
  input('carga', 'Carga (kN)'), input('areaNeta', 'Área neta individual (cm²), opcional'), output('area', 'Área usada (cm²)'), output('mpa', 'Esfuerzo (MPa)'),
  output('psi', 'Esfuerzo (psi)'), { key: 'cumple', label: 'Criterio individual', format: check },
];

function SpecimenTable({ title, rows, columns, results, averages, conversions, offset = 0, onChange, generatedIds }) {
  return (
    <section>
      <h4>{title}</h4>
      <div className="table-responsive">
        <table className="custom-table">
          <thead>
            <tr>
              <th scope="col">Espécimen</th>
              {columns.map(({ key, label }) => <th key={key} scope="col">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <th scope="row">
                  {index + offset + 1}
                  {onChange && <input className="form-input" style={{ minWidth: '9rem' }} aria-label={`Identificación del espécimen ${index + offset + 1}`} readOnly={generatedIds} value={row.codigo ?? ''} onChange={(event) => onChange(index, 'codigo', event.target.value)} />}
                  {!onChange && row.codigo && ` · ${row.codigo}`}
                </th>
                {columns.map(({ key, label, input: editable, format = fmt }) => (
                  <td key={key}>
                    {editable && onChange ? (
                      <LabNumberInput
                        style={{ minWidth: '5.5rem' }}
                        min={0}
                        aria-label={`Espécimen ${index + offset + 1}, ${label}`}
                        value={row[key] ?? ''}
                        onChange={(value) => onChange(index, key, value)}
                      />
                    ) : editable ? fmt(row[key], 12) : format(results[index][key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><th scope="row">Promedio</th>{columns.map(({ key, format = fmt }) => <td key={key}>{format(averages[key])}</td>)}</tr>
          </tfoot>
        </table>
      </div>
      {conversions && <p>{conversions}</p>}
    </section>
  );
}

export function ConcreteBlockWorksheet({ data, results, onChange, saving, serviceOrders, onSelectOrder, compressionMachines, sampleCode, printView = false }) {
  const criteria = blockCriteria[data.uso];
  const checks = results.physicalChecks;
  const update = (key, value) => onChange({ ...data, [key]: value });
  const updateRow = (group) => !printView
    ? (index, key, value) => update(group, data[group].map((row, i) => i === index ? { ...row, [key]: value } : row))
    : undefined;
  const { promedios: avg } = results;
  const historicalOrder = data.informe?.orden || data.solicitud;
  const selectedOrder = data.ordenServicioId || (historicalOrder ? '__historical__' : '');
  const selectedMachine = data.maquinaId || (data.maquina ? '__historical__' : '');
  const generatedIds = Boolean(data.identificacionMadre?.trim());
  const imperial = (key, factor, unit) => avg[key] === null ? '—' : `${fmt(avg[key] * factor)} ${unit}`;
  const renderMetadata = (fields) => fields.map(([key, label, type = 'text']) => (
    <label className="form-group" key={key}>
      {label}
      {type === 'number' ? (
        <LabNumberInput min={key.startsWith('humedad') ? 0 : undefined} max={key.startsWith('humedad') ? 100 : undefined} value={data[key]} onChange={(value) => update(key, value)} />
      ) : (
        <input className="form-input" type={type} value={data[key] ?? ''} onChange={(event) => update(key, event.target.value)} />
      )}
    </label>
  ));
  const printMetadata = (fields) => (
    <dl className="block-worksheet-print-metadata">
      {fields.map(([key, label, type]) => <div key={key}><dt>{label}</dt><dd>{type === 'number' ? fmt(data[key], 12) : data[key] || '—'}</dd></div>)}
    </dl>
  );

  return (
    <fieldset aria-label={blockWorksheetCode} disabled={saving} style={{ minWidth: 0, display: 'grid', gap: '1rem', padding: '1rem' }}>
      <OfficialPrintHeader code={blockWorksheetCode} title={blockWorksheetTitle} marginBottom="0" />
      <p>Muestra de seis bloques · {blockReferences}</p>
      {printView ? printMetadata([
        ['identificacionMadre', 'Identificación de la muestra'],
        ['ordenImpresion', 'Orden de servicio'],
        ['uso', 'Uso'],
        ['medidaImpresion', 'Descripción de los bloques'],
        ['maquina', 'Máquina de ensayo'],
        ...metadata,
        ['fechaEnsayo', 'Fecha de ensayo'],
        ['responsable', 'Responsable'],
        ...(data.uso === 'Estructural' ? [['grado', 'Grado para absorción']] : []),
      ]) : <div style={grid}>
        <label className="form-group">
          Identificación de la muestra
          <input
            className="form-input"
            name="codigoMuestra"
            value={data.identificacionMadre ?? sampleCode ?? ''}
            aria-describedby="block-specimen-numbering"
            onChange={(event) => onChange(identifyBlockSpecimens(data, event.target.value))}
          />
          <small id="block-specimen-numbering">Del 1 al 3 para mediciones y propiedades físicas. Del 4 al 6 para compresión.</small>
        </label>
        <label className="form-group">
          Orden de servicio
          <select className="form-select" value={selectedOrder} onChange={(event) => onSelectOrder(event.target.value)}>
            <option value="">Seleccionar orden de servicio</option>
            {selectedOrder && !serviceOrders.some((order) => order.id === selectedOrder) && (
              <option value={selectedOrder}>{historicalOrder || selectedOrder} (registro anterior)</option>
            )}
            {serviceOrders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.numeroOrden || order.id}{order.clientNombre ? ` · ${order.clientNombre}` : ''}
              </option>
            ))}
          </select>
        </label>
        <label className="form-group">
          Uso
          <select className="form-select" value={data.uso} onChange={(event) => onChange({ ...data, uso: event.target.value, medida: '' })}>
            <option value="">Seleccionar uso</option>
            {Object.keys(blockCriteria).map((use) => <option key={use}>{use}</option>)}
          </select>
        </label>
        <label className="form-group">
          Descripción de los bloques
          <select className="form-select" value={data.medida} disabled={!criteria} onChange={(event) => update('medida', event.target.value)}>
            <option value="">{criteria ? 'Seleccionar tipo de bloque' : 'Seleccionar primero el uso'}</option>
            {Object.entries(criteria?.sizes ?? {}).map(([size, dimensions]) => (
              <option key={size} value={size}>Bloque hueco {size} pulg · {dimensions.join(' × ')} mm</option>
            ))}
          </select>
        </label>
        <label className="form-group">
          Máquina de ensayo
          <select className="form-select" value={selectedMachine} onChange={(event) => {
            const machineId = event.target.value;
            const machine = compressionMachines.find((item) => item.id === machineId);
            if (!machine && machineId) return;
            const description = machine ? [
              compressionMachineLabel(machine),
              machine.capacidad && `capacidad ${machine.capacidad}`,
              machine.certificateNo && `certificado de calibración ${machine.certificateNo}`,
              /^\d{4}-\d{2}-\d{2}$/.test(machine.lastCalibrationDate ?? '') && `fecha de calibración ${machine.lastCalibrationDate}`,
            ].filter(Boolean).join(', ') : '';
            onChange({ ...data, maquinaId: machineId, maquina: description });
          }}>
            <option value="">{compressionMachines.length ? 'Seleccionar máquina de compresión' : 'Sin máquinas de compresión en el inventario'}</option>
            {selectedMachine && !compressionMachines.some((machine) => machine.id === selectedMachine) && (
              <option value={selectedMachine}>{data.maquina || selectedMachine} (registro anterior)</option>
            )}
            {compressionMachines.map((machine) => <option key={machine.id} value={machine.id}>{compressionMachineLabel(machine)}</option>)}
          </select>
        </label>
        {renderMetadata(metadata)}
        {data.uso === 'Estructural' && (
          <label className="form-group">
            Grado para absorción
            <select className="form-select" value={data.grado ?? ''} onChange={(event) => update('grado', event.target.value)}>
              <option value="">Seleccionar grado</option><option>N.1</option><option>S.1</option>
            </select>
          </label>
        )}
      </div>}
      <SpecimenTable title="1. Dimensiones globales" rows={data.fisicos} columns={dimensions} results={results.fisicos} averages={avg} onChange={updateRow('fisicos')} generatedIds={generatedIds}
        conversions={`Promedios en pulgadas · Ancho ${imperial('ancho', 1 / 2.54, 'pulg')} · Largo ${imperial('largo', 1 / 2.54, 'pulg')} · Alto ${imperial('alto', 1 / 2.54, 'pulg')}`} />
      <SpecimenTable title="2. Espesores" rows={data.fisicos} columns={thickness} results={results.fisicos} averages={avg} onChange={updateRow('fisicos')} generatedIds={generatedIds}
        conversions={`Promedios en pulgadas · Pared ${imperial('pared', 1 / 2.54, 'pulg')} · Tabique ${imperial('tabique', 1 / 2.54, 'pulg')}`} />
      <SpecimenTable title="3. Masas" rows={data.fisicos} columns={masses} results={results.fisicos} averages={avg} onChange={updateRow('fisicos')} generatedIds={generatedIds}
        conversions={`Promedios en sistema inglés · Densidad ${imperial('densidad', 0.0624, 'lb/pie³')} · Volumen ${imperial('volumen', 35.3146667, 'pie³')} · Área neta ${imperial('areaNeta', 1 / 6.4516, 'pulg²')} · Absorción ${imperial('absorcion', 0.0624, 'lb/pie³')}`} />
      {data.fisicos.map((row, index) => {
        const result = results.fisicos[index];
        if (row.seca && row.sumergida && row.saturada && result.volumen === null) {
          return <p key={index}>Espécimen {index + 1}. Revisa las masas. La masa saturada debe ser mayor que la sumergida y al menos igual a la seca.</p>;
        }
        if (result.volumen !== null && result.alto !== null && result.areaNeta === null) {
          return <p key={index}>Espécimen {index + 1}. El área neta calculada supera el área bruta. Revisa las masas y dimensiones.</p>;
        }
        return null;
      })}
      <SpecimenTable title="4. Resistencia a la compresión" rows={data.compresion} columns={compression} results={results.compresion}
        averages={{ mpa: results.promedioMpa, psi: results.promedioPsi, cumple: results.cumpleCompresion }} offset={3} onChange={updateRow('compresion')} generatedIds={generatedIds} />
      <p>Si dejas en blanco el área neta individual, el cálculo usa el área neta promedio de los tres especímenes de propiedades físicas.</p>
      {criteria && (
        <div>
          <p>Compresión · {criteria.individual} psi por unidad y {criteria.average} psi de promedio. Resultado del grupo · {check(results.cumpleCompresion)}.</p>
          <p>Densidad · {checks.densidad ?? 'Pendiente'}.</p>
          {checks.unidades.map((unit, index) => (
            <p key={index}>Espécimen {index + 1} · Dimensiones {check(unit.dimensiones)} · Pared {check(unit.paredExterna)} · Tabique {check(unit.paredInterna)}.</p>
          ))}
          {criteria.sizes[data.medida]?.[0] === 295 && <p>Revisión manual del espesor exterior para 12 pulgadas. La tabla presenta dos mínimos.</p>}
          {data.uso === 'Estructural' && <p>Absorción · {check(checks.absorcion)} · Límite {fmt(checks.limiteAbsorcion)} lb/pie³.</p>}
        </div>
      )}
      {printView ? printMetadata([...signatures, ['observaciones', 'Observaciones']]) : <div style={grid}>{renderMetadata(signatures)}</div>}
    </fieldset>
  );
}
