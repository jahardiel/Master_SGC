import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/initialData';
import { ShoppingBag, Plus, GraduationCap, CheckCircle2, Edit, Trash2, FileText, Boxes, ShieldCheck } from 'lucide-react';

export const AcquisitionModule = () => {
  const {
    acquisitions,
    addAcquisition,
    updateAcquisition,
    deleteAcquisition,
    equipments,
    addEquipment,
    currentRole,
    setActiveModule,
    setSelectedEquipmentForResume,
    setSelectedAcquisitionForRt008,
  } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingAcquisition, setEditingAcquisition] = useState(null);
  const [tipoEquipo, setTipoEquipo] = useState('EM');
  const [autoRegisterInventory, setAutoRegisterInventory] = useState(true);

  const handleGoToResume = (acq) => {
    const matchedEq = equipments.find(
      (e) => e.code === acq.noIdAsignado || (acq.noActivoUtp && e.noActivoUtp === acq.noActivoUtp)
    );
    if (matchedEq) {
      setSelectedEquipmentForResume(matchedEq);
      setActiveModule('resume');
    } else {
      alert(`El bien "${acq.nombreEquipoBien}" (${acq.noIdAsignado}) aún no ha sido dado de alta en el Inventario General.`);
    }
  };

  const handleGoToInventory = (acq) => {
    setActiveModule('inventory');
  };

  // Calcula automáticamente el último número correlativo asignado en Inventario o Adquisiciones
  const getNextCodeForCategory = (typeKey) => {
    let prefix = 'LSMCH-EM';
    if (typeKey === 'EM' || typeKey === CATEGORIES.MEDICION) {
      prefix = 'LSMCH-EM';
    } else if (typeKey === 'EA' || typeKey === CATEGORIES.AUXILIARES) {
      prefix = 'LSMCH-EA';
    } else if (typeKey === 'CR' || typeKey === CATEGORIES.CRISTALERIA) {
      prefix = 'LSMCH-CR';
    } else if (typeKey === 'HE' || typeKey === CATEGORIES.HERRAMIENTAS) {
      prefix = 'LSMCH-HE';
    }

    let maxNum = 0;

    (equipments || []).forEach((eq) => {
      if (eq.code && eq.code.toUpperCase().startsWith(prefix)) {
        const match = eq.code.match(/(\d+)/);
        if (match) {
          const num = parseInt(match[0], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    });

    (acquisitions || []).forEach((acq) => {
      if (acq.noIdAsignado && acq.noIdAsignado.toUpperCase().startsWith(prefix)) {
        const match = acq.noIdAsignado.match(/(\d+)/);
        if (match) {
          const num = parseInt(match[0], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    });

    const nextNum = maxNum + 1;
    return `${prefix}-${nextNum.toString().padStart(3, '0')}`;
  };

  const [formData, setFormData] = useState({
    tipoEquipo: 'EM',
    fechaRecepcion: new Date().toISOString().split('T')[0],
    nombreEquipoBien: '',
    noActivoUtp: 'UTP-ACT-2026-001',
    fondosDe: 'FONDOS INSTITUCIONALES UTP / LSMCH',
    especificacionMarca: '',
    especificacionDescripcion: '',
    especificacionCatalogo: '',
    especificacionProveedor: '',
    evaluadoPor: 'LICDO. JUAN QUIEL (RESPONSABLE TÉCNICO)',
    areaAlmacenaje: 'AREA-1',
    noIdAsignado: '',
    recibidoPor: 'ING. AMIR ATENCIO (JEFE DE LABORATORIO)',
  });

  const handleOpenModal = () => {
    setEditingAcquisition(null);
    const initialType = 'EM';
    const autoCode = getNextCodeForCategory(initialType);
    setTipoEquipo(initialType);
    setFormData({
      tipoEquipo: initialType,
      fechaRecepcion: new Date().toISOString().split('T')[0],
      nombreEquipoBien: '',
      noActivoUtp: `UTP-ACT-${Date.now().toString().slice(-4)}`,
      fondosDe: 'FONDOS INSTITUCIONALES UTP / LSMCH',
      especificacionMarca: '',
      especificacionDescripcion: '',
      especificacionCatalogo: '',
      especificacionProveedor: '',
      evaluadoPor: 'LICDO. JUAN QUIEL (RESPONSABLE TÉCNICO)',
      areaAlmacenaje: 'AREA-1',
      noIdAsignado: autoCode,
      recibidoPor: 'ING. AMIR ATENCIO (JEFE DE LABORATORIO)',
    });
    setShowModal(true);
  };

  const handleEdit = (acq) => {
    setEditingAcquisition(acq);
    setTipoEquipo(acq.tipoEquipo || 'EM');
    setFormData({
      tipoEquipo: acq.tipoEquipo || 'EM',
      fechaRecepcion: acq.fechaRecepcion || new Date().toISOString().split('T')[0],
      nombreEquipoBien: acq.nombreEquipoBien || '',
      noActivoUtp: acq.noActivoUtp || '',
      fondosDe: acq.fondosDe || '',
      especificacionMarca: acq.especificacionMarca || '',
      especificacionDescripcion: acq.especificacionDescripcion || '',
      especificacionCatalogo: acq.especificacionCatalogo || '',
      especificacionProveedor: acq.especificacionProveedor || '',
      evaluadoPor: acq.evaluadoPor || '',
      areaAlmacenaje: acq.areaAlmacenaje || '',
      noIdAsignado: acq.noIdAsignado || '',
      recibidoPor: acq.recibidoPor || '',
    });
    setShowModal(true);
  };

  const handleDelete = (acq) => {
    if (window.confirm(`¿Está seguro de eliminar la recepción de "${acq.nombreEquipoBien}" (${acq.noIdAsignado})?`)) {
      deleteAcquisition(acq.id);
    }
  };

  const handleTipoEquipoChange = (newType) => {
    setTipoEquipo(newType);
    if (!editingAcquisition) {
      const autoCode = getNextCodeForCategory(newType);
      setFormData((prev) => ({
        ...prev,
        tipoEquipo: newType,
        noIdAsignado: autoCode,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        tipoEquipo: newType,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const acqRecord = {
      ...formData,
      tipoEquipo: tipoEquipo,
    };

    if (editingAcquisition) {
      updateAcquisition(editingAcquisition.id, acqRecord);
    } else {
      addAcquisition(acqRecord);

      if (autoRegisterInventory) {
        let targetCat = CATEGORIES.MEDICION;
        if (tipoEquipo === 'EA') targetCat = CATEGORIES.AUXILIARES;
        if (tipoEquipo === 'CR') targetCat = CATEGORIES.CRISTALERIA;
        if (tipoEquipo === 'HE') targetCat = CATEGORIES.HERRAMIENTAS;

        addEquipment({
          code: formData.noIdAsignado,
          noActivoUtp: formData.noActivoUtp || 'No Aplica',
          name: formData.nombreEquipoBien,
          category: targetCat,
          fabricante: formData.especificacionMarca || 'N/A',
          brand: formData.especificacionMarca || 'N/A',
          location: formData.areaAlmacenaje || 'AREA-1',
          specifications: {
            'FONDOS': formData.fondosDe || 'UTP',
            'PROVEEDOR': formData.especificacionProveedor || 'N/A',
            'CATÁLOGO': formData.especificacionCatalogo || 'N/A',
          },
        });
      }
    }

    setShowModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Membrete Oficial RT-LSMCH-006 */}
      <div
        className="glass-card"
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
            REGISTROS TÉCNICOS — RT-LSMCH-006 (Revisión 01)
          </div>
          <h1 style={{ fontSize: '1.05rem', margin: '0.4rem 0 0 0', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
            REGISTRO DE ADQUISICIÓN, INSPECCIÓN, EVALUACIÓN Y ALMACENAJE DE EQUIPOS DE MEDICIÓN, AUXILIARES Y DE CAMPO
          </h1>
        </div>

        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div><strong>REVISIÓN:</strong> 01</div>
          <div><strong>GENERADO POR:</strong> LICDO. JUAN QUIEL</div>
          <div><strong>REVISADO POR:</strong> ING. AMIR ATENCIO</div>
          <div><strong>APROBADO POR:</strong> ING. AMIR ATENCIO</div>
          <div><strong>FECHA APROBACIÓN:</strong> 2023-01-05</div>
        </div>
      </div>

      {/* Acciones */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShoppingBag style={{ color: 'var(--accent)' }} /> Recepciones y Adquisiciones Registradas (RT-LSMCH-006)
        </h3>

        {currentRole.canEdit && (
          <button onClick={handleOpenModal} className="btn btn-primary">
            <Plus size={18} /> Nueva Recepción / Adquisición
          </button>
        )}
      </div>

      {/* Tabla Oficial RT-LSMCH-006 */}
      <div className="table-responsive glass-card">
        <table className="custom-table" style={{ fontSize: '0.8rem' }}>
          <thead>
            <tr>
              <th>Fecha Recepción</th>
              <th>Tipo Equipo</th>
              <th>Nombre Equipo / Bien</th>
              <th>No. Activo UTP</th>
              <th>Fondos de**</th>
              <th>ESPECIFICACIÓN &rarr; Marca</th>
              <th>ESPECIFICACIÓN &rarr; Descripción</th>
              <th>ESPECIFICACIÓN &rarr; Catálogo</th>
              <th>ESPECIFICACIÓN &rarr; Proveedor</th>
              <th>Evaluado Por</th>
              <th>Área de Almacenaje</th>
              <th>No. ID Asignado *</th>
              <th>Recibido Por</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {acquisitions.length === 0 ? (
              <tr>
                <td colSpan="14" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  Sin registros de adquisición en el formato RT-LSMCH-006.
                </td>
              </tr>
            ) : (
              acquisitions.map((acq) => (
                <tr key={acq.id}>
                  <td style={{ fontWeight: 600 }}>{acq.fechaRecepcion}</td>
                  <td>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        background:
                          acq.tipoEquipo === 'EM' ? 'rgba(59, 130, 246, 0.15)' :
                          acq.tipoEquipo === 'EA' ? 'rgba(16, 185, 129, 0.15)' :
                          acq.tipoEquipo === 'CR' ? 'rgba(168, 85, 247, 0.15)' :
                          'rgba(245, 158, 11, 0.15)',
                        color:
                          acq.tipoEquipo === 'EM' ? '#3b82f6' :
                          acq.tipoEquipo === 'EA' ? '#10b981' :
                          acq.tipoEquipo === 'CR' ? '#a855f7' :
                          '#f59e0b',
                      }}
                    >
                      {acq.tipoEquipo || 'EM'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{acq.nombreEquipoBien}</td>
                  <td>{acq.noActivoUtp}</td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{acq.fondosDe}</td>
                  <td>{acq.especificacionMarca}</td>
                  <td style={{ fontSize: '0.75rem' }}>{acq.especificacionDescripcion}</td>
                  <td>{acq.especificacionCatalogo}</td>
                  <td>{acq.especificacionProveedor}</td>
                  <td style={{ fontSize: '0.75rem' }}>{acq.evaluadoPor}</td>
                  <td>{acq.areaAlmacenaje}</td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace' }}>{acq.noIdAsignado}</td>
                  <td style={{ fontSize: '0.75rem' }}>{acq.recibidoPor}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'flex-end' }}>
                      <button onClick={() => { setSelectedAcquisitionForRt008(acq); setActiveModule('verification'); }} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem', color: '#10b981' }} title="Evaluar en Formato RT-LSMCH-008">
                        <ShieldCheck size={14} />
                      </button>
                      <button onClick={() => handleGoToResume(acq)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem', color: 'var(--accent)' }} title="Ver Hoja de Vida (RT-LSMCH-007)">
                        <FileText size={14} />
                      </button>
                      <button onClick={() => handleGoToInventory(acq)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Ver en Inventario General">
                        <Boxes size={14} />
                      </button>
                      {currentRole.canEdit && (
                        <button onClick={() => handleEdit(acq)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Editar Recepción">
                          <Edit size={14} />
                        </button>
                      )}
                      {currentRole.canAdmin && (
                        <button onClick={() => handleDelete(acq)} className="btn btn-danger" style={{ padding: '0.35rem 0.5rem' }} title="Eliminar Recepción">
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

      {/* Modal Recepción */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '800px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
              {editingAcquisition ? 'Editar Recepción de Equipo / Bien (RT-LSMCH-006)' : 'Registrar Recepción de Equipo / Bien (RT-LSMCH-006)'}
            </h3>

            <form onSubmit={handleSubmit}>
              {/* Selección de Tipo de Equipo con asignación de Código Correlativo */}
              <div
                style={{
                  background: 'rgba(59, 130, 246, 0.08)',
                  border: '1px solid var(--accent)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '1rem',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  alignItems: 'center',
                }}
              >
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                    🏷️ Tipo de Equipo / Clasificación UTP *
                  </label>
                  <select
                    className="form-select"
                    value={tipoEquipo}
                    onChange={(e) => handleTipoEquipoChange(e.target.value)}
                    style={{ fontWeight: 700, fontSize: '0.9rem' }}
                  >
                    <option value="EM">EM — Equipos de Medición (LSMCH-EM)</option>
                    <option value="EA">EA — Equipos Auxiliares y de Campo (LSMCH-EA)</option>
                    <option value="CR">CR — Cristalería (LSMCH-CR)</option>
                    <option value="HE">HE — Herramientas (LSMCH-HE)</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                    🔢 No. ID Asignado Correlativo *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.noIdAsignado}
                    onChange={(e) => setFormData({ ...formData, noIdAsignado: e.target.value })}
                    style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem', color: 'var(--accent)' }}
                  />
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Calculado del último código existente para {tipoEquipo}.
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Fecha de Recepción *</label>
                  <input
                    type="date"
                    className="form-input"
                    required
                    value={formData.fechaRecepcion}
                    onChange={(e) => setFormData({ ...formData, fechaRecepcion: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Nombre del Equipo / Bien *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: Matraz Volumétrico 500ml"
                    value={formData.nombreEquipoBien}
                    onChange={(e) => setFormData({ ...formData, nombreEquipoBien: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">No. Activo UTP *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: UTP-ACT-2026-001 o No Aplica"
                    value={formData.noActivoUtp}
                    onChange={(e) => setFormData({ ...formData, noActivoUtp: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Fondos de**</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: FONDOS INSTITUCIONALES UTP / PROYECTO FID"
                  value={formData.fondosDe}
                  onChange={(e) => setFormData({ ...formData, fondosDe: e.target.value })}
                />
              </div>

              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-sm)', margin: '0.8rem 0' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', marginBottom: '0.6rem' }}>
                  📋 ESPECIFICACIÓN DEL BIEN (RT-LSMCH-006)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Marca</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.especificacionMarca}
                      onChange={(e) => setFormData({ ...formData, especificacionMarca: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Catálogo Nº</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.especificacionCatalogo}
                      onChange={(e) => setFormData({ ...formData, especificacionCatalogo: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Descripción</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.especificacionDescripcion}
                    onChange={(e) => setFormData({ ...formData, especificacionDescripcion: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Proveedor</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.especificacionProveedor}
                    onChange={(e) => setFormData({ ...formData, especificacionProveedor: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Evaluado Por</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.evaluadoPor}
                    onChange={(e) => setFormData({ ...formData, evaluadoPor: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Área de Almacenaje</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.areaAlmacenaje}
                    onChange={(e) => setFormData({ ...formData, areaAlmacenaje: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Recibido Por</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.recibidoPor}
                  onChange={(e) => setFormData({ ...formData, recibidoPor: e.target.value })}
                />
              </div>

              {/* Casilla de alta automática en el inventario general */}
              <div style={{ margin: '1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-input)', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                <input
                  type="checkbox"
                  id="autoRegisterInv"
                  checked={autoRegisterInventory}
                  onChange={(e) => setAutoRegisterInventory(e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <label htmlFor="autoRegisterInv" style={{ fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} />
                  <strong>Registrar automáticamente este bien recibido en el Inventario General ({tipoEquipo})</strong>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Registrar Recepción RT-LSMCH-006
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

