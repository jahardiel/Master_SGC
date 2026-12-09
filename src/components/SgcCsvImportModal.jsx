import { formatLabNumber } from '../data/labNumbers';
import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Layers,
  ArrowRight,
  RefreshCw,
  Info,
  HelpCircle,
} from 'lucide-react';

/**
 * Normaliza nombres de encabezados para hacer la lectura de CSV totalmente tolerante a variaciones.
 */
function normalizeHeader(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Limpia prefijos redundantes del tipo de documento para dejar estrictamente el nombre oficial.
 */
export const cleanDocumentTitle = (title) => {
  if (!title) return '';
  return String(title)
    .replace(/^(registro(s)?\s+t[eé]cnico(s)?\s*:\s*)/i, '')
    .replace(/^(registro(s)?\s+administrativo(s)?\s*:\s*)/i, '')
    .replace(/^(documento(s)?\s+t[eé]cnico(s)?\s*:\s*)/i, '')
    .replace(/^(documento(s)?\s+de\s+gesti[oó]n\s*:\s*)/i, '')
    .replace(/^(manual(es)?\s+instructivo(s)?\s*:\s*)/i, '')
    .replace(/^(formato(s)?\s+de\s+trabajo\s*:\s*)/i, '')
    .replace(/^(hoja(s)?\s+de\s+c[aá]lculo(s)?\s*:\s*)/i, '')
    .replace(/^(manual\s+del\s+sistema\s+de\s+gesti[oó]n\s*:\s*)/i, '')
    .trim();
};

/**
 * Busca el valor de un campo entre varias posibles variantes de nombre de columna.
 */
function findFieldValue(row, candidates) {
  const rawKeys = Object.keys(row);
  const normKeys = rawKeys.map((k) => normalizeHeader(k));
  const normCandidates = candidates.map((c) => normalizeHeader(c));

  // 1. Coincidencia exacta
  for (const cand of normCandidates) {
    const idx = normKeys.indexOf(cand);
    if (idx !== -1) {
      const val = row[rawKeys[idx]];
      if (val !== undefined && val !== null) return String(val).trim();
    }
  }

  // 2. Coincidencia parcial por inclusión
  for (const cand of normCandidates) {
    for (let i = 0; i < normKeys.length; i++) {
      if (normKeys[i].includes(cand)) {
        const val = row[rawKeys[i]];
        if (val !== undefined && val !== null) return String(val).trim();
      }
    }
  }
  return '';
}

/**
 * Formatea fechas que puedan venir como números seriales de Excel o cadenas variadas.
 */
function normalizeDate(val) {
  if (!val) return '';
  if (typeof val === 'number') {
    const d = new Date(Math.round((val - 25569) * 86400 * 1000));
    return d.toISOString().split('T')[0];
  }
  const str = String(val).trim();
  // Si viene en formato DD/MM/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
    const parts = str.split('/');
    const d = parts[0].padStart(2, '0');
    const m = parts[1].padStart(2, '0');
    const y = parts[2];
    return `${y}-${m}-${d}`;
  }
  return str;
}

/**
 * Descarga una plantilla CSV oficial con el formato estándar de DG-LSMCH-019 (10 columnas).
 */
