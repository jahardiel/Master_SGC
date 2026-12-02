import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ROLES, CALIBRATION_STATUS } from '../data/initialData';
import {
  Sun,
  Moon,
  Bell,
  Search,
  Shield,
  QrCode,
  AlertTriangle,
  XCircle,
  Database,
  GraduationCap,
  Layers,
  FlaskConical,
} from 'lucide-react';

export const Navbar = ({ onOpenQRScanner }) => {
  const {
    activeSystemModule,
    setActiveSystemModule,
    currentRole,
    setCurrentRole,
    theme,
    setTheme,
    equipments,
    calibrations,
    acquisitions,
    setActiveModule,
    setSelectedEquipmentForResume,
    resetToSeedData,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const expiredCalibrations = calibrations.filter((c) => c.status === CALIBRATION_STATUS.VENCIDO);
  const upcomingCalibrations = calibrations.filter((c) => c.status === CALIBRATION_STATUS.PROXIMO);

  const totalAlerts = expiredCalibrations.length + upcomingCalibrations.length;

  const q = searchQuery.trim().toLowerCase();
  const filteredEquipments = q
    ? equipments.filter(
        (eq) =>
          eq.code.toLowerCase().includes(q) ||
          (eq.noActivoUtp && eq.noActivoUtp.toLowerCase().includes(q)) ||
          eq.name.toLowerCase().includes(q) ||
          (eq.serial && eq.serial.toLowerCase().includes(q)) ||
          (eq.brand && eq.brand.toLowerCase().includes(q))
      )
    : [];

  const filteredAcquisitions = q
    ? (acquisitions || []).filter(
        (acq) =>
          (acq.noIdAsignado && acq.noIdAsignado.toLowerCase().includes(q)) ||
          (acq.noActivoUtp && acq.noActivoUtp.toLowerCase().includes(q)) ||
          (acq.nombreEquipoBien && acq.nombreEquipoBien.toLowerCase().includes(q)) ||
          (acq.especificacionMarca && acq.especificacionMarca.toLowerCase().includes(q)) ||
          (acq.especificacionProveedor && acq.especificacionProveedor.toLowerCase().includes(q))
      )
    : [];

  const handleSelectSearchResult = (eq) => {
    setSelectedEquipmentForResume(eq);
    setActiveModule('resume');
    setSearchQuery('');
    setShowSearchResults(false);
  };

  const handleSelectAcquisitionResult = (acq) => {
    const matchedEq = equipments.find(
      (e) => e.code === acq.noIdAsignado || (acq.noActivoUtp && e.noActivoUtp === acq.noActivoUtp)
    );
    if (matchedEq) {
      setSelectedEquipmentForResume(matchedEq);
      setActiveModule('resume');
    } else {
      setActiveModule('acquisitions');
    }
    setSearchQuery('');
    setShowSearchResults(false);
  };

  return (
    <header className="navbar">
      {/* Membrete Oficial UTP - LSMCH */}
      <div className="brand" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }} onClick={() => setActiveSystemModule('hub')}>
        <img src="/utp-logo.png" alt="UTP Logo" style={{ height: '38px', width: 'auto', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }} />
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
          </div>
          <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            LABORATORIO DE SUELOS Y MATERIALES (LSMCH)
          </span>
        </div>
      </div>

      {/* Buscador Global por Código / Activo UTP */}
      <div style={{ position: 'relative', width: '380px' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.4rem', paddingRight: '2.5rem', borderRadius: '50px' }}
            placeholder="Buscar por ID. Lab (LSMCH), No. Activo UTP o Nombre..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
          />
          <button
            title="Escanear Código QR"
            onClick={onOpenQRScanner}
            style={{
              position: 'absolute',
              right: '8px',
              background: 'transparent',
              border: 'none',
              color: 'var(--accent)',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <QrCode size={18} />
          </button>
        </div>

        {/* Dropdown de Resultados */}
        {showSearchResults && (filteredEquipments.length > 0 || filteredAcquisitions.length > 0) && (
          <div
            className="glass-card"
            style={{
              position: 'absolute',
              top: '110%',
              left: 0,
              right: 0,
              zIndex: 500,
              maxHeight: '360px',
              overflowY: 'auto',
              padding: '0.5rem',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color-highlight)',
            }}
          >
            {filteredEquipments.length > 0 && (
              <div style={{ marginBottom: '0.5rem' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', padding: '0.2rem 0.5rem' }}>
                  📦 Equipos en Inventario ({filteredEquipments.length})
                </div>
                {filteredEquipments.map((eq) => (
                  <div
                    key={eq.id}
                    onClick={() => handleSelectSearchResult(eq)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      borderBottom: '1px solid var(--border-color)',
                    }}
                    className="sidebar-nav-item"
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent)' }}>
                        {eq.code} <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>({eq.noActivoUtp})</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{eq.name}</div>
                    </div>
                    <span className={`badge ${eq.status === 'Operativo' ? 'badge-vigente' : 'badge-vencido'}`}>
                      {eq.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {filteredAcquisitions.length > 0 && (
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '0.2rem 0.5rem', marginTop: '0.2rem' }}>
                  🛒 Recepciones RT-LSMCH-006 ({filteredAcquisitions.length})
                </div>
                {filteredAcquisitions.map((acq) => (
                  <div
                    key={acq.id}
                    onClick={() => handleSelectAcquisitionResult(acq)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      borderBottom: '1px solid var(--border-color)',
                    }}
                    className="sidebar-nav-item"
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#10b981' }}>
                        {acq.noIdAsignado} <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>({acq.fechaRecepcion})</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{acq.nombreEquipoBien}</div>
                    </div>
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                      RT-006 ({acq.tipoEquipo})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controles de Sistema */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Notificaciones */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="btn btn-secondary"
            style={{ borderRadius: '50%', padding: '0.6rem' }}
            title="Alertas DT-LSMCH-008"
          >
            <Bell size={18} />
            {totalAlerts > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  background: 'var(--status-vencido)',
                  color: '#fff',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {totalAlerts}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="glass-card"
              style={{
                position: 'absolute',
                right: 0,
                top: '120%',
                width: '340px',
                zIndex: 500,
                padding: '1rem',
                background: 'var(--bg-surface)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <h4 style={{ fontSize: '0.9rem' }}>Alertas Programa DT-LSMCH-008</h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total: {totalAlerts}</span>
              </div>

              {totalAlerts === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>
                  🟢 Programa de calibración al día.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '250px', overflowY: 'auto' }}>
                  {expiredCalibrations.map((c) => (
                    <div key={c.id} style={{ padding: '0.6rem', borderRadius: 'var(--radius-sm)', background: 'var(--status-vencido-bg)', fontSize: '0.8rem' }}>
                      <div style={{ color: 'var(--status-vencido)', fontWeight: 600 }}>
                        <XCircle size={14} /> {c.equipmentCode} ({c.noActivoUtp}) — VENCIDO
                      </div>
                      <div style={{ marginTop: '2px' }}>{c.equipmentName}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Switcher de Rol */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-input)', padding: '0.3rem 0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <Shield size={16} style={{ color: 'var(--accent)' }} />
          <select
            value={currentRole.key}
            onChange={(e) => setCurrentRole(ROLES[e.target.value])}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ADMIN">👑 Administrador (Jefe Lab)</option>
            <option value="METROLOGO">🔬 Responsable Técnico</option>
            <option value="TECNICO">🛠️ Técnico UTP</option>
            <option value="CONSULTA">👁️ Consulta / Solo Lectura</option>
          </select>
        </div>

        {/* Toggle Tema */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="btn btn-secondary"
          style={{ borderRadius: '50%', padding: '0.6rem' }}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Reset Data */}
        <button
          onClick={() => {
            if (window.confirm('¿Restablecer los formatos oficiales de la UTP LSMCH a los datos semilla?')) {
              resetToSeedData();
            }
          }}
          className="btn btn-secondary"
          style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
        >
          <Database size={14} /> Reset UTP
        </button>
      </div>
    </header>
  );
};
