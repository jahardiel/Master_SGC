import { formatLabNumber } from '../data/labNumbers';
import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Boxes,
  FlaskConical,
  Award,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  Building2,
  Activity,
  CheckCircle2,
  Clock,
  Layers,
  Wrench,
  Users,
  Receipt,
  Clipboard,
  ShoppingBag,
  BookOpen,
} from 'lucide-react';

export const ModuleHub = () => {
  const {
    equipments,
    calibrations,
    samples,
    clients = [],
    servicesCatalog = [],
    quotations = [],
    serviceOrders = [],
    clientOrders = [],
    sgcDocuments = [],
    setActiveSystemModule,
    setActiveClientsTab,
    setActiveModule,
  } = useApp();

  const totalEquipments = equipments.length;
  const expiredCalibrations = calibrations.filter((c) => c.status === 'Vencido').length;
  const inProgressSamples = samples.filter((s) => s.status === 'En Ensayo').length;
  const totalSamples = samples.length;

  const handleOpenEquipments = () => {
    setActiveSystemModule('equipments');
    setActiveModule('dashboard');
  };

  const handleOpenSamples = () => {
    setActiveSystemModule('samples');
  };

  const handleOpenClientsTab = (tab) => {
    setActiveSystemModule('clients-services');
    if (setActiveClientsTab) {
      setActiveClientsTab(tab);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '1rem 0' }}>
      {/* BANNER PRINCIPAL DE BIENVENIDA */}
      <div
        className="glass-card"
        style={{
          padding: '2.5rem 2rem',
          background: 'linear-gradient(135deg, rgba(3, 105, 161, 0.15), rgba(14, 116, 144, 0.05))',
          border: '1px solid rgba(14, 165, 233, 0.2)',
          borderRadius: '16px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '750px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#0284c7', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              <Building2 size={18} /> UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — CENTRO REGIONAL DE CHIRIQUÍ
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 0.5rem 0', background: 'linear-gradient(90deg, var(--text-primary), #0284c7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              PORTAL DE MÓDULOS DE GESTIÓN TÉCNICA (LSMCH)
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
              Sistema Centralizado del Laboratorio de Suelos y Materiales. Seleccione el módulo de trabajo deseado para gestionar los registros técnicos, metrología de equipos, trazabilidad de muestras, clientes y cotizaciones oficiales conforme al estándar ISO/IEC 17025.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <img src="/utp-logo.png" alt="UTP Logo" style={{ height: '70px', objectFit: 'contain', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.1))' }} />
          </div>
        </div>
      </div>

      {/* TARJETAS RESUMEN DE INDICADORES GENERALES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(2, 132, 199, 0.15)', color: '#0284c7', padding: '0.85rem', borderRadius: '12px' }}>
            <Boxes size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{formatLabNumber(totalEquipments, 0)}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Equipos en Inventario</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: expiredCalibrations > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: expiredCalibrations > 0 ? '#ef4444' : '#10b981', padding: '0.85rem', borderRadius: '12px' }}>
            <Activity size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{formatLabNumber(expiredCalibrations, 0)}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Calibraciones Vencidas</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '0.85rem', borderRadius: '12px' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{inProgressSamples}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Muestras en Ensayo</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '0.85rem', borderRadius: '12px' }}>
            <FlaskConical size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{formatLabNumber(totalSamples, 0)}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Muestras Registradas</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }} onClick={() => setActiveSystemModule('sgc-documents')}>
          <div style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', padding: '0.85rem', borderRadius: '12px' }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{formatLabNumber(sgcDocuments.length, 0)}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Lista Maestra SGC (DG-019)</div>
          </div>
        </div>
      </div>

      {/* SECCIÓN DE SELECCIÓN DE MÓDULOS DEL SISTEMA */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* MÓDULO ADMINISTRATIVO PRINCIPAL */}
        <div
          className="glass-card"
          style={{
            padding: '2rem',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.05), rgba(99, 102, 241, 0.02))',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#a855f7', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <Building2 size={18} /> GESTIÓN OPERATIVA & COMERCIAL
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0.2rem 0 0.4rem 0', color: 'var(--text-primary)' }}>
                🏛️ MÓDULO ADMINISTRATIVO
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0, maxWidth: '800px' }}>
                Módulo principal para la administración comercial y operativa del laboratorio. Contiene el directorio de clientes, tarifario de ensayos, cotizaciones oficiales y órdenes de servicio.
              </p>
            </div>
            <button
              onClick={() => handleOpenClientsTab('clients')}
              className="btn btn-primary"
              style={{ background: 'linear-gradient(135deg, #a855f7, #7e22ce)', padding: '0.75rem 1.25rem', fontSize: '0.9rem' }}
            >
              Ingresar al Módulo Administrativo <ArrowRight size={18} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            {/* SUB-MÓDULO 1: DIRECTORIO DE CLIENTES */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1rem',
                borderLeft: '4px solid #a855f7',
                background: 'var(--bg-surface)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#a855f7', padding: '0.6rem', borderRadius: '10px' }}>
                    <Users size={22} />
                  </div>
                  <span className="badge" style={{ fontSize: '0.7rem', background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
                    👥 {formatLabNumber(clients.length, 0)} Clientes
                  </span>
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.3rem 0', color: 'var(--text-primary)' }}>
                  Directorio de Clientes
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                  Base comercial de empresas privadas, instituciones públicas y particulares.
                </p>
              </div>
              <button
                onClick={() => handleOpenClientsTab('clients')}
                className="btn btn-secondary"
                style={{ width: '100%', fontSize: '0.8rem', color: '#a855f7', borderColor: 'rgba(168, 85, 247, 0.3)' }}
              >
                Abrir Directorio <ArrowRight size={14} />
              </button>
            </div>

            {/* SUB-MÓDULO 2: CATÁLOGO DE ENSAYOS */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1rem',
                borderLeft: '4px solid #6366f1',
                background: 'var(--bg-surface)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#6366f1', padding: '0.6rem', borderRadius: '10px' }}>
                    <FileSpreadsheet size={22} />
                  </div>
                  <span className="badge" style={{ fontSize: '0.7rem', background: 'rgba(99, 102, 241, 0.15)', color: '#6366f1', borderColor: 'rgba(99, 102, 241, 0.3)' }}>
                    🧪 {formatLabNumber(servicesCatalog.length, 0)} Ensayos
                  </span>
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.3rem 0', color: 'var(--text-primary)' }}>
                  Catálogo de Ensayos
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                  Tarifario oficial UTP de Suelos, Concreto, Asfalto y Agregados.
                </p>
              </div>
              <button
                onClick={() => handleOpenClientsTab('catalog')}
                className="btn btn-secondary"
                style={{ width: '100%', fontSize: '0.8rem', color: '#6366f1', borderColor: 'rgba(99, 102, 241, 0.3)' }}
              >
                Abrir Catálogo <ArrowRight size={14} />
              </button>
            </div>

            {/* SUB-MÓDULO: PEDIDOS DE CLIENTES (RA-LSMCH-037) */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1rem',
                borderLeft: '4px solid #ec4899',
                background: 'var(--bg-surface)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ background: 'rgba(236, 72, 153, 0.12)', color: '#ec4899', padding: '0.6rem', borderRadius: '10px' }}>
                    <ShoppingBag size={22} />
                  </div>
                  <span className="badge" style={{ fontSize: '0.7rem', background: 'rgba(236, 72, 153, 0.15)', color: '#ec4899', borderColor: 'rgba(236, 72, 153, 0.3)' }}>
                    🛍️ {formatLabNumber(clientOrders.length, 0)} Pedidos
                  </span>
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.3rem 0', color: 'var(--text-primary)' }}>
                  Pedidos de Clientes (RA-037)
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                  Formulario oficial de recepción de pedidos de clientes y auto-generación por cotizaciones.
                </p>
              </div>
              <button
                onClick={() => handleOpenClientsTab('pedidos')}
                className="btn btn-secondary"
                style={{ width: '100%', fontSize: '0.8rem', color: '#ec4899', borderColor: 'rgba(236, 72, 153, 0.3)' }}
              >
                Abrir Pedidos (RA-037) <ArrowRight size={14} />
              </button>
            </div>

            {/* SUB-MÓDULO 3: COTIZACIONES */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1rem',
                borderLeft: '4px solid #10b981',
                background: 'var(--bg-surface)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', padding: '0.6rem', borderRadius: '10px' }}>
                    <Receipt size={22} />
                  </div>
                  <span className="badge" style={{ fontSize: '0.7rem', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                    📄 {formatLabNumber(quotations.length, 0)} Cotizaciones
                  </span>
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.3rem 0', color: 'var(--text-primary)' }}>
                  Cotizaciones Oficiales
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                  Generador de propuestas institucionales RA-LSMCH-002 con viáticos.
                </p>
              </div>
              <button
                onClick={() => handleOpenClientsTab('quotations')}
                className="btn btn-secondary"
                style={{ width: '100%', fontSize: '0.8rem', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}
              >
                Abrir Cotizaciones <ArrowRight size={14} />
              </button>
            </div>

            {/* SUB-MÓDULO 4: ÓRDENES DE SERVICIO */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1rem',
                borderLeft: '4px solid #0284c7',
                background: 'var(--bg-surface)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ background: 'rgba(2, 132, 199, 0.12)', color: '#0284c7', padding: '0.6rem', borderRadius: '10px' }}>
                    <Clipboard size={22} />
                  </div>
                  <span className="badge" style={{ fontSize: '0.7rem', background: 'rgba(2, 132, 199, 0.15)', color: '#0284c7', borderColor: 'rgba(2, 132, 199, 0.3)' }}>
                    📋 {formatLabNumber(serviceOrders.length, 0)} Órdenes OS
                  </span>
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.3rem 0', color: 'var(--text-primary)' }}>
                  Órdenes de Servicio (OS)
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                  Control de servicios aprobados y asignación de consecutivos de informes.
                </p>
              </div>
              <button
                onClick={() => handleOpenClientsTab('orders')}
                className="btn btn-secondary"
                style={{ width: '100%', fontSize: '0.8rem', color: '#0284c7', borderColor: 'rgba(2, 132, 199, 0.3)' }}
              >
                Abrir Órdenes OS <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        <section className="glass-card assays-hub-card" style={{ padding: '1.5rem' }}>
          <h2>ENSAYOS</h2>
          <p>Registros de las unidades de Concreto y Geotecnia.</p>
          <button type="button" className="btn assays-nav-item" onClick={() => setActiveSystemModule('lab-assays')}>
            Abrir ENSAYOS
          </button>
        </section>

        {/* MÓDULOS TÉCNICOS DEL LABORATORIO */}
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers color="var(--primary)" size={22} /> MÓDULOS TÉCNICOS DE LABORATORIO
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {/* MÓDULO EQUIPOS Y METROLOGÍA */}
            <div
              className="glass-card"
              style={{
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1.5rem',
                borderTop: '4px solid #0284c7',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ background: 'rgba(2, 132, 199, 0.12)', color: '#0284c7', padding: '0.85rem', borderRadius: '12px' }}>
                    <Boxes size={30} />
                  </div>
                  <span className="badge badge-vigente" style={{ fontSize: '0.75rem' }}>
                    🟢 ACTIVO (RT-001 / DT-008)
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.5rem 0', textTransform: 'uppercase' }}>
                  MÓDULO DE EQUIPOS
                </h3>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
                  Administración del inventario de equipos (EM, EA, CR, HE). Incluye programa de calibraciones (DT-008), recepción (RT-006), hojas de vida (RT-001) y QR (RT-005).
                </p>
              </div>

              <button onClick={handleOpenEquipments} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                Ingresar a Equipos <ArrowRight size={18} />
              </button>
            </div>

            {/* MÓDULO TRAZABILIDAD DE MUESTRAS */}
            <div
              className="glass-card"
              style={{
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1.5rem',
                borderTop: '4px solid #10b981',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', padding: '0.85rem', borderRadius: '12px' }}>
                    <FlaskConical size={30} />
                  </div>
                  <span className="badge badge-vigente" style={{ fontSize: '0.75rem', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                    🟢 ACTIVO
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>
                  Trazabilidad de Muestras
                </h3>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
                  Control de muestras ingresadas para ensayos de Suelos, Concreto, Asfalto y Agregados. Gestión de cadena de custodia y ubicación física en laboratorio.
                </p>
              </div>

              <button onClick={handleOpenSamples} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                Ingresar a Muestras <ArrowRight size={18} />
              </button>
            </div>

            {/* MÓDULO DOCUMENTOS DEL SGC (LISTA MAESTRA DG-LSMCH-019) */}
            <div
              className="glass-card"
              style={{
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1.5rem',
                borderTop: '4px solid #3b82f6',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6', padding: '0.85rem', borderRadius: '12px' }}>
                    <BookOpen size={30} />
                  </div>
                  <span className="badge badge-vigente" style={{ fontSize: '0.75rem', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
                    🟢 ISO/IEC 17025 (8.3)
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>
                  DOCUMENTOS DEL SGC (DG-019)
                </h3>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
                  Lista Maestra de Documentos y Registros Internos del LSMCH. Catálogo normativo por tipos (DG, DT, MI, RT, RA, FT, HC), control de versiones, visor de archivos (PDF/Word/Excel) y exportación oficial.
                </p>
              </div>

              <button
                onClick={() => setActiveSystemModule('sgc-documents')}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
              >
                Ingresar a Documentos SGC ({formatLabNumber(sgcDocuments.length, 0)}) <ArrowRight size={18} />
              </button>
            </div>

            {/* MÓDULO CALCULADORA Y REPORTES DE ENSAYO (PRÓXIMAMENTE) */}
            <div
              className="glass-card"
              style={{
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '1.5rem',
                borderTop: '4px solid #f59e0b',
                opacity: 0.8,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', padding: '0.85rem', borderRadius: '12px' }}>
                    <FileSpreadsheet size={30} />
                  </div>
                  <span className="badge badge-proximo" style={{ fontSize: '0.75rem' }}>
                    🔒 EN PREPARACIÓN
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>
                  Cálculo & Hojas de Ensayo
                </h3>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
                  Generación automatizada de planillas y curvas de ensayo (Granulometría, Proctor, Atterberg, Concreto y Asfalto).
                </p>
              </div>

              <button disabled className="btn btn-secondary" style={{ width: '100%', padding: '0.85rem', cursor: 'not-allowed', opacity: 0.6 }}>
                Módulo en Desarrollo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
