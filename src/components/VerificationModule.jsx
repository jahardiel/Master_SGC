import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  Plus,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Printer,
  Edit,
  Trash2,
  FileText,
} from 'lucide-react';

export const VERIFICATION_CRITERIA_RT008 = [
  { id: 1, text: 'Cumple con los parámetros de exactitud, precisión, linealidad, tolerancias o concentraciones solicitadas en las especificaciones técnicas.' },
  { id: 2, text: 'Cumple con las especificaciones técnicas de la orden de compra (normas ASTM/ISO, rangos, tamaño, dureza, capacidad, etc.).' },
  { id: 3, text: 'Las unidades de medida del equipo son coherentes con los métodos del laboratorio.' },
  { id: 4, text: 'El equipo es apto para el uso previsto (ensayo o medición específica).' },
  { id: 5, text: 'Se dispone de certificado de calibración (de fábrica o laboratorio externo).' },
  { id: 6, text: 'El equipo requiere calibración/verificación inicial antes de su puesta en servicio.' },
  { id: 7, text: 'El equipo incluye todos los componentes necesarios para su puesta en marcha (cables, baterías, sensores, accesorios).' },
  { id: 8, text: 'El equipo enciende y opera correctamente.' },
  { id: 9, text: 'No presenta daños físicos ni defectos visibles.' },
  { id: 10, text: 'Se entrega manual de uso y mantenimiento (físico o digital).' },
  { id: 11, text: 'Cuenta con garantía mínima de un (1) año.' },
  { id: 12, text: 'Se dispone de soporte técnico y repuestos.' },
  { id: 13, text: 'Requiere condiciones especiales de almacenaje (temperatura, humedad, protección).' },
  { id: 14, text: 'Se definen las condiciones ambientales de operación.' },
];

