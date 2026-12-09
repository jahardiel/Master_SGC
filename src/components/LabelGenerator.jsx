import { formatLabNumber } from '../data/labNumbers';
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import QRCode from 'qrcode';
import {
  QrCode,
  Printer,
  Filter,
  Camera,
  GraduationCap,
} from 'lucide-react';

// ETIQUETA OFICIAL RT-LSMCH-005 (Formato Exacto Imagen 4)
const SingleLabelLSMCH = ({ equipment }) => {
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    if (equipment) {
      const targetUrl = `${window.location.origin}/#resume-${equipment.id}`;
      QRCode.toDataURL(targetUrl, { width: 140, margin: 1 })
        .then((url) => setQrUrl(url))
        .catch((err) => console.error('Error QR:', err));
    }
  }, [equipment]);

  return (
    <div
      style={{
        width: '320px',
        background: '#ffffff',
        color: '#000000',
        border: '2px solid #000000',
        borderRadius: '4px',
        fontFamily: 'Arial, Helvetica, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
        pageBreakInside: 'avoid',
        overflow: 'hidden',
      }}
    >
      {/* Banner Amarillo Superior (RT-LSMCH-005) */}
      <div
        style={{
          background: '#ffff00',
          color: '#000000',
          textAlign: 'center',
          fontWeight: '900',
          fontSize: '1rem',
          padding: '0.4rem',
          borderBottom: '2px solid #000000',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
        }}
      >
        INFORMACIÓN DEL EQUIPO
      </div>

      {/* Fila EQUIPO: */}
      <div
        style={{
          borderBottom: '1.5px solid #000000',
          padding: '0.4rem 0.6rem',
          fontSize: '0.82rem',
          lineHeight: '1.2',
        }}
      >
        <span style={{ fontWeight: 'bold' }}>EQUIPO: </span>
        <span>{equipment.name}</span>
      </div>

      {/* Fila ID. LAB.: */}
      <div
        style={{
          borderBottom: '1.5px solid #000000',
          padding: '0.4rem 0.6rem',
          fontSize: '0.82rem',
        }}
      >
        <span style={{ fontWeight: 'bold' }}>ID. LAB.: </span>
        <span style={{ fontWeight: '900', color: '#0284c7' }}>{equipment.code}</span>
      </div>

      {/* Fila No. DE ACTIVO: */}
      <div
        style={{
          borderBottom: '1.5px solid #000000',
          padding: '0.4rem 0.6rem',
          fontSize: '0.82rem',
        }}
      >
        <span style={{ fontWeight: 'bold' }}>No. DE ACTIVO: </span>
        <span>{equipment.noActivoUtp || 'No Aplica'}</span>
      </div>

      {/* Pie de Etiqueta (UTP CR. CHIRIQUÍ RT-LSMCH-005 + QR) */}
      <div
        style={{
          padding: '0.5rem 0.6rem',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          background: '#f8fafc',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <img src="/utp-logo.png" alt="UTP Logo" style={{ height: '44px', width: 'auto', objectFit: 'contain' }} />
          <div style={{ textAlign: 'center' }}>
            <img src="/lsmch-logo.png" alt="LSMCH Logo" style={{ height: '34px', width: 'auto', objectFit: 'contain', display: 'block', margin: '0 auto' }} />
            <div style={{ fontSize: '0.46rem', fontWeight: 'bold', lineHeight: '1.05', textTransform: 'uppercase' }}>LABORATORIO DE SUELOS Y MATERIALES</div>
          </div>
        </div>

        {/* QR Code */}
        {qrUrl && <img src={qrUrl} alt="QR Trazabilidad" style={{ width: '55px', height: '55px' }} />}

        <div style={{ textAlign: 'right', fontSize: '0.65rem', fontWeight: 'bold', lineHeight: '1.2' }}>
          <div>UTP</div>
          <div>CR. CHIRIQUÍ</div>
          <div style={{ color: '#0284c7' }}>RT-LSMCH-005</div>
        </div>
      </div>
    </div>
  );
};

export const LabelGenerator = ({ isScannerOpen, onCloseScanner }) => {
  const { equipments, setActiveModule, setSelectedEquipmentForResume } = useApp();

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [scannedCode, setScannedCode] = useState('');

  const filteredEquipments = equipments.filter((eq) => {
    const matchesCat = categoryFilter === 'ALL' || eq.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || eq.status === statusFilter;
    return matchesCat && matchesStatus;
  });

  const handleSimulateScan = (codeToScan) => {
    const targetCode = codeToScan || scannedCode;
    const found = equipments.find(
      (e) => e.code.toLowerCase() === targetCode.trim().toLowerCase() || e.id === targetCode
    );

    if (found) {
      setSelectedEquipmentForResume(found);
      setActiveModule('resume');
      if (onCloseScanner) onCloseScanner();
    } else {
      alert(`Código QR / Equipo "${targetCode}" no encontrado.`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <QrCode style={{ color: 'var(--accent)' }} /> Generación de Etiquetas Oficiales RT-LSMCH-005
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Etiquetas normadas con banner amarillo, No. Activo UTP, ID. Lab y Código QR de trazabilidad.
          </p>
        </div>

        <button onClick={() => window.print()} className="btn btn-primary">
          <Printer size={18} /> Imprimir Lote Formato RT-LSMCH-005 ({formatLabNumber(filteredEquipments.length, 0)})
        </button>
      </div>

      {/* Filtros */}
      <div className="glass-card no-print" style={{ padding: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} style={{ color: 'var(--text-muted)' }} />
          <select
            className="form-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ width: '220px' }}
          >
            <option value="ALL">Todas las Categorías</option>
            <option value="Cristalería">Cristalería (DT-011)</option>
            <option value="Equipos de Campo y/o Auxiliares">Campo y Auxiliares (DT-010)</option>
            <option value="Equipos de Medición">Equipos de Medición</option>
            <option value="Herramientas">Herramientas</option>
          </select>
        </div>

        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: '180px' }}
        >
          <option value="ALL">Todos los Estados</option>
          <option value="Operativo">Operativos</option>
          <option value="En Calibración">En Calibración</option>
        </select>
      </div>

      {/* Grid de Impresión Etiquetas RT-LSMCH-005 */}
      <div
        className="print-page"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.25rem',
          justifyItems: 'center',
        }}
      >
        {filteredEquipments.map((eq) => (
          <SingleLabelLSMCH key={eq.id} equipment={eq} />
        ))}
      </div>

      {/* Modal Simulador Escáner QR */}
      {isScannerOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Camera style={{ color: 'var(--accent)' }} /> Escáner de Código QR RT-LSMCH-005
            </h3>

            <div
              style={{
                width: '100%',
                height: '180px',
                background: 'var(--bg-input)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px dashed var(--accent)',
                marginBottom: '1rem',
              }}
            >
              <QrCode size={60} style={{ color: 'var(--accent)', opacity: 0.6 }} />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Apunte al código QR de la etiqueta UTP RT-LSMCH-005
              </p>
            </div>

            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label">O Seleccione Código para Simular Escaneo:</label>
              <select
                className="form-select"
                value={scannedCode}
                onChange={(e) => setScannedCode(e.target.value)}
              >
                <option value="">-- Seleccionar Código LSMCH --</option>
                {equipments.map((eq) => (
                  <option key={eq.id} value={eq.code}>
                    {eq.code} ({eq.noActivoUtp}) — {eq.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1.2rem' }}>
              <button onClick={onCloseScanner} className="btn btn-secondary">
                Cancelar
              </button>
              <button onClick={() => handleSimulateScan()} className="btn btn-primary">
                Ir a Hoja de Vida
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