export const downloadSgcCsvTemplate = () => {
  const headers = [
    'Tipo de documento o registro 1',
    'Identificación del documento o registro',
    'Codificación (si aplica)',
    'Estatus de la documentación 2',
    'Fecha o año inicial de emisión',
    'Fecha de aprobación vigente',
    'No. de revisión vigente',
    'No. de versión vigente',
    'Próxima revisión 3',
    'Responsable de su emisión 4',
    'Descripción / Alcance',
  ];

  const sampleRows = [
    [
      'FA',
      'Programa Anual de Auditoría Interna de LSMCH Periodo XXXX',
      'DG-LSMCH-001',
      'V',
      '2022-05-22',
      '2022-05-22',
      '01',
      '---',
      '5 años o hasta su nueva actualización',
      'LSMCH',
      'Programa anual para la planificación y ejecución de auditorías internas del SGC conforme a ISO/IEC 17025.',
    ],
    [
      'FA',
      'Determinación del Contenido de Humedad en Suelos',
      'DT-LSMCH-001',
      'V',
      '2022-06-15',
      '2023-01-10',
      '02',
      '---',
      '5 años o hasta su nueva actualización',
      'LSMCH',
      'Procedimiento técnico para la determinación gravimétrica de humedad en muestras de suelos.',
    ],
    [
      'FA',
      'Hoja de Vida de Equipos e Instrumentos',
      'RT-LSMCH-001',
      'V',
      '2022-01-10',
      '2024-01-15',
      '02',
      '---',
      '5 años o hasta su nueva actualización',
      'LSMCH',
      'Registro técnico de especificaciones, calibraciones y mantenimientos de cada equipo.',
    ],
    [
      'FA',
      'Solicitud y Recepción de Muestras de Ensayo',
      'FT-LSMCH-001',
      'V',
      '2022-03-01',
      '2023-08-20',
      '01',
      '---',
      '5 años o hasta su nueva actualización',
      'LSMCH',
      'Formato para control de ingreso de muestras, condiciones y cadena de custodia.',
    ],
    [
      'FA',
      'Planilla de Cálculo de Límites de Consistencia (Atterberg)',
      'HC-LSMCH-004',
      'V',
      '2022-08-10',
      '2023-11-05',
      '01',
      '---',
      '5 años o hasta su nueva actualización',
      'LSMCH',
      'Hoja de cálculo validada para determinación de límite líquido, límite plástico e índice de plasticidad.',
    ],
  ];

  // Generar CSV delimitado con punto y coma (;) y prefijo BOM UTF-8 (\uFEFF) para máxima compatibilidad con Excel
  const csvContent =
    '\uFEFF' +
    [
      headers.join(';'),
      ...sampleRows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')),
    ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Plantilla_Oficial_Lista_Maestra_LSMCH_DG-019.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const SgcCsvImportModal = ({ isOpen, onClose, onImport, activeTypes = {} }) => {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState(null);
  const [parsedDocuments, setParsedDocuments] = useState([]);
  const [importMode, setImportMode] = useState('append'); // 'append' o 'replace'
  const [categoryBreakdown, setCategoryBreakdown] = useState({});
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // Procesar archivo seleccionado (CSV o Excel)
  const processFile = (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setFileName(selectedFile.name);
    setIsParsing(true);
    setParseError(null);
    setParsedDocuments([]);

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        let wb;
        if (typeof data === 'string') {
          wb = XLSX.read(data, { type: 'string' });
        } else {
          wb = XLSX.read(new Uint8Array(data), { type: 'array' });
        }

        const firstSheetName = wb.SheetNames[0];
        if (!firstSheetName) {
          throw new Error('El archivo no contiene ninguna hoja válida.');
        }

        const sheet = wb.Sheets[firstSheetName];
        const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });

        if (!rawRows || rawRows.length === 0) {
          throw new Error('El archivo no contiene filas de datos para importar.');
        }

        // Mapear cada fila al modelo oficial de documentos SGC
        const breakdown = {};
        const mappedDocs = [];

        rawRows.forEach((row, idx) => {
          // Extraer campos según nombres de la norma DG-LSMCH-019
          const codeRaw = findFieldValue(row, [
            'codificacionsiaplica',
            'codificacion',
            'codigo',
            'code',
            'cod',
          ]);

          const titleRaw = findFieldValue(row, [
            'identificaciondeldocumentooregistro',
            'identificaciondeldocumento',
            'identificacion',
            'titulo',
            'titulodeldocumento',
            'nombre',
            'documento',
          ]);

          // Si la fila está vacía, ignorarla
          if (!codeRaw && !titleRaw) return;

          const tipoDocReg =
            findFieldValue(row, [
              'tipodedocumentooregistro1',
              'tipodedocumentooregistro',
              'tipodedocumento',
              'tipodocreg',
              'fa',
            ]) || 'FA';

          const statusRaw = findFieldValue(row, [
            'estatusdeladocumentacion2',
            'estatusdeladocumentacion',
            'estatus',
            'estado',
            'status',
          ]);

          // Normalizar estatus a 'V', 'PA', 'A'
          let status = 'V';
          const sUpper = statusRaw.toUpperCase();
          if (sUpper === 'PA' || sUpper.includes('PENDIENTE')) status = 'PA';
          else if (sUpper === 'A' || sUpper.includes('ANULAD') || sUpper.includes('OBSOLET')) status = 'A';

          const fechaEmisionInicial = normalizeDate(
            findFieldValue(row, [
              'fechaoanoinicialdeemision',
              'fechainicialdeemision',
              'fechaemisioninicial',
              'fechainicial',
              'fechaemision',
              'anoinicial',
            ])
          );

          const fechaAprobacion = normalizeDate(
            findFieldValue(row, [
              'fechadeaprobacionvigente',
              'fechadeaprobacion',
              'fechaaprobacionvigente',
              'fechaaprobacion',
              'aprobacion',
            ])
          );

          const revision =
            findFieldValue(row, [
              'noderevisionvigente',
              'noderevision',
              'revisionvigente',
              'norevision',
              'revision',
              'rev',
            ]) || '01';

          const version =
            findFieldValue(row, [
              'nodeversionvigente',
              'nodeversion',
              'versionvigente',
              'noversion',
              'version',
              'ver',
            ]) || '---';

          const proximaRevision =
            findFieldValue(row, [
              'proximarevision3',
              'proximarevision',
              'proximaactualizacion',
              'frecuencia',
            ]) || '5 años o hasta su nueva actualización';

          const responsable =
            findFieldValue(row, [
              'responsabledesuemision4',
              'responsabledesuemision',
              'responsableemision',
              'responsable',
              'emisor',
            ]) || 'LSMCH';

          const description = findFieldValue(row, ['descripcion', 'alcance', 'notas', 'resumen']);

          const formatCol = findFieldValue(row, ['formato', 'extension', 'format']).toUpperCase();

          // Deducir el tipo / categoría de documento a partir del código o del campo explícito
          let type = 'DG';
          let codeClean = codeRaw || `DOC-${idx + 1}`;

          // Si el código contiene guion (ej. DG-LSMCH-001 o DG-001)
          const prefix = codeClean.split('-')[0].trim().toUpperCase();
          if (activeTypes[prefix]) {
            type = prefix;
          } else {
            // Buscar si alguna de las claves está contenida
            for (const key of Object.keys(activeTypes)) {
              if (codeClean.toUpperCase().startsWith(key)) {
                type = key;
                break;
              }
            }
          }

          const typeMeta = activeTypes[type] || {
            label: type,
            color: '#0284c7',
          };

          // Determinar formato predeterminado
          let format = formatCol || 'DOCX';
          if (!formatCol) {
            if (type === 'HC') format = 'XLSX';
            else if (type === 'MSG') format = 'PDF';
            else format = 'DOCX';
          }

          // Generar objeto de documento estandarizado
          const newDoc = {
            id: `DOC-${type}-${codeClean.replace(/[^A-Za-z0-9]/g, '')}-${idx + 1}`,
            tipoDocReg: tipoDocReg || 'FA',
            code: codeClean,
            title: cleanDocumentTitle(titleRaw) || `Documento ${codeClean}`,
            type: type,
            typeName: typeMeta.label || type,
            status: status,
            fechaEmisionInicial: fechaEmisionInicial || new Date().toISOString().split('T')[0],
            fechaAprobacion: fechaAprobacion || new Date().toISOString().split('T')[0],
            revision: revision,
            version: version,
            proximaRevision: proximaRevision,
            responsable: responsable,
            format: format,
            fileName: '',
            fileSize: '',
            fileData: '',
            fileType: '',
            description:
              description ||
              `Documento oficial cargado a la Lista Maestra de Documentos Internos del LSMCH (ISO/IEC 17025 Cláusula 8.3).`,
            revisionsHistory: [
              {
                revision: revision,
                date: fechaAprobacion || new Date().toISOString().split('T')[0],
                reason: 'Carga masiva oficial desde archivo CSV/Excel en Lista Maestra DG-LSMCH-019.',
                approvedBy: responsable,
              },
            ],
            createdAt: new Date().toISOString(),
          };

          mappedDocs.push(newDoc);
          breakdown[type] = (breakdown[type] || 0) + 1;
        });

        if (mappedDocs.length === 0) {
          throw new Error('No se encontraron registros con código o título reconocible en el archivo.');
        }

        setParsedDocuments(mappedDocs);
        setCategoryBreakdown(breakdown);
      } catch (err) {
        console.error('Error al analizar archivo CSV/Excel:', err);
        setParseError(err.message || 'Error al procesar el archivo.');
      } finally {
        setIsParsing(false);
      }
    };

    reader.onerror = () => {
      setIsParsing(false);
      setParseError('Error de lectura física del archivo.');
    };

    // Leer como ArrayBuffer para compatibilidad tanto con .csv como con .xlsx
    reader.readAsArrayBuffer(selectedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) processFile(droppedFile);
  };

  const handleConfirmImport = () => {
    if (parsedDocuments.length === 0) return;
    if (onImport) {
      onImport(parsedDocuments, importMode);
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 10, 20, 0.88)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div
        className="glass-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '95vw',
          maxWidth: '980px',
          maxHeight: '92vh',
          background: '#0d1527',
          color: '#ffffff',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(56, 189, 248, 0.25)',
        }}
      >
        {/* CABECERA DEL MODAL */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
            background: 'linear-gradient(90deg, #091124 0%, #0f1c3d 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                background: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                padding: '0.65rem',
                borderRadius: '12px',
                display: 'flex',
              }}
            >
              <FileSpreadsheet size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 900, margin: 0, color: '#f8fafc' }}>
                Importar Lista Maestra de Documentos (CSV / Excel)
              </h2>
              <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                Carga masiva oficial para el Sistema de Gestión de la Calidad (ISO/IEC 17025:2017 &bull; DG-LSMCH-019)
              </p>
            </div>
          </div>

          <button onClick={onClose} className="btn-icon" style={{ color: '#cbd5e1' }}>
            <X size={20} />
          </button>
        </div>

        {/* CUERPO DEL MODAL (SCROLLABLE) */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* PASO 1: ZONA DE CARGA Y DESCARGA DE PLANTILLA */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'stretch' }}>
            {/* DROPZONE DE CARGA */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                flex: '1 1 500px',
                border: isDragging ? '2px dashed #38bdf8' : '2px dashed rgba(56, 189, 248, 0.35)',
                background: isDragging ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.6)',
                borderRadius: '12px',
                padding: '1.75rem 1.25rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.65rem',
              }}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processFile(f);
                }}
                accept=".csv,.xlsx,.xls,.txt"
                style={{ display: 'none' }}
              />

              <div
                style={{
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  padding: '0.75rem',
                  borderRadius: '50%',
                  display: 'flex',
                }}
              >
                <Upload size={28} />
              </div>

              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f1f5f9' }}>
                  {fileName ? (
                    <span style={{ color: '#38bdf8' }}>📄 Archivo: {fileName}</span>
                  ) : (
                    'Haz clic o arrastra tu archivo CSV o Excel aquí'
                  )}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                  Soporta archivos <strong>.csv</strong>, <strong>.xlsx</strong> o <strong>.xls</strong> delimitados por comas o punto y coma
                </div>
              </div>

              {fileName && (
                <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>
                  ✓ Archivo seleccionado (Haz clic para cambiarlo)
                </div>
              )}
            </div>

            {/* TARJETA DE AYUDA Y DESCARGA DE PLANTILLA */}
            <div
              style={{
                flex: '1 1 320px',
                background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7), rgba(15, 23, 42, 0.7))',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.75rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontWeight: 800, fontSize: '0.85rem' }}>
                  <Info size={16} /> Estándar DG-LSMCH-019
                </div>
                <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.5, margin: '0.4rem 0 0.75rem 0' }}>
                  Para una importación perfecta, descarga la plantilla con los 10 encabezados reglamentarios de la Lista Maestra de Chiriquí (DG, DT, MI, RT, RA, FT, HC, MSG).
                </p>
              </div>

              <button
                onClick={downloadSgcCsvTemplate}
                className="btn btn-secondary"
                style={{
                  fontSize: '0.82rem',
                  padding: '0.55rem 0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  background: 'rgba(56, 189, 248, 0.1)',
                  borderColor: 'rgba(56, 189, 248, 0.3)',
                  color: '#38bdf8',
                  fontWeight: 700,
                  width: '100%',
                }}
              >
                <Download size={15} /> Descargar Plantilla CSV Oficial
              </button>
            </div>
          </div>

          {/* MENSAJES DE ESTADO / ERROR */}
          {isParsing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: 'rgba(2, 132, 199, 0.1)', borderRadius: '8px', color: '#38bdf8', fontSize: '0.88rem' }}>
              <RefreshCw size={20} className="animate-spin" /> Analizando estructura, columnas y registros del archivo...
            </div>
          )}

          {parseError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: '#fca5a5', fontSize: '0.85rem' }}>
              <AlertTriangle size={20} color="#ef4444" />
              <div>
                <strong>Error al procesar el archivo:</strong> {parseError}
              </div>
            </div>
          )}

          {/* PASO 2: RESUMEN Y CONFIGURACIÓN DE IMPORTACIÓN (SI YA HAY REGISTROS) */}
          {parsedDocuments.length > 0 && !isParsing && (
            <>
              {/* TARJETAS DE ESTADÍSTICAS */}
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <CheckCircle2 size={22} color="#10b981" />
                    <div>
                      <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#f8fafc' }}>
                        {formatLabNumber(parsedDocuments.length, 0)} Documentos Detectados
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#94a3b8', marginLeft: '0.5rem' }}>
                        (Listos para incorporar al SGC)
                      </span>
                    </div>
                  </div>

                  {/* DESGLOSE POR CATEGORÍA */}
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {Object.entries(categoryBreakdown).map(([catKey, count]) => {
                      const meta = activeTypes[catKey] || { label: catKey, color: '#0284c7' };
                      return (
                        <span
                          key={catKey}
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            padding: '0.2rem 0.55rem',
                            borderRadius: '6px',
                            background: `${meta.color || '#0284c7'}25`,
                            color: meta.color || '#38bdf8',
                            border: `1px solid ${meta.color || '#0284c7'}50`,
                          }}
                        >
                          {catKey}: {formatLabNumber(count, 0)}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* SELECTOR DE MODO DE IMPORTACIÓN */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '0.75rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    paddingTop: '1rem',
                  }}
                >
                  <label
                    onClick={() => setImportMode('append')}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      border: importMode === 'append' ? '2px solid #0284c7' : '1px solid rgba(255, 255, 255, 0.1)',
                      background: importMode === 'append' ? 'rgba(2, 132, 199, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      value="append"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      style={{ marginTop: '0.25rem' }}
                    />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.85rem', color: '#f8fafc' }}>
                        Fusionar y Actualizar (Recomendado)
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8', lineHeight: 1.4 }}>
                        Conserva los documentos actuales. Si un código ya existe, actualiza sus datos; los nuevos se agregan.
                      </div>
                    </div>
                  </label>

                  <label
                    onClick={() => setImportMode('replace')}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      border: importMode === 'replace' ? '2px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                      background: importMode === 'replace' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      value="replace"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      style={{ marginTop: '0.25rem' }}
                    />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.85rem', color: '#fca5a5' }}>
                        Reemplazar Lista Completa
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8', lineHeight: 1.4 }}>
                        Limpia los documentos previos y establece únicamente los registros cargados en este archivo.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* PASO 3: TABLA DE PREVISUALIZACIÓN DE REGISTROS */}
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#38bdf8', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Vista Previa de Filas a Importar (Primeros registros):</span>
                  <span style={{ color: '#94a3b8' }}>Mostrando {Math.min(parsedDocuments.length, 8)} de {formatLabNumber(parsedDocuments.length, 0)}</span>
                </div>

                <div
                  style={{
                    overflowX: 'auto',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    maxHeight: '260px',
                    background: '#091124',
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', textAlign: 'left' }}>
                    <thead style={{ background: '#0e1c38', position: 'sticky', top: 0, zIndex: 2 }}>
                      <tr style={{ borderBottom: '1px solid rgba(56, 189, 248, 0.2)' }}>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Tipo</th>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Código</th>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Identificación / Título</th>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Est.</th>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Rev.</th>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Aprobación</th>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Próxima</th>
                        <th style={{ padding: '0.5rem 0.6rem', color: '#38bdf8' }}>Resp.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedDocuments.slice(0, 8).map((doc, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                          <td style={{ padding: '0.45rem 0.6rem' }}>
                            <span style={{ fontWeight: 800, color: '#38bdf8' }}>{doc.type}</span>
                          </td>
                          <td style={{ padding: '0.45rem 0.6rem', fontFamily: 'monospace', fontWeight: 700, color: '#f1f5f9' }}>
                            {doc.code}
                          </td>
                          <td style={{ padding: '0.45rem 0.6rem', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {doc.title}
                          </td>
                          <td style={{ padding: '0.45rem 0.6rem' }}>
                            <span style={{ color: doc.status === 'V' ? '#34d399' : '#fbbf24', fontWeight: 800 }}>
                              {doc.status}
                            </span>
                          </td>
                          <td style={{ padding: '0.45rem 0.6rem' }}>{doc.revision}</td>
                          <td style={{ padding: '0.45rem 0.6rem', whiteSpace: 'nowrap' }}>{doc.fechaAprobacion}</td>
                          <td style={{ padding: '0.45rem 0.6rem', whiteSpace: 'nowrap' }}>{doc.proximaRevision}</td>
                          <td style={{ padding: '0.45rem 0.6rem' }}>{doc.responsable}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        {/* PIE DE PÁGINA CON BOTONES DE ACCIÓN */}
        <div
          style={{
            padding: '1rem 1.75rem',
            borderTop: '1px solid rgba(56, 189, 248, 0.2)',
            background: '#091124',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            Norma ISO/IEC 17025:2017 &bull; Control Documental de Laboratorio (LSMCH)
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={onClose} className="btn btn-secondary" style={{ padding: '0.6rem 1.25rem' }}>
              Cancelar
            </button>

            <button
              onClick={handleConfirmImport}
              disabled={parsedDocuments.length === 0 || isParsing}
              className="btn btn-primary"
              style={{
                padding: '0.6rem 1.4rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background:
                  importMode === 'replace'
                    ? 'linear-gradient(135deg, #dc2626, #b91c1c)'
                    : 'linear-gradient(135deg, #0284c7, #0369a1)',
                opacity: parsedDocuments.length === 0 || isParsing ? 0.5 : 1,
                cursor: parsedDocuments.length === 0 || isParsing ? 'not-allowed' : 'pointer',
              }}
            >
              <CheckCircle2 size={16} /> Confirmar e Importar {formatLabNumber(parsedDocuments.length, 0)} Documentos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
