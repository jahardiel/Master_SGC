import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CALIBRATION_STATUS } from '../data/initialData';
import { CalibrationReportsModule } from './CalibrationReportsModule';
import {
  Award,
  Plus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  FileText,
  GraduationCap,
  Edit,
  Trash2,
  Gauge,
} from 'lucide-react';

export const CalibrationModule = ({ defaultTab = 'program' }) => {
  const [activeSection, setActiveSection] = useState(defaultTab);

  useEffect(() => {
    setActiveSection(defaultTab);
  }, [defaultTab]);

  const {
    equipments,
    calibrations,
    addCalibration,
    updateCalibration,
    deleteCalibration,
    currentRole,
    setActiveModule,
    setSelectedEquipmentForResume,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingCalibration, setEditingCalibration] = useState(null);
  const [selectedCertPdf, setSelectedCertPdf] = useState(null);

  const [formData, setFormData] = useState({
    equipmentId: equipments[0]?.id || '',
    type: 'Calibración Externa',
    date: new Date().toISOString().split('T')[0],
    frequencyMonths: 12,
    nextDate: '',
    rangoPuntosCalibracion: 'Puntos según norma ASTM / ISO',
    calibradoPor: 'METROLOGÍA & CALIBRACIÓN S.A.',
    certificateNo: `CERT-UTP-${Date.now().toString().slice(-4)}`,
    result: 'Aprobado',
    uncertainty: '± 0.35%',
  });

  const handleDateOrFreqChange = (dateVal, freqVal) => {
    if (dateVal && freqVal) {
      const d = new Date(dateVal);
      d.setMonth(d.getMonth() + parseInt(freqVal));
      setFormData((prev) => ({
        ...prev,
        date: dateVal,
        frequencyMonths: freqVal,
        nextDate: d.toISOString().split('T')[0],
      }));
    }
  };

  const filteredCalibrations = calibrations.filter((c) => {
    if (filterStatus === 'ALL') return true;
    return c.status === filterStatus;
  });

  const handleOpenModal = () => {
    setEditingCalibration(null);
    const defaultEq = equipments[0];
    const initialDate = new Date().toISOString().split('T')[0];
    const initialFreq = defaultEq?.frequencyMonths || 12;
    const d = new Date(initialDate);
    d.setMonth(d.getMonth() + parseInt(initialFreq));

    setFormData({
      equipmentId: defaultEq?.id || '',
      type: 'Calibración Externa',
      date: initialDate,
      frequencyMonths: initialFreq,
      nextDate: d.toISOString().split('T')[0],
      rangoPuntosCalibracion: defaultEq?.rangos || '5 puntos de verificación',
      calibradoPor: defaultEq?.calibradoPor || 'LABORATORIO ACREDITADO ISO 17025',
      certificateNo: `CERT-UTP-${Date.now().toString().slice(-4)}`,
      result: 'Aprobado',
      uncertainty: '± 0.35%',
    });
    setShowModal(true);
  };

  const handleEditCalibration = (cal) => {
    setEditingCalibration(cal);
    setFormData({
      equipmentId: cal.equipmentId || equipments[0]?.id || '',
      type: cal.type || 'Calibración Externa',
      date: cal.date || new Date().toISOString().split('T')[0],
      frequencyMonths: cal.frequencyMonths || 12,
      nextDate: cal.nextDate || '',
      rangoPuntosCalibracion: cal.rangoPuntosCalibracion || '',
      calibradoPor: cal.calibradoPor || '',
      certificateNo: cal.certificateNo || '',
      result: cal.result || 'Aprobado',
      uncertainty: cal.uncertainty || '',
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedEq = equipments.find((eq) => eq.id === formData.equipmentId);

    const payload = {
      ...formData,
      equipmentCode: selectedEq?.code || 'N/A',
      noActivoUtp: selectedEq?.noActivoUtp || 'No Aplica',
      brandModel: `${selectedEq?.brand || selectedEq?.fabricante || 'N/A'} / ${selectedEq?.model || 'N/A'}`,
      equipmentName: selectedEq?.name || 'N/A',
    };

    if (editingCalibration) {
      updateCalibration(editingCalibration.id, payload);
    } else {
      addCalibration(payload);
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

  const handleDeleteCalibration = (cal) => {
    if (window.confirm(`¿Seguro que desea eliminar el registro de calibración del equipo ${cal.equipmentCode} (${cal.equipmentName}) del programa DT-LSMCH-008?`)) {
      deleteCalibration(cal.id);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Pestañas de Navegación del Módulo de Calibración */}
      <div
        style={{
          display: 'flex',
          gap: '0.6rem',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={() => setActiveSection('program')}
          className={`btn ${activeSection === 'program' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px', fontSize: '0.88rem', fontWeight: 700 }}
        >
          <Gauge size={16} /> Programa DT-LSMCH-008 (Cronograma)
        </button>
        <button
          onClick={() => setActiveSection('reports')}
          className={`btn ${activeSection === 'reports' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px', fontSize: '0.88rem', fontWeight: 700 }}
        >
          <Award size={16} /> Registro Entrada de Certificados (RT-LSMCH-056)
        </button>
      </div>

      {activeSection === 'reports' ? (
        <CalibrationReportsModule />
      ) : (
        <>
          {/* Membrete Oficial Formato DT-LSMCH-008 (Revisión 01) */}
          <div
            className="glass-card"
            style={{
              padding: '0.75rem',
              background: 'var(--bg-surface)',
              border: '1.5px solid var(--border-color-highlight)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid var(--border-color)' }}>
          <tbody>
            <tr>
              <td style={{ width: '22%', border: '1px solid var(--border-color)', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                  UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
                </div>
              </td>
              <td style={{ width: '56%', border: '1px solid var(--border-color)', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                  LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.15rem', color: 'var(--text-primary)' }}>
                  DOCUMENTOS DE TÉCNICOS
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 'bold', marginTop: '0.1rem', color: 'var(--text-primary)' }}>
                  DT-LSMCH-008
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.1rem', color: 'var(--text-primary)' }}>
                  Revisión 01
                </div>
              </td>
              <td style={{ width: '22%', border: '1px solid var(--border-color)', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#b91c1c' }}>LSMCH</div>
                <div style={{ fontSize: '0.65rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                <div style={{ fontSize: '0.6rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.25rem', color: 'var(--text-primary)' }}>
                  LABORATORIO DE SUELOS Y MATERIALES
                </div>
              </td>
            </tr>
            <tr>
              <td colSpan="3" style={{ border: '1px solid var(--border-color)', background: 'var(--bg-input)', textAlign: 'center', padding: '0.45rem', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-primary)', letterSpacing: '0.02em' }}>
                PROGRAMA DE VERIFICACIÓN Y/O CALIBRACIÓN DE EQUIPOS E INSTRUMENTOS DE ENSAYO
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Acciones & Filtros Semáforo */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`btn ${filterStatus === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '50px' }}
          >
            Todos ({calibrations.length})
          </button>

          <button
            onClick={() => setFilterStatus(CALIBRATION_STATUS.VIGENTE)}
            className={`btn ${filterStatus === CALIBRATION_STATUS.VIGENTE ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '50px', borderColor: 'var(--status-vigente)' }}
          >
            <CheckCircle2 size={16} style={{ color: 'var(--status-vigente)' }} /> Vigentes (
            {calibrations.filter((c) => c.status === CALIBRATION_STATUS.VIGENTE).length})
          </button>

          <button
            onClick={() => setFilterStatus(CALIBRATION_STATUS.PROXIMO)}
            className={`btn ${filterStatus === CALIBRATION_STATUS.PROXIMO ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '50px', borderColor: 'var(--status-proximo)' }}
          >
            <AlertTriangle size={16} style={{ color: 'var(--status-proximo)' }} /> Próximos (
            {calibrations.filter((c) => c.status === CALIBRATION_STATUS.PROXIMO).length})
          </button>

          <button
            onClick={() => setFilterStatus(CALIBRATION_STATUS.VENCIDO)}
            className={`btn ${filterStatus === CALIBRATION_STATUS.VENCIDO ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '50px', borderColor: 'var(--status-vencido)' }}
          >
            <XCircle size={16} style={{ color: 'var(--status-vencido)' }} /> Vencidos (
            {calibrations.filter((c) => c.status === CALIBRATION_STATUS.VENCIDO).length})
          </button>
        </div>

        {currentRole.canEdit && (
          <button onClick={handleOpenModal} className="btn btn-primary">
            <Plus size={18} /> Registrar Intervención DT-LSMCH-008
          </button>
        )}
      </div>

      {/* TABLA OFICIAL DT-LSMCH-008 */}
      <div className="table-responsive glass-card">
        <table className="custom-table" style={{ fontSize: '0.82rem' }}>
          <thead>
            <tr>
              <th>NUMERO DE INVENTARIO INTERNO</th>
              <th>No. DE ACTIVO UTP</th>
              <th>MARCA / MODELO</th>
              <th>EQUIPO / INSTRUMENTO &rarr; NOMBRE</th>
              <th>RANGO O PUNTOS DE CALIBRACIÓN</th>
              <th>CALIBRADO POR</th>
              <th>FRECUENCIA</th>
              <th>FECHA ÚLTIMA CALIBRACIÓN / VERIFICACIÓN</th>
              <th>FECHA APROXIMADA CALIBRACIÓN / VERIFICACIÓN</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredCalibrations.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  Sin registros en el programa DT-LSMCH-008.
                </td>
              </tr>
            ) : (
              filteredCalibrations.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace' }}>{c.equipmentCode}</td>
                  <td style={{ fontWeight: 600 }}>{c.noActivoUtp || 'No Aplica'}</td>
                  <td>{c.brandModel || 'N/A'}</td>
                  <td style={{ fontWeight: 600 }}>{c.equipmentName}</td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{c.rangoPuntosCalibracion || 'N/A'}</td>
                  <td style={{ fontWeight: 600 }}>{c.calibradoPor || c.providerName || 'N/A'}</td>
                  <td>{c.frequencyMonths} meses</td>
                  <td style={{ fontWeight: 600 }}>{c.date}</td>
                  <td style={{ fontWeight: 700, color: c.status === CALIBRATION_STATUS.VENCIDO ? 'var(--status-vencido)' : 'var(--status-vigente)' }}>
                    {c.nextDate}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'flex-end' }}>
                      <button onClick={() => setSelectedCertPdf(c)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Ver Certificado">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => handleViewResume(c.equipmentId)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Hoja de Vida">
                        <FileText size={14} />
                      </button>
                      {currentRole.canEdit && (
                        <button onClick={() => handleEditCalibration(c)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Editar Intervención">
                          <Edit size={14} />
                        </button>
                      )}
                      {currentRole.canEdit && (
                        <button onClick={() => handleDeleteCalibration(c)} className="btn btn-danger" style={{ padding: '0.35rem 0.5rem' }} title="Eliminar del Programa DT-LSMCH-008">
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

      {/* Modal Captura DT-LSMCH-008 */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '750px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
              {editingCalibration ? 'Editar Intervención en Programa DT-LSMCH-008' : 'Registrar Intervención en Programa DT-LSMCH-008'}
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Seleccionar Equipo del Inventario *</label>
                <select
                  className="form-select"
                  value={formData.equipmentId}
                  onChange={(e) => {
                    const eq = equipments.find((item) => item.id === e.target.value);
                    const freq = eq?.frequencyMonths || 12;
                    setFormData((prev) => ({
                      ...prev,
                      equipmentId: e.target.value,
                      frequencyMonths: freq,
                      rangoPuntosCalibracion: eq?.rangos || '5 puntos de verificación',
                      calibradoPor: eq?.calibradoPor || 'LABORATORIO ACREDITADO ISO 17025',
                    }));
                    handleDateOrFreqChange(formData.date, freq);
                  }}
                >
                  {equipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      [{eq.code}] ({eq.noActivoUtp}) — {eq.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Tipo de Intervención *</label>
                  <select
                    className="form-select"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="Calibración Externa">Calibración Externa</option>
                    <option value="Verificación Interna">Verificación Interna Intermedia</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">No. de Certificado / Informe *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.certificateNo}
                    onChange={(e) => setFormData({ ...formData, certificateNo: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Rango o Puntos de Calibración *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: 100 kN - 2000 kN (5 puntos)"
                    value={formData.rangoPuntosCalibracion}
                    onChange={(e) => setFormData({ ...formData, rangoPuntosCalibracion: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Calibrado Por (Empresa / Lab) *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: METROLOGÍA & CALIBRACIÓN S.A."
                    value={formData.calibradoPor}
                    onChange={(e) => setFormData({ ...formData, calibradoPor: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Fecha Última Calibración *</label>
                  <input
                    type="date"
                    className="form-input"
                    required
                    value={formData.date}
                    onChange={(e) => handleDateOrFreqChange(e.target.value, formData.frequencyMonths)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Frecuencia (Meses)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.frequencyMonths}
                    onChange={(e) => handleDateOrFreqChange(formData.date, parseInt(e.target.value) || 12)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Fecha Aproximada Próxima (Auto)</label>
                  <input type="date" className="form-input" readOnly value={formData.nextDate} style={{ background: 'var(--bg-card)' }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Registrar en DT-LSMCH-008
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Certificado */}
      {selectedCertPdf && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px', background: '#fff', color: '#000' }}>
            <div style={{ borderBottom: '2px solid #0284c7', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: '#0284c7' }}>CERTIFICADO DE CALIBRACIÓN UTP LSMCH</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#555' }}>Documento Técnico DT-LSMCH-008</p>
            </div>
            <div style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              <p><strong>Equipo:</strong> {selectedCertPdf.equipmentName}</p>
              <p><strong>ID Lab / No. Inventario:</strong> {selectedCertPdf.equipmentCode}</p>
              <p><strong>No. Activo UTP:</strong> {selectedCertPdf.noActivoUtp}</p>
              <p><strong>Calibrado Por:</strong> {selectedCertPdf.calibradoPor}</p>
              <p><strong>Fecha Última:</strong> {selectedCertPdf.date}</p>
              <p><strong>Fecha Próxima:</strong> {selectedCertPdf.nextDate}</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.25rem' }}>
              <button onClick={() => setSelectedCertPdf(null)} className="btn btn-secondary" style={{ background: '#e2e8f0', color: '#000' }}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