export const VerificationModule = () => {
  const {
    verificationsRt008,
    addVerificationRt008,
    updateVerificationRt008,
    deleteVerificationRt008,
    acquisitions,
    equipments,
    currentRole,
    selectedAcquisitionForRt008,
    setSelectedAcquisitionForRt008,
    setActiveModule,
    setSelectedEquipmentForResume,
  } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [editingVerification, setEditingVerification] = useState(null);
  const [printTarget, setPrintTarget] = useState(null);

  const initialChecklist = VERIFICATION_CRITERIA_RT008.reduce((acc, c) => {
    acc[c.id] = 'SI';
    return acc;
  }, {});

  const [formData, setFormData] = useState({
    tipoFondo: 'Funcionamiento',
    ordenCompraNo: '',
    solicitudNo: '',
    tipoBienAdquirido: 'Equipo de Medición',
    nombreBienAdquirido: '',
    marca: '',
    modelo: '',
    serie: '',
    proveedor: '',
    fechaRecibido: new Date().toISOString().split('T')[0],
    idAsignado: '',
    checklist: initialChecklist,
    dictamen: 'Aprobado para Uso',
    observaciones: 'Verificación técnica realizada con éxito conforme a las especificaciones solicitadas en la orden de compra.',
    verificadoPor: 'LICDO. JUAN QUIEL (RESPONSABLE TÉCNICO)',
    fechaVerificado: new Date().toISOString().split('T')[0],
    revisadoPor: 'ING. AMIR ATENCIO (JEFE DE LABORATORIO)',
    fechaRevisado: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (selectedAcquisitionForRt008) {
      const acq = selectedAcquisitionForRt008;
      setEditingVerification(null);
      let bienTipo = 'Equipo de Medición';
      if (acq.tipoEquipo === 'EA') bienTipo = 'Equipo Auxiliar';
      if (acq.tipoEquipo === 'CR') bienTipo = 'Insumos';
      if (acq.tipoEquipo === 'HE') bienTipo = 'Herramientas';

      setFormData({
        tipoFondo: acq.fondosDe?.includes('FTP') ? 'FTP' : 'Funcionamiento',
        ordenCompraNo: `OC-UTP-${acq.id}`,
        solicitudNo: `SOL-${Date.now().toString().slice(-4)}`,
        tipoBienAdquirido: bienTipo,
        nombreBienAdquirido: acq.nombreEquipoBien || '',
        marca: acq.especificacionMarca || '',
        modelo: acq.especificacionCatalogo || '',
        serie: acq.noActivoUtp || '',
        proveedor: acq.especificacionProveedor || '',
        fechaRecibido: acq.fechaRecepcion || new Date().toISOString().split('T')[0],
        idAsignado: acq.noIdAsignado || '',
        checklist: initialChecklist,
        dictamen: 'Aprobado para Uso',
        observaciones: `Verificación correspondiente a la recepción RT-LSMCH-006 (${acq.noIdAsignado}).`,
        verificadoPor: acq.evaluadoPor || 'LICDO. JUAN QUIEL (RESPONSABLE TÉCNICO)',
        fechaVerificado: new Date().toISOString().split('T')[0],
        revisadoPor: acq.recibidoPor || 'ING. AMIR ATENCIO (JEFE DE LABORATORIO)',
        fechaRevisado: new Date().toISOString().split('T')[0],
      });
      setShowModal(true);
      setSelectedAcquisitionForRt008(null);
    }
  }, [selectedAcquisitionForRt008]);

  const handleOpenModal = () => {
    setEditingVerification(null);
    setFormData({
      tipoFondo: 'Funcionamiento',
      ordenCompraNo: `OC-UTP-${Date.now().toString().slice(-4)}`,
      solicitudNo: `SOL-${Date.now().toString().slice(-4)}`,
      tipoBienAdquirido: 'Equipo de Medición',
      nombreBienAdquirido: '',
      marca: '',
      modelo: '',
      serie: '',
      proveedor: '',
      fechaRecibido: new Date().toISOString().split('T')[0],
      idAsignado: '',
      checklist: initialChecklist,
      dictamen: 'Aprobado para Uso',
      observaciones: 'Verificación realizada sin novedades.',
      verificadoPor: 'LICDO. JUAN QUIEL (RESPONSABLE TÉCNICO)',
      fechaVerificado: new Date().toISOString().split('T')[0],
      revisadoPor: 'ING. AMIR ATENCIO (JEFE DE LABORATORIO)',
      fechaRevisado: new Date().toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleEdit = (ver) => {
    setEditingVerification(ver);
    setFormData({
      tipoFondo: ver.tipoFondo || 'Funcionamiento',
      ordenCompraNo: ver.ordenCompraNo || '',
      solicitudNo: ver.solicitudNo || '',
      tipoBienAdquirido: ver.tipoBienAdquirido || 'Equipo de Medición',
      nombreBienAdquirido: ver.nombreBienAdquirido || '',
      marca: ver.marca || '',
      modelo: ver.modelo || '',
      serie: ver.serie || '',
      proveedor: ver.proveedor || '',
      fechaRecibido: ver.fechaRecibido || new Date().toISOString().split('T')[0],
      idAsignado: ver.idAsignado || '',
      checklist: ver.checklist || initialChecklist,
      dictamen: ver.dictamen || 'Aprobado para Uso',
      observaciones: ver.observaciones || '',
      verificadoPor: ver.verificadoPor || '',
      fechaVerificado: ver.fechaVerificado || '',
      revisadoPor: ver.revisadoPor || '',
      fechaRevisado: ver.fechaRevisado || '',
    });
    setShowModal(true);
  };

  const handleDelete = (ver) => {
    if (window.confirm(`¿Seguro que desea eliminar la ficha de verificación RT-LSMCH-008 para "${ver.nombreBienAdquirido}" (${ver.idAsignado})?`)) {
      deleteVerificationRt008(ver.id);
    }
  };

  const handleChecklistChange = (criterionId, val) => {
    setFormData((prev) => ({
      ...prev,
      checklist: {
        ...prev.checklist,
        [criterionId]: val,
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingVerification) {
      updateVerificationRt008(editingVerification.id, formData);
    } else {
      addVerificationRt008(formData);
    }

    setShowModal(false);
  };

  const handleGoToResume = (idAsignado) => {
    const eq = equipments.find((e) => e.code === idAsignado);
    if (eq) {
      setSelectedEquipmentForResume(eq);
      setActiveModule('resume');
    }
  };

  const handlePrintVerification = (ver) => {
    setPrintTarget(ver);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Membrete Oficial RT-LSMCH-008 */}
      <div
        className="glass-card no-print"
        style={{
          padding: '1.25rem 1.5rem',
          background: 'var(--bg-surface)',
          border: '1.5px solid var(--border-color-highlight)',
          display: 'grid',
          gridTemplateColumns: '120px 1fr 220px',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <img src="/utp-logo.png" alt="UTP Logo" style={{ height: '44px', width: 'auto', objectFit: 'contain' }} />
          <div style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '2px', textTransform: 'uppercase' }}>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ</div>
        </div>

        <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border-color)', borderRight: '1px solid var(--border-color)', padding: '0 1rem' }}>
          <h2 style={{ fontSize: '1.05rem', margin: 0, color: 'var(--text-primary)' }}>
            LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
          </h2>
          <div style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 700, marginTop: '2px' }}>
            REGISTROS TÉCNICOS — RT-LSMCH-008 (Revisión 01)
          </div>
          <h1 style={{ fontSize: '1.05rem', margin: '0.4rem 0 0 0', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
            VERIFICACIÓN DE LOS EQUIPOS, INSUMOS O HERRAMIENTAS ADQUIRIDAS MEDIANTE COMPRA
          </h1>
        </div>

        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div><strong>DOC:</strong> RT-LSMCH-008</div>
          <div><strong>REVISIÓN:</strong> 01</div>
          <div><strong>VERIFICADO POR:</strong> LICDO. JUAN QUIEL</div>
          <div><strong>REVISADO POR:</strong> ING. AMIR ATENCIO</div>
        </div>
      </div>

      {/* Acciones */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck style={{ color: 'var(--accent)' }} /> Fichas de Verificación de Compras Registradas (RT-LSMCH-008)
        </h3>

        {currentRole.canEdit && (
          <button onClick={handleOpenModal} className="btn btn-primary">
            <Plus size={18} /> Nueva Verificación RT-LSMCH-008
          </button>
        )}
      </div>

      {/* Tabla RT-LSMCH-008 */}
      <div className="table-responsive glass-card no-print">
        <table className="custom-table" style={{ fontSize: '0.8rem' }}>
          <thead>
            <tr>
              <th>Fecha Recibido</th>
              <th>No. ID Asignado</th>
              <th>Nombre del Bien Adquirido</th>
              <th>Tipo de bien</th>
              <th>Marca / Modelo</th>
              <th>Serie / Activo</th>
              <th>Proveedor</th>
              <th>Orden Compra</th>
              <th>Dictamen Final</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {verificationsRt008.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  Sin registros de verificación en el formato RT-LSMCH-008.
                </td>
              </tr>
            ) : (
              verificationsRt008.map((ver) => (
                <tr key={ver.id}>
                  <td style={{ fontWeight: 600 }}>{ver.fechaRecibido}</td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace' }}>{ver.idAsignado}</td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{ver.nombreBienAdquirido}</td>
                  <td>{ver.tipoBienAdquirido}</td>
                  <td>{ver.marca} / {ver.modelo}</td>
                  <td>{ver.serie}</td>
                  <td style={{ fontSize: '0.75rem' }}>{ver.proveedor}</td>
                  <td style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>{ver.ordenCompraNo}</td>
                  <td>
                    <span
                      className={`badge ${
                        ver.dictamen === 'Aprobado para Uso' ? 'badge-vigente' :
                        ver.dictamen === 'Aprobado con restricciones' ? 'badge-proximo' :
                        'badge-vencido'
                      }`}
                    >
                      {ver.dictamen}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'flex-end' }}>
                      <button onClick={() => handlePrintVerification(ver)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Imprimir Formato RT-LSMCH-008">
                        <Printer size={14} />
                      </button>
                      <button onClick={() => handleGoToResume(ver.idAsignado)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem', color: 'var(--accent)' }} title="Hoja de Vida">
                        <FileText size={14} />
                      </button>
                      {currentRole.canEdit && (
                        <button onClick={() => handleEdit(ver)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Editar Verificación">
                          <Edit size={14} />
                        </button>
                      )}
                      {currentRole.canAdmin && (
                        <button onClick={() => handleDelete(ver)} className="btn btn-danger" style={{ padding: '0.35rem 0.5rem' }} title="Eliminar Verificación">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Captura / Edición RT-LSMCH-008 */}
      {showModal && (
        <div className="modal-overlay no-print">
          <div className="modal-content" style={{ maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', color: 'var(--accent)' }}>
              {editingVerification ? 'Editar Ficha RT-LSMCH-008' : 'Registrar Ficha Oficial RT-LSMCH-008 (Verificación de Compra)'}
            </h3>

            <form onSubmit={handleSubmit}>
              {/* Sección 1: Datos de Adquisición */}
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', marginBottom: '0.75rem', fontWeight: 700 }}>
                  📋 1. DATOS GENERALES DE ADQUISICIÓN
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.8rem', marginBottom: '0.8rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Tipo de Fondo *</label>
                    <select
                      className="form-select"
                      value={formData.tipoFondo}
                      onChange={(e) => setFormData({ ...formData, tipoFondo: e.target.value })}
                    >
                      <option value="Funcionamiento">Funcionamiento</option>
                      <option value="Inversiones">Inversiones</option>
                      <option value="FTP">FTP</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Orden de Compra No. *</label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      value={formData.ordenCompraNo}
                      onChange={(e) => setFormData({ ...formData, ordenCompraNo: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Solicitud No.</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.solicitudNo}
                      onChange={(e) => setFormData({ ...formData, solicitudNo: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.8rem', marginBottom: '0.8rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Tipo de bien Adquirido *</label>
                    <select
                      className="form-select"
                      value={formData.tipoBienAdquirido}
                      onChange={(e) => setFormData({ ...formData, tipoBienAdquirido: e.target.value })}
                    >
                      <option value="Equipo de Medición">Equipo de Medición</option>
                      <option value="Equipo Auxiliar">Equipo Auxiliar</option>
                      <option value="Insumos">Insumos</option>
                      <option value="Herramientas">Herramientas</option>
                      <option value="Accesorio de Equipo">Accesorio de Equipo</option>
                      <option value="Otros">Otros</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
                    <label className="form-label">Nombre del bien Adquirido *</label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      value={formData.nombreBienAdquirido}
                      onChange={(e) => setFormData({ ...formData, nombreBienAdquirido: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.8rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Marca</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.marca}
                      onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Modelo</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.modelo}
                      onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Serie</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.serie}
                      onChange={(e) => setFormData({ ...formData, serie: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Proveedor</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.proveedor}
                      onChange={(e) => setFormData({ ...formData, proveedor: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '0.8rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Fecha de Recibido *</label>
                    <input
                      type="date"
                      className="form-input"
                      required
                      value={formData.fechaRecibido}
                      onChange={(e) => setFormData({ ...formData, fechaRecibido: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                      ID Asignado (LSMCH-*) *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      value={formData.idAsignado}
                      onChange={(e) => setFormData({ ...formData, idAsignado: e.target.value })}
                      style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)' }}
                    />
                  </div>
                </div>
              </div>

              {/* Sección 2: Checklist 14 Criterios */}
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', marginBottom: '0.6rem', fontWeight: 700 }}>
                  🔍 2. VERIFICACIÓN DE LAS ESPECIFICACIONES TÉCNICAS SOLICITADAS
                </h4>

                <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--bg-input)', textAlign: 'left' }}>
                        <th style={{ padding: '0.5rem', width: '35px', textAlign: 'center' }}>No.</th>
                        <th style={{ padding: '0.5rem' }}>DESCRIPCIÓN DE ESPECIFICACIÓN</th>
                        <th style={{ padding: '0.5rem', width: '60px', textAlign: 'center' }}>SI</th>
                        <th style={{ padding: '0.5rem', width: '60px', textAlign: 'center' }}>NO</th>
                        <th style={{ padding: '0.5rem', width: '60px', textAlign: 'center' }}>N.A.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {VERIFICATION_CRITERIA_RT008.map((c) => (
                        <tr key={c.id} style={{ borderTop: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.4rem', textAlign: 'center', fontWeight: 700 }}>{c.id}</td>
                          <td style={{ padding: '0.4rem', color: 'var(--text-primary)' }}>{c.text}</td>
                          <td style={{ padding: '0.4rem', textAlign: 'center' }}>
                            <input
                              type="radio"
                              name={`crit-${c.id}`}
                              checked={formData.checklist[c.id] === 'SI'}
                              onChange={() => handleChecklistChange(c.id, 'SI')}
                            />
                          </td>
                          <td style={{ padding: '0.4rem', textAlign: 'center' }}>
                            <input
                              type="radio"
                              name={`crit-${c.id}`}
                              checked={formData.checklist[c.id] === 'NO'}
                              onChange={() => handleChecklistChange(c.id, 'NO')}
                            />
                          </td>
                          <td style={{ padding: '0.4rem', textAlign: 'center' }}>
                            <input
                              type="radio"
                              name={`crit-${c.id}`}
                              checked={formData.checklist[c.id] === 'N.A.'}
                              onChange={() => handleChecklistChange(c.id, 'N.A.')}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sección 3: Dictamen Final & Observaciones */}
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', marginBottom: '0.6rem', fontWeight: 700 }}>
                  ⚖️ 3. DICTAMEN FINAL Y OBSERVACIONES
                </h4>

                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: 700, color: '#10b981' }}>
                    <input
                      type="radio"
                      name="dictamen"
                      value="Aprobado para Uso"
                      checked={formData.dictamen === 'Aprobado para Uso'}
                      onChange={(e) => setFormData({ ...formData, dictamen: e.target.value })}
                    />
                    Aprobado para Uso
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: 700, color: '#f59e0b' }}>
                    <input
                      type="radio"
                      name="dictamen"
                      value="Aprobado con restricciones"
                      checked={formData.dictamen === 'Aprobado con restricciones'}
                      onChange={(e) => setFormData({ ...formData, dictamen: e.target.value })}
                    />
                    Aprobado con restricciones
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: 700, color: '#ef4444' }}>
                    <input
                      type="radio"
                      name="dictamen"
                      value="No Aprobado"
                      checked={formData.dictamen === 'No Aprobado'}
                      onChange={(e) => setFormData({ ...formData, dictamen: e.target.value })}
                    />
                    No Aprobado
                  </label>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Observaciones Técnicas</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={formData.observaciones}
                    onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                  />
                </div>
              </div>

              {/* Sección 4: Firmas */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Verificado por (Responsable Técnico) *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.verificadoPor}
                    onChange={(e) => setFormData({ ...formData, verificadoPor: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Revisado por (Jefe de Laboratorio) *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.revisadoPor}
                    onChange={(e) => setFormData({ ...formData, revisadoPor: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingVerification ? 'Guardar Cambios RT-LSMCH-008' : 'Guardar Verificación & Alta en Inventario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL / VISTA PREVIA IMPRIMIBLE Y EXPORTABLE A PDF (FORMATO OFICIAL RT-LSMCH-008) */}
      {printTarget && (
        <div className="modal-overlay print-modal" style={{ zIndex: 1000, background: 'rgba(0, 0, 0, 0.75)' }}>
          <div
            className="modal-content"
            style={{
              maxWidth: '850px',
              width: '95%',
              maxHeight: '95vh',
              overflowY: 'auto',
              background: '#ffffff',
              color: '#000000',
              padding: '2rem',
              borderRadius: '8px',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            {/* Barra de Acciones de Impresión / PDF (No se imprime) */}
            <div
              className="no-print"
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                paddingBottom: '0.8rem',
                borderBottom: '2px solid #0284c7',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0284c7', fontWeight: 800 }}>
                  📄 Vista Previa Formato Oficial RT-LSMCH-008
                </h3>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  Puede guardar como PDF seleccionando "Guardar como PDF" en la ventana de impresión del navegador.
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  onClick={() => window.print()}
                  className="btn btn-primary"
                  style={{ background: '#0284c7', borderColor: '#0284c7', color: '#fff' }}
                >
                  <Printer size={16} /> Imprimir / Guardar como PDF
                </button>
                <button
                  onClick={() => setPrintTarget(null)}
                  className="btn btn-secondary"
                  style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1' }}
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* DOCUMENTO IMPRIMIBLE SEGÚN FORMATO DE IMAGEN UTP LSMCH */}
            <div className="print-only-container print-page" style={{ color: '#000000', background: '#ffffff' }}>
              {/* Encabezado Oficial UTP - LSMCH */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '120px 1fr 140px',
                  border: '2px solid #000000',
                  textAlign: 'center',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  fontSize: '0.75rem',
                }}
              >
                <div style={{ padding: '0.5rem', borderRight: '1px solid #000000', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <img src="/utp-logo.png" alt="UTP Logo" style={{ height: '48px', width: 'auto', objectFit: 'contain' }} />
                  <div style={{ fontSize: '0.6rem', fontWeight: 'bold', marginTop: '2px', textTransform: 'uppercase' }}>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ</div>
                </div>

                <div style={{ padding: '0.5rem', borderRight: '1px solid #000000' }}>
                  <h3 style={{ fontSize: '1rem', margin: 0, fontWeight: 'bold', textTransform: 'uppercase' }}>
                    LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                  </h3>
                  <h4 style={{ fontSize: '0.88rem', margin: '0.2rem 0', fontWeight: 'bold' }}>
                    REGISTROS TÉCNICOS
                  </h4>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#000000' }}>
                    RT-LSMCH-008
                  </div>
                </div>

                <div style={{ padding: '0.5rem', fontSize: '0.65rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0284c7' }}>LSMCH</div>
                  <div style={{ fontSize: '0.62rem', color: '#334155' }}>LABORATORIO DE SUELOS Y MATERIALES</div>
                </div>
              </div>

              {/* Título Formato */}
              <h2
                style={{
                  textAlign: 'center',
                  fontSize: '0.95rem',
                  textTransform: 'uppercase',
                  marginBottom: '1rem',
                  border: '1.5px solid #000000',
                  padding: '0.4rem',
                  background: '#f8fafc',
                  fontWeight: 800,
                  letterSpacing: '0.02em',
                }}
              >
                VERIFICACIÓN DE LOS EQUIPOS, INSUMOS O HERRAMIENTAS ADQUIRIDAS MEDIANTE COMPRA
              </h2>

              {/* Sección 1: Datos de Adquisición (Grid Oficial) */}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', marginBottom: '1rem' }} border="1" cellPadding="4">
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 'bold', width: '160px', background: '#f8fafc' }}>Tipo de Fondo</td>
                    <td colSpan="3">
                      {printTarget.tipoFondo === 'Funcionamiento' ? '☑' : '☐'} Funcionamiento &nbsp;&nbsp;&nbsp;&nbsp;
                      {printTarget.tipoFondo === 'Inversiones' ? '☑' : '☐'} Inversiones &nbsp;&nbsp;&nbsp;&nbsp;
                      {printTarget.tipoFondo === 'FTP' ? '☑' : '☐'} FTP
                    </td>
                    <td style={{ fontWeight: 'bold', width: '100px', background: '#f8fafc' }}>Solicitud No.:</td>
                    <td>{printTarget.solicitudNo || '---'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>Orden de Compra No.:</td>
                    <td colSpan="5">{printTarget.ordenCompraNo || '---'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>Tipo de bien Adquirido:</td>
                    <td colSpan="5">
                      {printTarget.tipoBienAdquirido === 'Equipo de Medición' ? '☑' : '☐'} Equipo de Medición &nbsp;&nbsp;
                      {printTarget.tipoBienAdquirido === 'Equipo Auxiliar' ? '☑' : '☐'} Equipo Auxiliar &nbsp;&nbsp;
                      {printTarget.tipoBienAdquirido === 'Insumos' ? '☑' : '☐'} Insumos &nbsp;&nbsp;
                      {printTarget.tipoBienAdquirido === 'Herramientas' ? '☑' : '☐'} Herramientas &nbsp;&nbsp;
                      {printTarget.tipoBienAdquirido === 'Accesorio de Equipo' ? '☑' : '☐'} Accesorio de Equipo &nbsp;&nbsp;
                      {printTarget.tipoBienAdquirido === 'Otros' ? '☑' : '☐'} Otros
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>Nombre del bien Adquirido:</td>
                    <td colSpan="5" style={{ fontWeight: 'bold' }}>{printTarget.nombreBienAdquirido}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>Marca:</td>
                    <td>{printTarget.marca || 'N/A'}</td>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc', width: '70px' }}>Modelo:</td>
                    <td colSpan="3">{printTarget.modelo || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>Serie:</td>
                    <td>{printTarget.serie || 'N/A'}</td>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>Proveedor:</td>
                    <td colSpan="3">{printTarget.proveedor || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>Fecha de recibido:</td>
                    <td>{printTarget.fechaRecibido}</td>
                    <td style={{ fontWeight: 'bold', background: '#f8fafc' }}>ID Asignado:</td>
                    <td colSpan="3" style={{ fontWeight: 'bold', fontFamily: 'monospace', fontSize: '0.85rem' }}>{printTarget.idAsignado}</td>
                  </tr>
                </tbody>
              </table>

              {/* Sección 2: Checklist 14 Criterios */}
              <h3 style={{ fontSize: '0.82rem', textTransform: 'uppercase', marginBottom: '0.4rem', textAlign: 'center', background: '#f8fafc', padding: '0.35rem', border: '1px solid #000000', fontWeight: 800 }}>
                VERIFICACIÓN DE LAS ESPECIFICACIONES TÉCNICAS SOLICITADAS
              </h3>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', marginBottom: '0.8rem' }} border="1" cellPadding="3">
                <thead>
                  <tr style={{ background: '#f1f5f9', textAlign: 'center' }}>
                    <th style={{ width: '30px' }}>No.</th>
                    <th style={{ textAlign: 'left', paddingLeft: '0.4rem' }}>DESCRIPCIÓN DE ESPECIFICACIÓN</th>
                    <th style={{ width: '45px' }}>SI</th>
                    <th style={{ width: '45px' }}>NO</th>
                    <th style={{ width: '45px' }}>N.A.</th>
                  </tr>
                </thead>
                <tbody>
                  {VERIFICATION_CRITERIA_RT008.map((c) => (
                    <tr key={c.id}>
                      <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{c.id}</td>
                      <td style={{ paddingLeft: '0.4rem' }}>{c.text}</td>
                      <td style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>{printTarget.checklist?.[c.id] === 'SI' ? '☑' : '☐'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>{printTarget.checklist?.[c.id] === 'NO' ? '☑' : '☐'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>{printTarget.checklist?.[c.id] === 'N.A.' ? '☑' : '☐'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pie de Dictamen Final */}
              <div style={{ border: '1px solid #000000', padding: '0.4rem', fontSize: '0.75rem', marginBottom: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                <div><strong>N.A.:</strong> No Aplica</div>
                <div style={{ display: 'flex', gap: '1.2rem', fontWeight: 700 }}>
                  <span>{printTarget.dictamen === 'Aprobado para Uso' ? '☑' : '☐'} Aprobado para Uso</span>
                  <span>{printTarget.dictamen === 'Aprobado con restricciones' ? '☑' : '☐'} Aprobado con restricciones</span>
                  <span>{printTarget.dictamen === 'No Aprobado' ? '☑' : '☐'} No Aprobado</span>
                </div>
              </div>

              {/* Observaciones */}
              <div style={{ border: '1px solid #000000', padding: '0.5rem', fontSize: '0.75rem', marginBottom: '1.2rem', minHeight: '50px' }}>
                <strong>Observaciones:</strong>
                <div style={{ marginTop: '0.2rem', color: '#1e293b' }}>{printTarget.observaciones || 'Sin observaciones.'}</div>
              </div>

              {/* Firmas Oficiales */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', textAlign: 'center', fontSize: '0.75rem', marginTop: '2rem' }}>
                <div>
                  <div style={{ borderBottom: '1px solid #000000', height: '35px', marginBottom: '0.3rem' }} />
                  <div><strong>Verificado por:</strong> {printTarget.verificadoPor}</div>
                  <div style={{ color: '#475569', fontSize: '0.7rem' }}>Fecha: {printTarget.fechaVerificado}</div>
                </div>

                <div>
                  <div style={{ borderBottom: '1px solid #000000', height: '35px', marginBottom: '0.3rem' }} />
                  <div><strong>Revisado por:</strong> {printTarget.revisadoPor}</div>
                  <div style={{ color: '#475569', fontSize: '0.7rem' }}>Fecha: {printTarget.fechaRevisado}</div>
                </div>
              </div>

              {/* PIE DE PÁGINA IMPRESO OFICIAL RT-LSMCH-008 */}
              <div className="print-page-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '0.4rem', borderTop: '1px solid #cbd5e1', fontSize: '0.72rem', color: '#475569' }}>
                <span>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — RT-LSMCH-008</span>
                <span className="print-footer-right" style={{ fontWeight: 'bold' }}>Página 1 de 1</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
