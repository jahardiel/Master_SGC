import { formatLabNumber } from '../data/labNumbers';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Wrench, Plus, CheckCircle2, Clock, DollarSign, FileText, Edit, Trash2 } from 'lucide-react';

export const MaintenanceModule = () => {
  const {
    equipments,
    maintenances,
    addMaintenance,
    updateMaintenance,
    deleteMaintenance,
    currentRole,
    setActiveModule,
    setSelectedEquipmentForResume,
  } = useApp();

  const [filterType, setFilterType] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    equipmentId: equipments[0]?.id || '',
    type: 'Preventivo',
    date: new Date().toISOString().split('T')[0],
    technician: '',
    provider: '',
    description: '',
    partsReplaced: '',
    cost: '',
    nextDate: '',
    status: 'Completado',
  });

  const filteredMaintenances = maintenances.filter((m) => {
    if (filterType === 'ALL') return true;
    return m.type === filterType;
  });

  const handleOpenModal = () => {
    setEditingMaintenance(null);
    const defaultEq = equipments[0];
    setFormData({
      equipmentId: defaultEq?.id || '',
      type: 'Preventivo',
      date: new Date().toISOString().split('T')[0],
      technician: 'Ing. Fernando Castro (Técnico Especialista)',
      provider: 'Servicio Técnico Oficial',
      description: 'Revisión técnica de sistemas electromecánicos, cambio de lubricantes e inspección de sellos.',
      partsReplaced: 'Filtros y empaques de vitón',
      cost: '$ 250.00 USD',
      nextDate: '',
      status: 'Completado',
    });
    setShowModal(true);
  };

  const handleEditMaintenance = (m) => {
    setEditingMaintenance(m);
    setFormData({
      equipmentId: m.equipmentId || equipments[0]?.id || '',
      type: m.type || 'Preventivo',
      date: m.date || new Date().toISOString().split('T')[0],
      technician: m.technician || '',
      provider: m.provider || '',
      description: m.description || '',
      partsReplaced: m.partsReplaced || '',
      cost: m.cost || '',
      nextDate: m.nextDate || '',
      status: m.status || 'Completado',
    });
    setShowModal(true);
  };

  const handleDeleteMaintenance = (m) => {
    if (window.confirm(`¿Seguro que desea eliminar el registro de mantenimiento del equipo ${m.equipmentCode}?`)) {
      deleteMaintenance(m.id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedEq = equipments.find((eq) => eq.id === formData.equipmentId);

    const payload = {
      ...formData,
      equipmentCode: selectedEq?.code || 'N/A',
      equipmentName: selectedEq?.name || 'N/A',
    };

    if (editingMaintenance) {
      updateMaintenance(editingMaintenance.id, payload);
    } else {
      addMaintenance(payload);
    }

    setShowModal(false);
  };

  const handleViewResume = (equipmentId) => {
    const eq = equipments.find((e) => e.id === equipmentId);
    if (eq) {
      setSelectedEquipmentForResume(eq);
      setActiveModule('resume');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Wrench style={{ color: 'var(--accent)' }} /> Programa de Mantenimiento Preventivo y Correctivo
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Registro de intervenciones técnicas, repuestos utilizados y costos operativos por equipo.
          </p>
        </div>

        {currentRole.canEdit && (
          <button onClick={handleOpenModal} className="btn btn-primary">
            <Plus size={18} /> Registrar Mantenimiento
          </button>
        )}
      </div>

      {/* Filtros por Tipo */}
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button
          onClick={() => setFilterType('ALL')}
          className={`btn ${filterType === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px' }}
        >
          Todos ({formatLabNumber(maintenances.length, 0)})
        </button>

        <button
          onClick={() => setFilterType('Preventivo')}
          className={`btn ${filterType === 'Preventivo' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px' }}
        >
          Preventivos ({formatLabNumber(maintenances.filter((m) => m.type === 'Preventivo').length, 0)})
        </button>

        <button
          onClick={() => setFilterType('Correctivo')}
          className={`btn ${filterType === 'Correctivo' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px' }}
        >
          Correctivos ({formatLabNumber(maintenances.filter((m) => m.type === 'Correctivo').length, 0)})
        </button>
      </div>

      {/* Tabla de Mantenimientos */}
      <div className="table-responsive glass-card">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Código / Equipo</th>
              <th>Tipo</th>
              <th>Fecha</th>
              <th>Técnico / Proveedor</th>
              <th>Trabajo Realizado</th>
              <th>Repuestos Reemplazados</th>
              <th>Costo</th>
              <th>Estado</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredMaintenances.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  No hay registros de mantenimiento para este filtro.
                </td>
              </tr>
            ) : (
              filteredMaintenances.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--accent)' }}>{m.equipmentCode}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{m.equipmentName}</div>
                  </td>

                  <td>
                    <span className={`badge ${m.type === 'Preventivo' ? 'badge-vigente' : 'badge-proximo'}`}>
                      {m.type}
                    </span>
                  </td>

                  <td>{m.date}</td>

                  <td>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{m.technician}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.provider}</div>
                  </td>

                  <td style={{ maxWidth: '280px' }}>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{m.description}</div>
                  </td>

                  <td>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{m.partsReplaced || 'Ninguno'}</div>
                  </td>

                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--accent)' }}>{m.cost || 'N/A'}</div>
                  </td>

                  <td>
                    <span className={`badge ${m.status === 'Completado' ? 'badge-vigente' : 'badge-mantenimiento'}`}>
                      {m.status}
                    </span>
                  </td>

                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => handleViewResume(m.equipmentId)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.5rem' }}
                        title="Ver Hoja de Vida"
                      >
                        <FileText size={14} />
                      </button>
                      {currentRole.canEdit && (
                        <button
                          onClick={() => handleEditMaintenance(m)}
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.5rem' }}
                          title="Editar Orden de Mantenimiento"
                        >
                          <Edit size={14} />
                        </button>
                      )}
                      {currentRole.canAdmin && (
                        <button
                          onClick={() => handleDeleteMaintenance(m)}
                          className="btn btn-danger"
                          style={{ padding: '0.35rem 0.5rem' }}
                          title="Eliminar Mantenimiento"
                        >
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

      {/* Modal Mantenimiento */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              {editingMaintenance ? 'Editar Orden de Mantenimiento' : 'Registrar Orden de Mantenimiento'}
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Seleccionar Equipo *</label>
                <select
                  className="form-select"
                  value={formData.equipmentId}
                  onChange={(e) => setFormData({ ...formData, equipmentId: e.target.value })}
                >
                  {equipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      [{eq.code}] {eq.name} ({eq.category})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Tipo de Mantenimiento *</label>
                  <select
                    className="form-select"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="Preventivo">Preventivo Programado</option>
                    <option value="Correctivo">Correctivo por Falla</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Fecha de Ejecución *</label>
                  <input
                    type="date"
                    className="form-input"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Estado de la Orden *</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="Completado">Completado</option>
                    <option value="En Proceso">En Proceso (Taller)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Técnico Responsable *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.technician}
                    onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Empresa / Proveedor</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.provider}
                    onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Descripción del Trabajo Realizado *</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Repuestos e Insumos Reemplazados</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.partsReplaced}
                    onChange={(e) => setFormData({ ...formData, partsReplaced: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Costo Total (USD)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej: $ 350.00"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar Orden e Incrementar Hoja de Vida
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
