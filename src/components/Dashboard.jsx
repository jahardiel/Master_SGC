import { formatLabNumber, formatFixedNumber } from '../data/labNumbers';
import React from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, EQUIPMENT_STATUS, CALIBRATION_STATUS } from '../data/initialData';
import {
  Boxes,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wrench,
  Clock,
  ArrowRight,
  TrendingUp,
  PlusCircle,
  FileCheck,
  Calendar,
} from 'lucide-react';

export const Dashboard = () => {
  const {
    equipments,
    calibrations,
    maintenances,
    setActiveModule,
    setSelectedEquipmentForResume,
  } = useApp();

  // Métricas
  const totalEquipments = equipments.length;
  const operativos = equipments.filter((e) => e.status === EQUIPMENT_STATUS.OPERATIVO).length;
  const enCalibracion = equipments.filter((e) => e.status === EQUIPMENT_STATUS.EN_CALIBRACION).length;
  const enMantenimiento = equipments.filter((e) => e.status === EQUIPMENT_STATUS.EN_MANTENIMIENTO).length;
  const fueraDeServicio = equipments.filter((e) => e.status === EQUIPMENT_STATUS.FUERA_DE_SERVICIO).length;

  const expiredCalibrations = calibrations.filter((c) => c.status === CALIBRATION_STATUS.VENCIDO);
  const upcomingCalibrations = calibrations.filter((c) => c.status === CALIBRATION_STATUS.PROXIMO);
  const validCalibrations = calibrations.filter((c) => c.status === CALIBRATION_STATUS.VIGENTE);

  // Conteo por Categoría
  const countByCategory = (cat) => equipments.filter((e) => e.category === cat).length;

  const handleOpenResume = (equipmentId) => {
    const eq = equipments.find((e) => e.id === equipmentId);
    if (eq) {
      setSelectedEquipmentForResume(eq);
      setActiveModule('resume');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Banner de Bienvenida y Accesos Rápidos */}
      <div
        className="glass-card"
        style={{
          padding: '2rem',
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.15) 0%, rgba(13, 148, 136, 0.15) 100%)',
          borderColor: 'var(--border-color-highlight)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>
            Gestión Integral de Equipos de Laboratorio
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '700px' }}>
            Base de datos relacional única para control de inventario, calibración, mantenimiento preventivo/correctivo y hojas de vida con trazabilidad ISO/IEC 17025.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveModule('inventory')}
            className="btn btn-primary"
          >
            <PlusCircle size={18} /> Gestionar Inventario
          </button>
          <button
            onClick={() => setActiveModule('calibration')}
            className="btn btn-secondary"
          >
            <FileCheck size={18} /> Registrar Calibración
          </button>
          <button
            onClick={() => setActiveModule('labels')}
            className="btn btn-secondary"
          >
            <Calendar size={18} /> Imprimir Etiquetas QR
          </button>
        </div>
      </div>

      {/* Tarjetas de KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {/* Total Equipos */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Inventariado</span>
            <Boxes size={22} style={{ color: 'var(--accent)' }} />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{formatLabNumber(totalEquipments, 0)}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            Equipos, instrumentos y cristalería
          </div>
        </div>

        {/* Operativos */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Operativos</span>
            <CheckCircle2 size={22} style={{ color: 'var(--status-vigente)' }} />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--status-vigente)' }}>{formatLabNumber(operativos, 0)}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            {formatFixedNumber((operativos / (totalEquipments || 1)) * 100, 0)}% del parque metrológico
          </div>
        </div>

        {/* Próximos a Vencer */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Próximos a Vencer</span>
            <AlertTriangle size={22} style={{ color: 'var(--status-proximo)' }} />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--status-proximo)' }}>
            {formatLabNumber(upcomingCalibrations.length, 0)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            Vencimiento en los próximos 30 días
          </div>
        </div>

        {/* Vencidos */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Calibración Vencida</span>
            <XCircle size={22} style={{ color: 'var(--status-vencido)' }} />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--status-vencido)' }}>
            {formatLabNumber(expiredCalibrations.length, 0)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            Requieren recalibración inmediata
          </div>
        </div>

        {/* En Mantenimiento */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>En Mantenimiento</span>
            <Wrench size={22} style={{ color: 'var(--status-mantenimiento)' }} />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--status-mantenimiento)' }}>
            {enMantenimiento}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            Preventivos / Correctivos en taller
          </div>
        </div>
      </div>

      {/* Grid Principal: Alertas Críticas & Distribución por Categoría */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
        {/* Columna Alertas de Semáforo */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} style={{ color: 'var(--accent)' }} /> Semáforo de Vigencia (Atención Requerida)
            </h3>
            <button
              onClick={() => setActiveModule('calibration')}
              className="btn btn-secondary"
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
            >
              Ver Todo <ArrowRight size={14} />
            </button>
          </div>

          {expiredCalibrations.length === 0 && upcomingCalibrations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 size={40} style={{ color: 'var(--status-vigente)', marginBottom: '0.5rem' }} />
              <p>¡Excelente! Todos los equipos se encuentran con calibración vigente.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {/* Vencidos */}
              {expiredCalibrations.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--status-vencido-bg)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--status-vencido)' }}>
                      <XCircle size={16} /> {c.equipmentCode} — {c.equipmentName}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      Fecha Vencimiento: <strong style={{ color: 'var(--status-vencido)' }}>{c.nextDate}</strong> | Frecuencia: {c.frequencyMonths} meses
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenResume(c.equipmentId)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem' }}
                  >
                    Hoja de Vida
                  </button>
                </div>
              ))}

              {/* Próximos */}
              {upcomingCalibrations.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--status-proximo-bg)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--status-proximo)' }}>
                      <AlertTriangle size={16} /> {c.equipmentCode} — {c.equipmentName}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      Vence Próximamente: <strong style={{ color: 'var(--status-proximo)' }}>{c.nextDate}</strong>
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenResume(c.equipmentId)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem' }}
                  >
                    Hoja de Vida
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Columna Distribución por Categoría */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} style={{ color: 'var(--accent)' }} /> Distribución del Inventario por Categoría
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {Object.values(CATEGORIES).map((cat) => {
              const count = countByCategory(cat);
              const percent = Math.round((count / (totalEquipments || 1)) * 100);

              return (
                <div key={cat}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span>{cat}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {formatLabNumber(count, 0)} equipos ({percent}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: 'var(--bg-input)', borderRadius: '5px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${percent}%`,
                        height: '100%',
                        background: 'var(--accent-gradient)',
                        borderRadius: '5px',
                        transition: 'width 0.5s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: '1.8rem',
              padding: '1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
            }}
          >
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
              ℹ️ Garantía de Trazabilidad ISO 17025
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Cada actualización de calibración o mantenimiento actualiza automáticamente la hoja de vida digital y la semaforización. Todo registro cuenta con log de auditoría inalterable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
