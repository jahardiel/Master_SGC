import { formatLabNumber } from '../data/labNumbers';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Boxes,
  Award,
  ShoppingBag,
  Wrench,
  FileText,
  QrCode,
  ShieldCheck,
  FlaskConical,
  Layers,
  Home,
  Gauge,
  Microscope,
  ArrowLeft,
  Users,
  Building2,
  Receipt,
  FileSpreadsheet,
  Clipboard,
  Briefcase,
  ChevronDown,
  ChevronRight,
  BarChart3,
  BookOpen,
} from 'lucide-react';

export const Sidebar = () => {
  const {
    activeSystemModule,
    setActiveSystemModule,
    activeClientsTab,
    setActiveClientsTab,
    activeModule,
    setActiveModule,
    calibrations,
    samples,
    clients,
    servicesCatalog = [],
    quotations,
    serviceOrders = [],
    clientOrders = [],
    calibrationReports = [],
    sgcDocuments = [],
  } = useApp();

  const [isAdminOpen, setIsAdminOpen] = useState(true);
  const [isEquipmentsOpen, setIsEquipmentsOpen] = useState(true);

  const expiredCount = calibrations.filter((c) => c.status === 'Vencido').length;
  const inProgressSamples = samples.filter((s) => s.status === 'En Ensayo').length;
  const pendingCertReviewsCount = calibrationReports.filter((r) => r.revisionRt056?.estadoRevision === 'Pendiente').length;

  const equipmentNavItems = [
    { id: 'dashboard', label: 'Panel de Control', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventario de Equipos', icon: Boxes },
    {
      id: 'calibration',
      label: 'Programa Calibración (DT-008)',
      icon: Gauge,
      badge: expiredCount > 0 ? `${expiredCount} Vencido` : null,
    },
    {
      id: 'calibration-reports',
      label: 'Entrada Certificados (RT-056)',
      icon: Award,
      badge: pendingCertReviewsCount > 0 ? `${pendingCertReviewsCount} Pend.` : null,
      badgeColor: '#f59e0b',
    },
    { id: 'acquisitions', label: 'Adquisición (RT-006)', icon: ShoppingBag },
    { id: 'verification', label: 'Verificación Compras (RT-008)', icon: ShieldCheck },
    { id: 'maintenance', label: 'Mantenimientos', icon: Wrench },
    { id: 'resume', label: 'Hoja de Vida Digital', icon: FileText },
    { id: 'labels', label: 'Etiquetas QR (RT-005)', icon: QrCode },
    { id: 'admin', label: 'Auditoría & Plantillas', icon: ShieldCheck },
  ];

  const totalReportsCount = serviceOrders.reduce((acc, o) => {
    const qty = parseInt(o.cantidadInformes || 1, 10) || 1;
    return acc + qty;
  }, 0);

  const clientsNavItems = [
    {
      id: 'clients',
      label: 'Directorio de Clientes',
      icon: Users,
      badge: `${clients.length} Clientes`,
      badgeColor: '#a855f7',
    },
    {
      id: 'catalog',
      label: 'Catálogo de Ensayos',
      icon: FileSpreadsheet,
      badge: `${servicesCatalog.length} Ensayos`,
      badgeColor: '#6366f1',
    },
    {
      id: 'pedidos',
      label: 'Pedidos de Clientes (RA-037)',
      icon: ShoppingBag,
      badge: `${clientOrders.length} Pedidos`,
      badgeColor: '#ec4899',
    },
    {
      id: 'quotations',
      label: 'Cotizaciones',
      icon: Receipt,
      badge: `${quotations.length} Cot.`,
      badgeColor: '#10b981',
    },
    {
      id: 'orders',
      label: 'Órdenes de Servicio',
      icon: Clipboard,
      badge: `${serviceOrders.length} OS`,
      badgeColor: '#0284c7',
    },
    {
      id: 'reports',
      label: 'Registro de Informes',
      icon: FileText,
      badge: `${totalReportsCount} Inf.`,
      badgeColor: '#f59e0b',
    },
    {
      id: 'analytics',
      label: 'Informes & Finanzas',
      icon: BarChart3,
      badge: 'KPIs',
      badgeColor: '#0ea5e9',
    },
  ];

  // GRUPO DESPLEGABLE / COLAPSABLE DEL MÓDULO DE EQUIPOS
  const renderEquipmentsGroup = () => {
    const isModuleActive = activeSystemModule === 'equipments';

    return (
      <div
        style={{
          background: isModuleActive ? 'rgba(2, 132, 199, 0.12)' : 'rgba(2, 132, 199, 0.05)',
          border: '1px solid rgba(2, 132, 199, 0.3)',
          borderRadius: '12px',
          padding: '0.45rem',
          marginBottom: '0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.3rem',
          transition: 'all 0.2s ease',
        }}
      >
        <button
          onClick={() => {
            if (activeSystemModule !== 'equipments') {
              setActiveSystemModule('equipments');
              if (!activeModule) setActiveModule('dashboard');
              setIsEquipmentsOpen(true);
            } else {
              setIsEquipmentsOpen(!isEquipmentsOpen);
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            background: 'transparent',
            border: 'none',
            color: '#0284c7',
            padding: '0.45rem 0.55rem',
            cursor: 'pointer',
            borderRadius: '8px',
            fontWeight: 800,
            fontSize: '0.85rem',
            textAlign: 'left',
          }}
          title="MÓDULO DE EQUIPOS (Clic para desplegar / contraer)"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Boxes size={18} color="#0284c7" />
            <span style={{ letterSpacing: '0.02em', textTransform: 'uppercase' }}>MÓDULO DE EQUIPOS</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            {expiredCount > 0 && (
              <span
                style={{
                  fontSize: '0.65rem',
                  padding: '0.1rem 0.35rem',
                  borderRadius: '8px',
                  background: 'var(--status-vencido)',
                  color: '#fff',
                  fontWeight: 700,
                }}
                title={`${expiredCount} calibraciones vencidas`}
              >
                {formatLabNumber(expiredCount, 0)} !
              </span>
            )}
            <span
              style={{
                fontSize: '0.65rem',
                padding: '0.1rem 0.4rem',
                borderRadius: '8px',
                background: 'rgba(2, 132, 199, 0.2)',
                color: '#0284c7',
                fontWeight: 700,
              }}
            >
              10 Submódulos
            </span>
            {isEquipmentsOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </div>
        </button>

        {isEquipmentsOpen && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '0.2rem', paddingLeft: '0.2rem' }}>
            {equipmentNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isModuleActive && activeModule === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSystemModule('equipments');
                    setActiveModule(item.id);
                  }}
                  className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                  style={{
                    padding: '0.5rem 0.7rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={16} />
                  <span style={{ flex: 1, fontWeight: isActive ? 700 : 500 }}>{item.label}</span>
                  {item.badge && (
                    <span
                      style={{
                        fontSize: '0.68rem',
                        padding: '0.12rem 0.45rem',
                        borderRadius: '10px',
                        background: item.badgeColor || 'var(--status-vencido)',
                        color: '#fff',
                        fontWeight: 700,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderAdminGroup = () => {
    const isModuleActive = activeSystemModule === 'clients-services';

    return (
      <div
        style={{
          background: isModuleActive ? 'rgba(168, 85, 247, 0.12)' : 'rgba(168, 85, 247, 0.05)',
          border: '1px solid rgba(168, 85, 247, 0.3)',
          borderRadius: '12px',
          padding: '0.45rem',
          marginBottom: '0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.3rem',
          transition: 'all 0.2s ease',
        }}
      >
        <button
          onClick={() => {
            if (activeSystemModule !== 'clients-services') {
              setActiveSystemModule('clients-services');
              if (!activeClientsTab) setActiveClientsTab('clients');
              setIsAdminOpen(true);
            } else {
              setIsAdminOpen(!isAdminOpen);
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            background: 'transparent',
            border: 'none',
            color: '#a855f7',
            padding: '0.45rem 0.55rem',
            cursor: 'pointer',
            borderRadius: '8px',
            fontWeight: 800,
            fontSize: '0.85rem',
            textAlign: 'left',
          }}
          title="Módulo Administrativo (Clic para ingresar / contraer)"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building2 size={18} color="#a855f7" />
            <span>MÓDULO ADMINISTRATIVO</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <span
              style={{
                fontSize: '0.65rem',
                padding: '0.1rem 0.4rem',
                borderRadius: '8px',
                background: 'rgba(168, 85, 247, 0.2)',
                color: '#a855f7',
                fontWeight: 700,
              }}
            >
              7 Submódulos
            </span>
            {isAdminOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </div>
        </button>

        {isAdminOpen && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '0.2rem', paddingLeft: '0.2rem' }}>
            {clientsNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = isModuleActive && activeClientsTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSystemModule('clients-services');
                    setActiveClientsTab(item.id);
                  }}
                  className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                  style={{
                    padding: '0.5rem 0.7rem',
                    borderRadius: '8px',
                    background: isActive ? 'linear-gradient(135deg, #a855f7, #7e22ce)' : 'rgba(168, 85, 247, 0.08)',
                    color: isActive ? '#ffffff' : '#a855f7',
                    border: isActive ? 'none' : '1px solid rgba(168, 85, 247, 0.25)',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={16} style={{ color: isActive ? '#fff' : '#a855f7' }} />
                  <span style={{ flex: 1, fontWeight: isActive ? 700 : 600 }}>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // BOTÓN DEL MÓDULO DE DOCUMENTOS DEL SGC (LISTA MAESTRA DG-LSMCH-019)
  const renderSgcDocumentsButton = () => {
    const isSgcActive = activeSystemModule === 'sgc-documents';
    return (
      <button
        onClick={() => setActiveSystemModule('sgc-documents')}
        className={`sidebar-nav-item ${isSgcActive ? 'active' : ''}`}
        style={{
          background: isSgcActive ? 'linear-gradient(135deg, #0284c7, #0369a1)' : 'rgba(2, 132, 199, 0.08)',
          color: isSgcActive ? '#fff' : '#0284c7',
          border: '1px solid rgba(2, 132, 199, 0.3)',
          marginBottom: '0.4rem',
        }}
        title="Módulo de Documentos del SGC (Lista Maestra DG-LSMCH-019)"
      >
        <BookOpen size={18} />
        <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 700 }}>
          Documentos SGC
        </span>
        <span
          className="badge"
          style={{
            fontSize: '0.68rem',
            background: isSgcActive ? 'rgba(255,255,255,0.25)' : 'rgba(2, 132, 199, 0.2)',
            color: isSgcActive ? '#fff' : '#0284c7',
            fontWeight: 800,
          }}
        >
          {formatLabNumber(sgcDocuments.length, 0)}
        </span>
      </button>
    );
  };

  return (
    <aside className="sidebar">
      {/* BOTÓN SUPERIOR PARA VOLVER AL PORTAL / HUB */}
      <div style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <button
          onClick={() => setActiveSystemModule('hub')}
          className={`sidebar-nav-item ${activeSystemModule === 'hub' ? 'active' : ''}`}
          style={{ width: '100%', color: activeSystemModule === 'hub' ? '#fff' : 'var(--accent)', fontWeight: 700 }}
          title="Volver al Portal Principal de Módulos (Hub)"
        >
          {activeSystemModule === 'hub' ? <Home size={18} /> : <ArrowLeft size={18} />}
          <span>{activeSystemModule === 'hub' ? 'Portal de Módulos (Hub)' : '⬅️ Volver al Hub'}</span>
        </button>
      </div>

      {renderAdminGroup()}

      <button
        type="button"
        onClick={() => setActiveSystemModule('lab-assays')}
        className="sidebar-nav-item assays-nav-item"
        aria-current={activeSystemModule === 'lab-assays' ? 'page' : undefined}
        style={{ marginBottom: '0.75rem' }}
      >
        <span>ENSAYOS</span>
      </button>

      {/* TÍTULO DE MÓDULO ACTIVO */}
      <div style={{ marginBottom: '0.75rem', paddingLeft: '0.5rem' }}>
        <p style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 700 }}>
          {activeSystemModule === 'equipments'
            ? 'MÓDULO DE EQUIPOS'
            : activeSystemModule === 'samples'
            ? 'TRAZABILIDAD DE MUESTRAS'
            : activeSystemModule === 'clients-services'
            ? '🏛️ MÓDULO ADMINISTRATIVO'
            : activeSystemModule === 'sgc-documents'
            ? '📑 DOCUMENTOS DEL SGC'
            : activeSystemModule === 'lab-assays'
            ? 'MÓDULO DE ENSAYOS'
            : 'SISTEMA CENTRAL LSMCH'}
        </p>
      </div>

      {/* MENÚ SI ESTAMOS EN DOCUMENTOS DEL SGC */}
      {activeSystemModule === 'sgc-documents' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {renderSgcDocumentsButton()}

          <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.2rem' }}>
              OTROS MÓDULOS DEL SISTEMA
            </p>
            {renderEquipmentsGroup()}
            <button
              onClick={() => setActiveSystemModule('samples')}
              className="sidebar-nav-item"
              style={{ color: '#10b981' }}
            >
              <FlaskConical size={18} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Trazabilidad Muestras 🧪</span>
            </button>
          </div>
        </div>
      )}

      {/* MENÚ SI ESTAMOS EN MÓDULO ADMINISTRATIVO */}
      {activeSystemModule === 'clients-services' && (
        <>
          <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.2rem' }}>
              OTROS MÓDULOS DEL SISTEMA
            </p>
            {renderSgcDocumentsButton()}
            {renderEquipmentsGroup()}
            <button
              onClick={() => setActiveSystemModule('samples')}
              className="sidebar-nav-item"
              style={{ color: '#10b981' }}
            >
              <FlaskConical size={18} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Trazabilidad Muestras 🧪</span>
            </button>
          </div>
        </>
      )}

      {/* MENÚ SI ESTAMOS EN EQUIPOS */}
      {activeSystemModule === 'equipments' && (
        <>
          {renderEquipmentsGroup()}

          <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.2rem' }}>
              MÓDULOS ADICIONALES
            </p>
            {renderSgcDocumentsButton()}
            <button
              onClick={() => setActiveSystemModule('samples')}
              className="sidebar-nav-item"
              style={{ color: '#10b981' }}
            >
              <FlaskConical size={18} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Trazabilidad Muestras 🧪</span>
            </button>
          </div>
        </>
      )}

      {/* MENÚ SI ESTAMOS EN TRAZABILIDAD DE MUESTRAS */}
      {activeSystemModule === 'samples' && (
        <>
          <button
            onClick={() => setActiveSystemModule('samples')}
            className="sidebar-nav-item active"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', marginBottom: '0.75rem' }}
          >
            <FlaskConical size={18} />
            <span style={{ flex: 1, fontSize: '0.88rem', fontWeight: 700 }}>Gestión de Muestras</span>
            {inProgressSamples > 0 && (
              <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem', borderRadius: '10px', background: '#f59e0b', color: '#fff', fontWeight: 700 }}>
                {inProgressSamples} Ensayo
              </span>
            )}
          </button>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.2rem' }}>
              MÓDULOS ADICIONALES
            </p>
            {renderSgcDocumentsButton()}
            {renderEquipmentsGroup()}
          </div>
        </>
      )}

      {/* MENÚ SI ESTAMOS EN PORTAL / HUB */}
      {activeSystemModule === 'hub' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.2rem' }}>
            MÓDULOS DEL SISTEMA
          </p>
          {renderSgcDocumentsButton()}
          {renderEquipmentsGroup()}
          <button
            onClick={() => setActiveSystemModule('samples')}
            className="sidebar-nav-item"
            style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)' }}
          >
            <FlaskConical size={18} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Trazabilidad Muestras</span>
          </button>
        </div>
      )}

      {/* PIE CON LOGO DE UTP */}
      <div style={{ marginTop: 'auto', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingLeft: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
          <img src="/utp-logo.png" alt="UTP Logo" style={{ height: '28px', width: 'auto', objectFit: 'contain' }} />
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.78rem' }}>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>LSMCH — CR. Chiriquí (Revisión 01)</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
