import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FlaskConical,
  Plus,
  Search,
  Filter,
  FileText,
  Printer,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  User,
  History,
  Building,
  Layers,
  Check,
  X,
  ArrowLeft,
} from 'lucide-react';

export const SampleTraceabilityModule = () => {
  const {
    samples,
    addSample,
    updateSample,
    deleteSample,
    addSampleCustodyLog,
    currentRole,
    setActiveSystemModule,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [materialFilter, setMaterialFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedSample, setSelectedSample] = useState(samples[0] || null);

  // MODALES
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCustodyModal, setShowCustodyModal] = useState(false);
  const [newCustodyText, setNewCustodyText] = useState('');

  // FORMULARIO DE MUESTRA
  const [formData, setFormData] = useState({
    code: '',
    fechaRecepcion: new Date().toISOString().split('T')[0],
    fechaEstimadaEntrega: '',
    cliente: '',
    proyecto: '',
    tipoMaterial: 'Suelos',
    ensayoSolicitado: '',
    cantidad: '',
    ubicacionLab: 'Área 1 - Laboratorio Principal',
    tecnicoAsignado: 'Licdo. Juan Quiel',
    responsableRecepcion: 'Ing. Amir Atencio',
    status: 'Recibida',
    observaciones: '',
  });

  const filteredSamples = samples.filter((s) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      (s.code && s.code.toLowerCase().includes(term)) ||
      (s.cliente && s.cliente.toLowerCase().includes(term)) ||
      (s.proyecto && s.proyecto.toLowerCase().includes(term)) ||
      (s.ensayoSolicitado && s.ensayoSolicitado.toLowerCase().includes(term));

    const matchesMaterial = materialFilter === 'ALL' || s.tipoMaterial === materialFilter;
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;

    return matchesSearch && matchesMaterial && matchesStatus;
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Recibida':
        return 'badge-proximo';
      case 'En Ensayo':
        return 'badge-mantenimiento';
      case 'Completada':
        return 'badge-vigente';
      case 'Entregada':
        return 'badge-vigente';
      case 'Retenida':
        return 'badge-vencido';
      default:
        return 'badge-proximo';
    }
  };

  const getMaterialBadge = (material) => {
    switch (material) {
      case 'Suelos':
        return <span style={{ fontSize: '0.75rem', background: 'rgba(180, 83, 9, 0.15)', color: '#b45309', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(180, 83, 9, 0.3)', fontWeight: 600 }}>🌱 Suelos</span>;
      case 'Concreto':
        return <span style={{ fontSize: '0.75rem', background: 'rgba(71, 85, 105, 0.15)', color: '#475569', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(71, 85, 105, 0.3)', fontWeight: 600 }}>🧱 Concreto</span>;
      case 'Asfalto':
        return <span style={{ fontSize: '0.75rem', background: 'rgba(30, 41, 59, 0.15)', color: '#1e293b', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(30, 41, 59, 0.3)', fontWeight: 600 }}>🛣️ Asfalto</span>;
      case 'Agregados':
        return <span style={{ fontSize: '0.75rem', background: 'rgba(13, 148, 136, 0.15)', color: '#0d9488', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(13, 148, 136, 0.3)', fontWeight: 600 }}>🪨 Agregados</span>;
      case 'Agua':
        return <span style={{ fontSize: '0.75rem', background: 'rgba(2, 132, 199, 0.15)', color: '#0284c7', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(2, 132, 199, 0.3)', fontWeight: 600 }}>💧 Agua</span>;
      default:
        return <span style={{ fontSize: '0.75rem', background: 'var(--bg-input)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>{material}</span>;
    }
  };

  const handleOpenAddModal = () => {
    setFormData({
      code: `LSMCH-MUE-${new Date().getFullYear()}-${String(samples.length + 1).padStart(3, '0')}`,
      fechaRecepcion: new Date().toISOString().split('T')[0],
      fechaEstimadaEntrega: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      cliente: '',
      proyecto: '',
      tipoMaterial: 'Suelos',
      ensayoSolicitado: 'Granulometría & Humedad Natural',
      cantidad: '1 Saco (20 kg)',
      ubicacionLab: 'Área 2 - Estante de Suelos A-1',
      tecnicoAsignado: 'Licdo. Juan Quiel',
      responsableRecepcion: 'Ing. Amir Atencio',
      status: 'Recibida',
      observaciones: '',
    });
    setShowAddModal(true);
  };

  const handleCreateSample = (e) => {
    e.preventDefault();
    if (!formData.cliente.trim() || !formData.ensayoSolicitado.trim()) {
      alert('Por favor complete los campos obligatorios (Cliente y Ensayo Solicitado).');
      return;
    }
    const created = addSample(formData);
    setSelectedSample(created);
    setShowAddModal(false);
  };

  const handleOpenEditModal = (sampleItem) => {
    setSelectedSample(sampleItem);
    setFormData({ ...sampleItem });
    setShowEditModal(true);
  };

  const handleSaveEditSample = (e) => {
    e.preventDefault();
    if (!selectedSample) return;
    updateSample(selectedSample.id, formData);
    setSelectedSample({ ...selectedSample, ...formData });
    setShowEditModal(false);
  };

  const handleAddCustodyEvent = () => {
    if (!selectedSample || !newCustodyText.trim()) return;
    addSampleCustodyLog(selectedSample.id, newCustodyText.trim());
    const updatedCustody = [
      ...(selectedSample.cadenaCustodia || []),
      {
        fecha: new Date().toLocaleString('es-PA'),
        accion: newCustodyText.trim(),
        usuario: currentRole.name,
      },
    ];
    setSelectedSample({ ...selectedSample, cadenaCustodia: updatedCustody });
    setNewCustodyText('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* HEADER CONTROL BAR (NO PRINT) */}
      <div className="no-print glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <FlaskConical color="#10b981" size={26} /> MÓDULO DE TRAZABILIDAD Y CADENA DE CUSTODIA DE MUESTRAS
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
              Control de ingesta, seguimiento de ensayos de laboratorio y custodia de muestras (Suelos, Concreto, Asfalto y Agregados).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button onClick={() => setActiveSystemModule('hub')} className="btn btn-secondary" title="Volver al Portal Principal de Módulos">
              <ArrowLeft size={16} /> Volver al Hub
            </button>

            {currentRole.canEdit && (
              <button onClick={handleOpenAddModal} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                <Plus size={16} /> Registrar Ingesta de Muestra
              </button>
            )}

            <button onClick={() => window.print()} className="btn btn-secondary">
              <Printer size={16} /> Imprimir Registro de Trazabilidad
            </button>
          </div>
        </div>

        {/* METRICAS DE MUESTRAS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-input)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>TOTAL REGISTRADAS</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{samples.length}</div>
          </div>

          <div style={{ background: 'var(--bg-input)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600 }}>EN ENSAYO</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f59e0b', marginTop: '0.2rem' }}>
              {samples.filter((s) => s.status === 'En Ensayo').length}
            </div>
          </div>

          <div style={{ background: 'var(--bg-input)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>COMPLETADAS / EMITIDAS</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>
              {samples.filter((s) => s.status === 'Completada' || s.status === 'Entregada').length}
            </div>
          </div>

          <div style={{ background: 'var(--bg-input)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: 600 }}>RECIBIDAS RECIENTES</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#3b82f6', marginTop: '0.2rem' }}>
              {samples.filter((s) => s.status === 'Recibida').length}
            </div>
          </div>
        </div>

        {/* FILTROS Y BÚSQUEDA */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px 200px', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Buscar por código de muestra, cliente, proyecto o ensayo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
            />
          </div>

          <div>
            <select className="form-select" value={materialFilter} onChange={(e) => setMaterialFilter(e.target.value)} style={{ fontSize: '0.82rem' }}>
              <option value="ALL">📦 Material: Todos</option>
              <option value="Suelos">🌱 Suelos</option>
              <option value="Concreto">🧱 Concreto</option>
              <option value="Asfalto">🛣️ Asfalto</option>
              <option value="Agregados">🪨 Agregados</option>
            </select>
          </div>

          <div>
            <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ fontSize: '0.82rem' }}>
              <option value="ALL">🔄 Estado: Todos</option>
              <option value="Recibida">📥 Recibida</option>
              <option value="En Ensayo">🔬 En Ensayo</option>
              <option value="Completada">✅ Completada</option>
              <option value="Entregada">🚚 Entregada</option>
              <option value="Retenida">⚠️ Retenida</option>
            </select>
          </div>
        </div>
      </div>

      {/* VISTA PRINCIPAL: TABLA DE MUESTRAS + PANEL DE CADENA DE CUSTODIA */}
      <div className="no-print" style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: '1.5rem' }}>
        {/* TABLA PRINCIPAL DE MUESTRAS */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={18} color="#10b981" /> REGISTROS DE MUESTRAS EN LABORATORIO ({filteredSamples.length})
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Fecha Ingesta</th>
                  <th>Cliente / Proyecto</th>
                  <th>Material & Ensayo</th>
                  <th>Ubicación</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredSamples.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                      No se encontraron muestras registradas con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  filteredSamples.map((sample) => {
                    const isSelected = selectedSample && selectedSample.id === sample.id;
                    return (
                      <tr
                        key={sample.id}
                        onClick={() => setSelectedSample(sample)}
                        style={{
                          cursor: 'pointer',
                          background: isSelected ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                          borderLeft: isSelected ? '3px solid #10b981' : 'none',
                        }}
                      >
                        <td style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--primary)', fontSize: '0.82rem' }}>
                          {sample.code}
                        </td>
                        <td style={{ fontSize: '0.8rem' }}>{sample.fechaRecepcion}</td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{sample.cliente}</div>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{sample.proyecto}</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                            {getMaterialBadge(sample.tipoMaterial)}
                          </div>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{sample.ensayoSolicitado}</div>
                        </td>
                        <td style={{ fontSize: '0.78rem' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', color: 'var(--text-secondary)' }}>
                            <MapPin size={12} /> {sample.ubicacionLab}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(sample.status)}`}>
                            {sample.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEditModal(sample);
                              }}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.45rem', fontSize: '0.72rem' }}
                              title="Editar Muestra"
                            >
                              <Edit3 size={13} />
                            </button>
                            {currentRole.canAdmin && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`¿Eliminar registro de muestra ${sample.code}?`)) {
                                    deleteSample(sample.id);
                                    if (selectedSample?.id === sample.id) setSelectedSample(null);
                                  }
                                }}
                                className="btn btn-secondary"
                                style={{ padding: '0.25rem 0.45rem', fontSize: '0.72rem', color: '#ef4444' }}
                                title="Eliminar Muestra"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* PANEL DERECHO DE DETALLE DE CADENA DE CUSTODIA */}
        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {selectedSample ? (
            <>
              <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className={`badge ${getStatusBadgeClass(selectedSample.status)}`}>
                    {selectedSample.status}
                  </span>
                  <button
                    onClick={() => {
                      const nextStatus =
                        selectedSample.status === 'Recibida'
                          ? 'En Ensayo'
                          : selectedSample.status === 'En Ensayo'
                          ? 'Completada'
                          : selectedSample.status === 'Completada'
                          ? 'Entregada'
                          : 'Recibida';
                      updateSample(selectedSample.id, { status: nextStatus });
                      setSelectedSample({ ...selectedSample, status: nextStatus });
                    }}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                  >
                    Avanzar Estado ➡️
                  </button>
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.5rem 0 0.2rem 0', fontFamily: 'monospace' }}>
                  {selectedSample.code}
                </h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <strong>Cliente:</strong> {selectedSample.cliente}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <strong>Proyecto:</strong> {selectedSample.proyecto}
                </div>
              </div>

              {/* DETALLES DE INGESTA */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.78rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Tipo Material:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedSample.tipoMaterial}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Cantidad / Cant:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedSample.cantidad || 'N/A'}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Fecha Recepción:</span>
                  <strong>{selectedSample.fechaRecepcion}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Entrega Estimada:</span>
                  <strong>{selectedSample.fechaEstimadaEntrega || 'Pendiente'}</strong>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Ubicación en Lab:</span>
                  <strong style={{ color: '#10b981' }}>{selectedSample.ubicacionLab}</strong>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Ensayo Solicitado:</span>
                  <strong style={{ color: 'var(--primary)' }}>{selectedSample.ensayoSolicitado}</strong>
                </div>
              </div>

              {/* HISTORIAL DE CADENA DE CUSTODIA (TIMELINE) */}
              <div style={{ flex: 1, borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.85rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <History size={16} color="#10b981" /> Cadena de Custodia & Eventos
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto', paddingRight: '0.3rem' }}>
                  {(selectedSample.cadenaCustodia || []).map((event, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-input)', padding: '0.65rem 0.85rem', borderRadius: '6px', fontSize: '0.75rem', borderLeft: '3px solid #10b981' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '0.25rem', fontSize: '0.7rem' }}>
                        <span>{event.fecha}</span>
                        <span>👤 {event.usuario}</span>
                      </div>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{event.accion}</div>
                    </div>
                  ))}
                </div>

                {/* AGREGAR EVENTO DE CUSTODIA */}
                {currentRole.canEdit && (
                  <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Registrar nuevo evento de custodia..."
                      value={newCustodyText}
                      onChange={(e) => setNewCustodyText(e.target.value)}
                      style={{ fontSize: '0.78rem', flex: 1 }}
                    />
                    <button onClick={handleAddCustodyEvent} className="btn btn-primary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem', background: '#10b981' }}>
                      + Agregar
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
              <FlaskConical size={40} style={{ opacity: 0.4, marginBottom: '0.5rem' }} />
              <p>Seleccione una muestra para ver sus detalles y cadena de custodia.</p>
            </div>
          )}
        </div>
      </div>

      {/* DOCUMENTO IMPRESO DE TRAZABILIDAD OFICIAL RT-LSMCH-MUESTRAS */}
      {selectedSample && (
        <div className="print-page" style={{ background: '#ffffff', color: '#000000', padding: '2rem', borderRadius: '8px', fontFamily: 'Arial, sans-serif' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: '1rem' }}>
            <tbody>
              <tr>
                <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                  <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                  <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem' }}>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ</div>
                </td>
                <td style={{ width: '56%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                  <div style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.1rem' }}>REGISTROS TÉCNICOS DE TRAZABILIDAD</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>RT-LSMCH-MUESTRAS</div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Revisión 01</div>
                </td>
                <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#b91c1c' }}>LSMCH</div>
                  <div style={{ fontSize: '0.65rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                </td>
              </tr>
              <tr>
                <td colSpan="3" style={{ border: '1px solid #000', background: '#e0f2fe', textAlign: 'center', padding: '0.35rem', fontWeight: 'bold', fontSize: '0.9rem', color: '#0369a1' }}>
                  HOJA DE TRAZABILIDAD Y CADENA DE CUSTODIA DE MUESTRA
                </td>
              </tr>
            </tbody>
          </table>

          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '0.82rem', marginBottom: '1.25rem' }}>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #000', padding: '0.4rem', width: '20%', fontWeight: 'bold', background: '#f8fafc' }}>CÓDIGO DE MUESTRA:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem', width: '30%', fontWeight: 'bold', fontSize: '0.9rem', color: '#0284c7' }}>{selectedSample.code}</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem', width: '20%', fontWeight: 'bold', background: '#f8fafc' }}>ESTADO DE ENSAYO:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem', width: '30%', fontWeight: 'bold' }}>{selectedSample.status}</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', background: '#f8fafc' }}>CLIENTE:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{selectedSample.cliente}</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', background: '#f8fafc' }}>PROYECTO:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{selectedSample.proyecto}</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', background: '#f8fafc' }}>TIPO MATERIAL:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{selectedSample.tipoMaterial} ({selectedSample.cantidad})</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', background: '#f8fafc' }}>UBICACIÓN EN LAB:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{selectedSample.ubicacionLab}</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', background: '#f8fafc' }}>ENSAYO SOLICITADO:</td>
                <td colSpan="3" style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', color: '#0369a1' }}>{selectedSample.ensayoSolicitado}</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', background: '#f8fafc' }}>FECHA RECEPCIÓN:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{selectedSample.fechaRecepcion}</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', background: '#f8fafc' }}>FECHA ESTIMADA ENTREGA:</td>
                <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{selectedSample.fechaEstimadaEntrega}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ fontWeight: 'bold', fontSize: '0.88rem', color: '#0369a1', marginBottom: '0.4rem' }}>
            REGISTRO DE CADENA DE CUSTODIA
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', fontSize: '0.78rem' }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                <th style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'left' }}>Fecha / Hora</th>
                <th style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'left' }}>Acción / Evento de Custodia</th>
                <th style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'left' }}>Responsable</th>
              </tr>
            </thead>
            <tbody>
              {(selectedSample.cadenaCustodia || []).map((event, idx) => (
                <tr key={idx}>
                  <td style={{ border: '1px solid #000', padding: '0.35rem' }}>{event.fecha}</td>
                  <td style={{ border: '1px solid #000', padding: '0.35rem' }}>{event.accion}</td>
                  <td style={{ border: '1px solid #000', padding: '0.35rem' }}>{event.usuario}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginTop: '3rem', textAlign: 'center', fontSize: '0.78rem' }}>
            <div>
              <div style={{ borderTop: '1px solid #000', paddingTop: '0.3rem', fontWeight: 'bold' }}>
                {selectedSample.responsableRecepcion || 'Ing. Amir Atencio'}
              </div>
              <div>Recibido Por (LSMCH)</div>
            </div>
            <div>
              <div style={{ borderTop: '1px solid #000', paddingTop: '0.3rem', fontWeight: 'bold' }}>
                {selectedSample.tecnicoAsignado || 'Licdo. Juan Quiel'}
              </div>
              <div>Técnico de Laboratorio Asignado</div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INGRESAR MUESTRA */}
      {showAddModal && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '600px', maxWidth: '95%', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FlaskConical color="#10b981" size={20} /> Registrar Ingesta de Muestra
              </h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSample} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Código de Muestra</label>
                  <input type="text" className="form-input" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} required />
                </div>
                <div>
                  <label className="form-label">Tipo de Material</label>
                  <select className="form-select" value={formData.tipoMaterial} onChange={(e) => setFormData({ ...formData, tipoMaterial: e.target.value })}>
                    <option value="Suelos">🌱 Suelos</option>
                    <option value="Concreto">🧱 Concreto</option>
                    <option value="Asfalto">🛣️ Asfalto</option>
                    <option value="Agregados">🪨 Agregados</option>
                    <option value="Agua">💧 Agua de Mezcla</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Cliente / Solicitante *</label>
                  <input type="text" className="form-input" placeholder="ej. MOP / Constructora..." value={formData.cliente} onChange={(e) => setFormData({ ...formData, cliente: e.target.value })} required />
                </div>
                <div>
                  <label className="form-label">Proyecto *</label>
                  <input type="text" className="form-input" placeholder="ej. Carretera David - Boquete" value={formData.proyecto} onChange={(e) => setFormData({ ...formData, proyecto: e.target.value })} required />
                </div>
              </div>

              <div>
                <label className="form-label">Ensayo Solicitado *</label>
                <input type="text" className="form-input" placeholder="ej. Granulometría, Proctor, Resistencia a la Compresión..." value={formData.ensayoSolicitado} onChange={(e) => setFormData({ ...formData, ensayoSolicitado: e.target.value })} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Cantidad / Volumen</label>
                  <input type="text" className="form-input" placeholder="ej. 2 Sacos (50 kg)" value={formData.cantidad} onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Ubicación en Laboratorio</label>
                  <input type="text" className="form-input" placeholder="ej. Área 2 - Estante A-1" value={formData.ubicacionLab} onChange={(e) => setFormData({ ...formData, ubicacionLab: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Fecha Recepción</label>
                  <input type="date" className="form-input" value={formData.fechaRecepcion} onChange={(e) => setFormData({ ...formData, fechaRecepcion: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Fecha Estimada Entrega</label>
                  <input type="date" className="form-input" value={formData.fechaEstimadaEntrega} onChange={(e) => setFormData({ ...formData, fechaEstimadaEntrega: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Técnico Asignado</label>
                  <input type="text" className="form-input" value={formData.tecnicoAsignado} onChange={(e) => setFormData({ ...formData, tecnicoAsignado: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Responsable Recepción</label>
                  <input type="text" className="form-input" value={formData.responsableRecepcion} onChange={(e) => setFormData({ ...formData, responsableRecepcion: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="form-label">Observaciones</label>
                <textarea className="form-input" rows="2" value={formData.observaciones} onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })} placeholder="Condiciones de la muestra, estaca, profundidad..." />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">Cancelar</button>
                <button type="submit" className="btn btn-primary" style={{ background: '#10b981' }}>Guardar e Ingresar Muestra</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR MUESTRA */}
      {showEditModal && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '600px', maxWidth: '95%', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-primary)' }}>Editar Muestra {formData.code}</h3>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditSample} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Cliente</label>
                  <input type="text" className="form-input" value={formData.cliente} onChange={(e) => setFormData({ ...formData, cliente: e.target.value })} required />
                </div>
                <div>
                  <label className="form-label">Proyecto</label>
                  <input type="text" className="form-input" value={formData.proyecto} onChange={(e) => setFormData({ ...formData, proyecto: e.target.value })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Ensayo Solicitado</label>
                  <input type="text" className="form-input" value={formData.ensayoSolicitado} onChange={(e) => setFormData({ ...formData, ensayoSolicitado: e.target.value })} required />
                </div>
                <div>
                  <label className="form-label">Estado de la Muestra</label>
                  <select className="form-select" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="Recibida">📥 Recibida</option>
                    <option value="En Ensayo">🔬 En Ensayo</option>
                    <option value="Completada">✅ Completada</option>
                    <option value="Entregada">🚚 Entregada</option>
                    <option value="Retenida">⚠️ Retenida</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Ubicación en Lab</label>
                  <input type="text" className="form-input" value={formData.ubicacionLab} onChange={(e) => setFormData({ ...formData, ubicacionLab: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Técnico Asignado</label>
                  <input type="text" className="form-input" value={formData.tecnicoAsignado} onChange={(e) => setFormData({ ...formData, tecnicoAsignado: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowEditModal(false)} className="btn btn-secondary">Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
