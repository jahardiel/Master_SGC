import React, { useState, useEffect, useRef } from 'react';
import { renderAsync } from 'docx-preview';
import * as XLSX from 'xlsx';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  FileText,
  FileSpreadsheet,
  Upload,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Building2,
  Calendar,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

/**
 * Convierte una cadena Base64 (Data URL o Base64 puro) a un ArrayBuffer estándar.
 */
function base64ToArrayBuffer(base64) {
  if (!base64) return new ArrayBuffer(0);
  const cleanBase64 = base64.includes(',') ? base64.split(',')[1] : base64;
  const binaryString = window.atob(cleanBase64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Componente Visor Multiformato de Documentos del SGC (LSMCH • ISO/IEC 17025)
 * Soporta renderizado interactivo en pantalla de:
 * 1. Microsoft Word (.docx) con paginación, estilos, tablas e imágenes.
 * 2. Microsoft Excel (.xlsx, .xls) con selector de hojas y tabla interactiva.
 * 3. PDF interactivo embebido con controles nativos.
 * 4. Ficha Técnica Oficial de Control Documental con zona de carga directa para documentos sin archivo digital.
 */
export const SgcDocumentViewer = ({ doc, onClose, onUpdateDoc }) => {
  const [currentDoc, setCurrentDoc] = useState(doc);
  const [loading, setLoading] = useState(true);
  const [renderError, setRenderError] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Estados para Excel
  const [workbook, setWorkbook] = useState(null);
  const [sheetNames, setSheetNames] = useState([]);
  const [activeSheet, setActiveSheet] = useState('');
  const [excelTableHtml, setExcelTableHtml] = useState('');

  // Estados para subida directa desde el visor
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const docxContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Determinar formato efectivo
  const getEffectiveFormat = (item) => {
    if (!item) return 'DOCX';
    const fmt = (item.format || '').toUpperCase();
    const name = (item.fileName || '').toLowerCase();
    if (fmt === 'PDF' || name.endsWith('.pdf')) return 'PDF';
    if (fmt === 'XLSX' || name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.csv')) return 'XLSX';
    return 'DOCX';
  };

  const effectiveFormat = getEffectiveFormat(currentDoc);

  // Actualizar si la prop doc cambia externamente
  useEffect(() => {
    setCurrentDoc(doc);
  }, [doc]);

  // Renderizar contenido según formato
  useEffect(() => {
    let isCancelled = false;

    const renderContent = async () => {
      setLoading(true);
      setRenderError(null);

      // Si no hay archivo cargado en base64
      if (!currentDoc.fileData) {
        setLoading(false);
        return;
      }

      try {
        if (effectiveFormat === 'DOCX') {
          // Renderizar Word (.docx)
          const arrayBuffer = base64ToArrayBuffer(currentDoc.fileData);
          if (docxContainerRef.current) {
            docxContainerRef.current.innerHTML = '';
            await renderAsync(arrayBuffer, docxContainerRef.current, null, {
              className: 'docx-page',
              inWrapper: true,
              breakPages: true,
              renderHeaders: true,
              renderFooters: true,
              ignoreWidth: false,
              ignoreHeight: false,
              useBase64URL: true,
            });
          }
        } else if (effectiveFormat === 'XLSX') {
          // Renderizar Excel (.xlsx)
          const arrayBuffer = base64ToArrayBuffer(currentDoc.fileData);
          const wb = XLSX.read(arrayBuffer, { type: 'array' });
          if (!isCancelled) {
            setWorkbook(wb);
            const sheets = wb.SheetNames || [];
            setSheetNames(sheets);
            if (sheets.length > 0) {
              const defaultSheet = sheets[0];
              setActiveSheet(defaultSheet);
              loadExcelSheetHtml(wb, defaultSheet);
            }
          }
        } else if (effectiveFormat === 'PDF') {
          // PDF se procesa vía iframe
        }
      } catch (err) {
        console.error('Error al procesar archivo en visor:', err);
        if (!isCancelled) {
          setRenderError(`No se pudo decodificar el archivo para visualización directa: ${err.message || 'Formato no soportado'}. Puedes descargarlo con el botón superior para abrirlo en tu aplicación local.`);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    renderContent();

    return () => {
      isCancelled = true;
    };
  }, [currentDoc.fileData, effectiveFormat]);

  // Cargar tabla HTML de una hoja de cálculo específica
  const loadExcelSheetHtml = (wb, sheetName) => {
    if (!wb || !sheetName || !wb.Sheets[sheetName]) return;
    try {
      const sheet = wb.Sheets[sheetName];
      const html = XLSX.utils.sheet_to_html(sheet, {
        id: 'sgc-excel-table',
        editable: false,
      });
      // Extraer solo la tabla
      const tableMatch = html.match(/<table[\s\S]*<\/table>/i);
      setExcelTableHtml(tableMatch ? tableMatch[0] : html);
    } catch (e) {
      console.error('Error al generar vista de hoja Excel:', e);
      setExcelTableHtml('<div style="padding: 2rem; color: #ef4444;">Error al generar tabla de la hoja</div>');
    }
  };

  const handleSelectSheet = (sheetName) => {
    setActiveSheet(sheetName);
    if (workbook) {
      loadExcelSheetHtml(workbook, sheetName);
    }
  };

  // Controles de zoom
  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 15, 200));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 15, 50));
  const handleZoomReset = () => setZoom(100);

  // Manejo de carga de archivo directa desde el visor
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processUploadedFile(file);
  };

  const processUploadedFile = (file) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      alert('El archivo supera el límite de 25 MB permitido.');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();

    reader.onload = (uploadEvent) => {
      const base64Data = uploadEvent.target?.result;
      const extension = file.name.split('.').pop()?.toUpperCase() || 'DOCX';
      let formatDetected = 'DOCX';
      if (['XLSX', 'XLS', 'CSV'].includes(extension)) formatDetected = 'XLSX';
      else if (['PDF'].includes(extension)) formatDetected = 'PDF';

      const updated = {
        ...currentDoc,
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(1) + ' KB',
        fileData: base64Data,
        fileType: file.type || 'application/octet-stream',
        format: formatDetected,
      };

      setCurrentDoc(updated);
      setIsUploading(false);
      setUploadSuccessMsg('¡Archivo digital cargado y vinculado exitosamente!');
      setTimeout(() => setUploadSuccessMsg(''), 4000);

      if (onUpdateDoc) {
        onUpdateDoc(updated);
      }
    };

    reader.onerror = () => {
      setIsUploading(false);
      alert('Ocurrió un error al leer el archivo seleccionado.');
    };

    reader.readAsDataURL(file);
  };

  // Manejo de drag and drop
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
    const file = e.dataTransfer.files?.[0];
    if (file) processUploadedFile(file);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 10, 20, 0.92)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isFullScreen ? '0' : '1rem',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        className="glass-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: isFullScreen ? '100vw' : '96vw',
          maxWidth: isFullScreen ? '100vw' : '1350px',
          height: isFullScreen ? '100vh' : '92vh',
          background: '#0b1329',
          color: '#ffffff',
          borderRadius: isFullScreen ? '0' : '16px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(56, 189, 248, 0.25)',
        }}
      >
        {/* BARRA SUPERIOR DE HERRAMIENTAS Y CONTROL */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.75rem 1.25rem',
            background: 'linear-gradient(90deg, #091124 0%, #0f1c3d 100%)',
            borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
            flexWrap: 'wrap',
            gap: '0.75rem',
            zIndex: 10,
          }}
        >
          {/* IDENTIFICACIÓN DEL DOCUMENTO */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '260px', flex: 1 }}>
            <div
              style={{
                background:
                  effectiveFormat === 'DOCX'
                    ? 'rgba(37, 99, 235, 0.25)'
                    : effectiveFormat === 'XLSX'
                    ? 'rgba(16, 185, 129, 0.25)'
                    : 'rgba(239, 68, 68, 0.25)',
                color:
                  effectiveFormat === 'DOCX'
                    ? '#60a5fa'
                    : effectiveFormat === 'XLSX'
                    ? '#34d399'
                    : '#f87171',
                padding: '0.5rem',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {effectiveFormat === 'DOCX' ? (
                <FileText size={22} />
              ) : effectiveFormat === 'XLSX' ? (
                <FileSpreadsheet size={22} />
              ) : (
                <ShieldCheck size={22} />
              )}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 900,
                    letterSpacing: '0.04em',
                    color: '#38bdf8',
                    fontFamily: 'monospace',
                  }}
                >
                  {currentDoc.code}
                </span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '4px',
                    background: 'rgba(56, 189, 248, 0.15)',
                    color: '#bae6fd',
                    fontWeight: 700,
                  }}
                >
                  {effectiveFormat}
                </span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '4px',
                    background:
                      currentDoc.status === 'V'
                        ? 'rgba(16, 185, 129, 0.15)'
                        : currentDoc.status === 'PA'
                        ? 'rgba(245, 158, 11, 0.15)'
                        : 'rgba(239, 68, 68, 0.15)',
                    color:
                      currentDoc.status === 'V'
                        ? '#34d399'
                        : currentDoc.status === 'PA'
                        ? '#fbbf24'
                        : '#f87171',
                    fontWeight: 700,
                  }}
                >
                  {currentDoc.status === 'V' ? 'VIGENTE' : currentDoc.status === 'PA' ? 'PENDIENTE' : 'ANULADO'} &bull; Rev {currentDoc.revision}
                </span>
              </div>
              <div
                style={{
                  fontSize: '0.92rem',
                  fontWeight: 700,
                  color: '#f8fafc',
                  maxWidth: '550px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={currentDoc.title}
              >
                {currentDoc.title}
              </div>
            </div>
          </div>

          {/* HERRAMIENTAS DE ZOOM Y VISUALIZACIÓN */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {effectiveFormat !== 'PDF' && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '8px',
                  padding: '0.15rem',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                <button
                  onClick={handleZoomOut}
                  title="Alejar (Zoom -)"
                  className="btn-icon"
                  style={{ color: '#cbd5e1', padding: '0.35rem' }}
                >
                  <ZoomOut size={16} />
                </button>
                <button
                  onClick={handleZoomReset}
                  title="Restablecer Zoom (100%)"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#f1f5f9',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.4rem',
                    cursor: 'pointer',
                    minWidth: '45px',
                  }}
                >
                  {zoom}%
                </button>
                <button
                  onClick={handleZoomIn}
                  title="Acercar (Zoom +)"
                  className="btn-icon"
                  style={{ color: '#cbd5e1', padding: '0.35rem' }}
                >
                  <ZoomIn size={16} />
                </button>
              </div>
            )}

            {/* BOTÓN SUBIR / CAMBIAR ARCHIVO */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".docx,.xlsx,.xls,.pdf"
              style={{ display: 'none' }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Cargar o reemplazar el archivo digital (.docx, .xlsx, .pdf)"
              className="btn btn-secondary"
              style={{
                fontSize: '0.78rem',
                padding: '0.4rem 0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                background: 'rgba(56, 189, 248, 0.12)',
                borderColor: 'rgba(56, 189, 248, 0.3)',
                color: '#38bdf8',
              }}
            >
              <Upload size={14} /> {currentDoc.fileData ? 'Reemplazar Archivo' : 'Adjuntar Archivo'}
            </button>

            {/* BOTÓN DESCARGA DIRECTA */}
            {currentDoc.fileData && (
              <a
                href={currentDoc.fileData}
                download={currentDoc.fileName || `${currentDoc.code}.${effectiveFormat.toLowerCase()}`}
                className="btn btn-primary"
                style={{
                  fontSize: '0.78rem',
                  padding: '0.4rem 0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                }}
              >
                <Download size={14} /> Descargar Archivo Oficial
              </a>
            )}

            {/* BOTÓN PANTALLA COMPLETA */}
            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              title={isFullScreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
              className="btn-icon"
              style={{ color: '#cbd5e1', padding: '0.4rem' }}
            >
              {isFullScreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>

            {/* BOTÓN CERRAR */}
            <button
              onClick={onClose}
              title="Cerrar visor (Esc)"
              className="btn-icon"
              style={{
                color: '#f87171',
                padding: '0.4rem',
                background: 'rgba(239, 68, 68, 0.15)',
                borderRadius: '8px',
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* NOTIFICACIÓN FLOTANTE DE ÉXITO EN CARGA */}
        {uploadSuccessMsg && (
          <div
            style={{
              padding: '0.5rem 1.25rem',
              background: '#065f46',
              color: '#d1fae5',
              fontSize: '0.82rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              borderBottom: '1px solid #10b981',
            }}
          >
            <CheckCircle size={16} /> {uploadSuccessMsg}
          </div>
        )}

        {/* PESTAÑAS DE HOJAS EXCEL (SOLO PARA FORMATO XLSX) */}
        {effectiveFormat === 'XLSX' && currentDoc.fileData && sheetNames.length > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 1.25rem',
              background: '#0e172a',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              overflowX: 'auto',
            }}
          >
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, marginRight: '0.4rem' }}>
              📊 Hojas del Libro:
            </span>
            {sheetNames.map((name) => (
              <button
                key={name}
                onClick={() => handleSelectSheet(name)}
                style={{
                  background: activeSheet === name ? '#10b981' : 'rgba(255, 255, 255, 0.06)',
                  color: activeSheet === name ? '#ffffff' : '#cbd5e1',
                  border: activeSheet === name ? '1px solid #059669' : '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: activeSheet === name ? 800 : 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  whiteSpace: 'nowrap',
                }}
              >
                <FileSpreadsheet size={13} /> {name}
              </button>
            ))}
          </div>
        )}

        {/* ÁREA PRINCIPAL DEL VISOR */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'auto',
            background: isDragging ? 'rgba(2, 132, 199, 0.15)' : '#1e293b',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: currentDoc.fileData && effectiveFormat !== 'PDF' ? 'flex-start' : 'center',
            padding: currentDoc.fileData && effectiveFormat === 'DOCX' ? '2.5rem 1rem' : '0',
          }}
        >
          {/* SPINNER DE CARGA */}
          {loading && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(11, 19, 41, 0.85)',
                zIndex: 20,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
              }}
            >
              <RefreshCw size={36} className="animate-spin" color="#38bdf8" />
              <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '0.95rem' }}>
                Procesando y renderizando documento oficial ({effectiveFormat})...
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                Extrayendo estructura institucional, formatos y tipografías conforme a ISO/IEC 17025
              </div>
            </div>
          )}

          {/* MENSAJE DE ARRASTRAR ARCHIVO */}
          {isDragging && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(2, 132, 199, 0.75)',
                zIndex: 30,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                backdropFilter: 'blur(4px)',
                border: '3px dashed #38bdf8',
                borderRadius: '12px',
                margin: '1rem',
              }}
            >
              <Upload size={54} />
              <h3 style={{ margin: '1rem 0 0.5rem 0', fontSize: '1.4rem', fontWeight: 800 }}>
                Suelta tu archivo aquí
              </h3>
              <p style={{ margin: 0, fontSize: '0.95rem' }}>
                Se vinculará inmediatamente al documento {currentDoc.code}
              </p>
            </div>
          )}

          {/* =========================================================================
              CASO 1: WORD (.DOCX) CON ARCHIVO CARGADO -> RENDERIZADO VISUAL
              ========================================================================= */}
          {currentDoc.fileData && effectiveFormat === 'DOCX' && !renderError && (
            <div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top center',
                transition: 'transform 0.15s ease',
              }}
            >
              {/* Contenedor donde docx-preview inyecta las páginas del Word */}
              <div
                ref={docxContainerRef}
                className="docx-render-viewport"
                style={{
                  maxWidth: '920px',
                  width: '100%',
                }}
              />
            </div>
          )}

          {/* =========================================================================
              CASO 2: EXCEL (.XLSX) CON ARCHIVO CARGADO -> TABLA INTERACTIVA
              ========================================================================= */}
          {currentDoc.fileData && effectiveFormat === 'XLSX' && !renderError && (
            <div
              style={{
                width: '100%',
                height: '100%',
                overflow: 'auto',
                padding: '1.5rem',
                background: '#0f172a',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '1200px',
                  background: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
                  overflow: 'auto',
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.15s ease',
                }}
              >
                <div
                  className="sgc-excel-preview-container"
                  dangerouslySetInnerHTML={{ __html: excelTableHtml }}
                />
              </div>
            </div>
          )}

          {/* =========================================================================
              CASO 3: PDF CON ARCHIVO CARGADO -> EMBEBIDO NATIVO
              ========================================================================= */}
          {currentDoc.fileData && effectiveFormat === 'PDF' && !renderError && (
            <iframe
              src={currentDoc.fileData}
              title={currentDoc.title}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                background: '#334155',
              }}
            />
          )}

          {/* =========================================================================
              CASO 4: ALERTA DE ERROR DE RENDERIZADO (CON OPCIÓN DE DESCARGA O REINTENTO)
              ========================================================================= */}
          {renderError && (
            <div
              style={{
                padding: '2.5rem 2rem',
                maxWidth: '650px',
                textAlign: 'center',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '16px',
                margin: '2rem',
              }}
            >
              <AlertTriangle size={48} color="#ef4444" style={{ margin: '0 auto 1rem auto' }} />
              <h3 style={{ margin: '0 0 0.75rem 0', color: '#fca5a5', fontSize: '1.25rem' }}>
                Visualización Directa No Disponible
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.6, margin: '0 0 1.5rem 0' }}>
                {renderError}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                {currentDoc.fileData && (
                  <a
                    href={currentDoc.fileData}
                    download={currentDoc.fileName || `${currentDoc.code}.${effectiveFormat.toLowerCase()}`}
                    className="btn btn-primary"
                    style={{ padding: '0.6rem 1.25rem' }}
                  >
                    <Download size={16} /> Descargar Archivo Oficial
                  </a>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn btn-secondary"
                  style={{ padding: '0.6rem 1.25rem' }}
                >
                  <Upload size={16} /> Cargar Otro Archivo
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              CASO 5: DOCUMENTO SIN ARCHIVO DIGITAL SUBIDO AÚN
              Muestra la Ficha Técnica Oficial del LSMCH (ISO/IEC 17025) con zona de carga directa
              ========================================================================= */}
          {!currentDoc.fileData && !loading && (
            <div
              style={{
                width: '100%',
                height: '100%',
                overflow: 'auto',
                padding: '2rem 1.5rem',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '850px',
                  background: '#ffffff',
                  color: '#0f172a',
                  borderRadius: '8px',
                  boxShadow: '0 15px 35px rgba(0, 0, 0, 0.5)',
                  padding: '2.5rem 3rem',
                  fontFamily: 'Calibri, Arial, sans-serif',
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.15s ease',
                  position: 'relative',
                }}
              >
                {/* MARCA DE AGUA INSTITUCIONAL */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%) rotate(-35deg)',
                    fontSize: '4.5rem',
                    fontWeight: 900,
                    color: 'rgba(2, 132, 199, 0.05)',
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    textTransform: 'uppercase',
                    userSelect: 'none',
                  }}
                >
                  LSMCH &bull; CONTROLADO
                </div>

                {/* MEMBRETE INSTITUCIONAL OFICIAL */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr 140px',
                    border: '2px solid #0f172a',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div
                    style={{
                      borderRight: '2px solid #0f172a',
                      padding: '0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src="/utp-logo.png"
                      alt="UTP Logo"
                      style={{ height: '65px', objectFit: 'contain' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                  <div style={{ padding: '0.75rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                      Universidad Tecnológica de Panamá
                    </div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>
                      Centro Regional de Chiriquí &bull; Laboratorio de Suelos y Materiales (LSMCH)
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 900, marginTop: '0.35rem', color: '#0369a1' }}>
                      SISTEMA DE GESTIÓN DE LA CALIDAD (ISO/IEC 17025:2017)
                    </div>
                    <div style={{ fontSize: '0.72rem', fontStyle: 'italic', color: '#64748b' }}>
                      Documento Oficial Controlado &bull; Cláusula 8.3
                    </div>
                  </div>
                  <div
                    style={{
                      borderLeft: '2px solid #0f172a',
                      padding: '0.5rem',
                      fontSize: '0.7rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      gap: '0.2rem',
                    }}
                  >
                    <div><strong>Código:</strong> {currentDoc.code}</div>
                    <div><strong>Revisión:</strong> {currentDoc.revision || '01'}</div>
                    <div><strong>Versión:</strong> {currentDoc.version || '---'}</div>
                    <div><strong>Fecha:</strong> {currentDoc.fechaAprobacion || '---'}</div>
                  </div>
                </div>

                {/* TÍTULO PRINCIPAL DEL DOCUMENTO */}
                <div
                  style={{
                    textAlign: 'center',
                    padding: '1rem',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    marginBottom: '1.75rem',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#0284c7', letterSpacing: '0.05em' }}>
                    {currentDoc.typeName || currentDoc.type} &bull; {currentDoc.tipoDocReg || 'FA'}
                  </div>
                  <h1 style={{ fontSize: '1.35rem', fontWeight: 900, margin: '0.4rem 0 0.2rem 0', color: '#0f172a', textTransform: 'uppercase' }}>
                    {currentDoc.title}
                  </h1>
                </div>

                {/* TABLA DE METADATOS OFICIALES (10 COLUMNAS DE DG-LSMCH-019) */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: '#0369a1', borderBottom: '2px solid #0284c7', paddingBottom: '0.25rem', marginBottom: '0.75rem' }}>
                    1. Ficha Técnica de Control Documental (DG-LSMCH-019)
                  </h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, width: '35%', background: '#f8fafc' }}>Codificación Oficial:</td>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 800, color: '#0369a1' }}>{currentDoc.code}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, background: '#f8fafc' }}>Categoría / Tipo de Documento:</td>
                        <td style={{ padding: '0.4rem 0.6rem' }}>{currentDoc.typeName} ({currentDoc.type})</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, background: '#f8fafc' }}>Estatus de la Documentación:</td>
                        <td style={{ padding: '0.4rem 0.6rem' }}>
                          <span style={{ fontWeight: 800, color: currentDoc.status === 'V' ? '#059669' : '#d97706' }}>
                            {currentDoc.status === 'V' ? 'V — VIGENTE' : currentDoc.status === 'PA' ? 'PA — PENDIENTE DE APROBACIÓN' : 'A — ANULADO'}
                          </span>
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, background: '#f8fafc' }}>Fecha de Emisión Inicial:</td>
                        <td style={{ padding: '0.4rem 0.6rem' }}>{currentDoc.fechaEmisionInicial || 'No especificada'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, background: '#f8fafc' }}>Fecha de Aprobación Vigente:</td>
                        <td style={{ padding: '0.4rem 0.6rem' }}>{currentDoc.fechaAprobacion || 'No especificada'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, background: '#f8fafc' }}>Revisión / Versión Vigente:</td>
                        <td style={{ padding: '0.4rem 0.6rem' }}>Revisión No. {currentDoc.revision || '01'} &bull; Versión {currentDoc.version || '---'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, background: '#f8fafc' }}>Próxima Revisión Reglamentaria:</td>
                        <td style={{ padding: '0.4rem 0.6rem' }}>{currentDoc.proximaRevision || '5 años o hasta su nueva actualización'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700, background: '#f8fafc' }}>Responsable de su Emisión:</td>
                        <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700 }}>{currentDoc.responsable || 'LSMCH'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* DESCRIPCIÓN Y ALCANCE */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: '#0369a1', borderBottom: '2px solid #0284c7', paddingBottom: '0.25rem', marginBottom: '0.75rem' }}>
                    2. Objetivo, Alcance y Aplicación
                  </h3>
                  <p style={{ fontSize: '0.82rem', lineHeight: 1.6, color: '#334155', margin: 0 }}>
                    {currentDoc.description ||
                      'Documento normativo de observancia obligatoria para el personal del Laboratorio de Suelos y Materiales de Chiriquí (LSMCH). Aplica a la ejecución, supervisión, metrología y aseguramiento de la calidad de los ensayos técnicos bajo la norma ISO/IEC 17025:2017.'}
                  </p>
                </div>

                {/* HISTORIAL DE REVISIONES */}
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: '#0369a1', borderBottom: '2px solid #0284c7', paddingBottom: '0.25rem', marginBottom: '0.75rem' }}>
                    3. Historial de Revisiones y Control de Cambios (Cláusula 8.3)
                  </h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', border: '1px solid #cbd5e1' }}>
                    <thead style={{ background: '#f1f5f9' }}>
                      <tr>
                        <th style={{ border: '1px solid #cbd5e1', padding: '0.4rem', width: '12%' }}>No. Rev.</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '0.4rem', width: '18%' }}>Fecha</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '0.4rem' }}>Descripción / Motivo del Cambio</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '0.4rem', width: '20%' }}>Aprobado Por</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentDoc.revisionsHistory && currentDoc.revisionsHistory.length > 0 ? (
                        currentDoc.revisionsHistory.map((rev, idx) => (
                          <tr key={idx}>
                            <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem', textAlign: 'center', fontWeight: 700 }}>{rev.revision}</td>
                            <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem', textAlign: 'center' }}>{rev.date}</td>
                            <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem' }}>{rev.reason}</td>
                            <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem', textAlign: 'center' }}>{rev.approvedBy || 'LSMCH'}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem', textAlign: 'center', fontWeight: 700 }}>{currentDoc.revision || '01'}</td>
                          <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem', textAlign: 'center' }}>{currentDoc.fechaAprobacion || '2023-01-10'}</td>
                          <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem' }}>Emisión oficial aprobada según Lista Maestra DG-LSMCH-019.</td>
                          <td style={{ border: '1px solid #cbd5e1', padding: '0.4rem', textAlign: 'center' }}>LSMCH</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* BLOQUE DE FIRMAS INSTITUCIONALES */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '1rem',
                    borderTop: '2px solid #0f172a',
                    paddingTop: '1.5rem',
                    textAlign: 'center',
                    fontSize: '0.72rem',
                    marginBottom: '2rem',
                  }}
                >
                  <div>
                    <div style={{ height: '35px' }}></div>
                    <div style={{ borderTop: '1px solid #0f172a', paddingTop: '0.3rem', fontWeight: 800 }}>ELABORÓ</div>
                    <div style={{ color: '#475569' }}>Coordinador de Calidad</div>
                    <div style={{ color: '#64748b' }}>LSMCH &bull; UTP</div>
                  </div>
                  <div>
                    <div style={{ height: '35px' }}></div>
                    <div style={{ borderTop: '1px solid #0f172a', paddingTop: '0.3rem', fontWeight: 800 }}>REVISÓ</div>
                    <div style={{ color: '#475569' }}>Coordinador Técnico</div>
                    <div style={{ color: '#64748b' }}>LSMCH &bull; UTP</div>
                  </div>
                  <div>
                    <div style={{ height: '35px' }}></div>
                    <div style={{ borderTop: '1px solid #0f172a', paddingTop: '0.3rem', fontWeight: 800 }}>APROBÓ</div>
                    <div style={{ color: '#475569' }}>Director del LSMCH</div>
                    <div style={{ color: '#64748b' }}>LSMCH &bull; UTP</div>
                  </div>
                </div>

                {/* ZONA DE CARGA DIRECTA DEL ARCHIVO WORD / EXCEL / PDF */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.08), rgba(14, 116, 144, 0.04))',
                    border: '2px dashed #0284c7',
                    borderRadius: '10px',
                    padding: '1.75rem',
                    textAlign: 'center',
                  }}
                >
                  <Upload size={36} color="#0284c7" style={{ margin: '0 auto 0.75rem auto' }} />
                  <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '1.05rem', fontWeight: 800, color: '#0369a1' }}>
                    ¿Deseas previsualizar el archivo completo de Word o Excel?
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0 0 1.25rem 0', maxWidth: '520px', marginInline: 'auto' }}>
                    Este registro proviene de la base oficial de la Lista Maestra. Para ver las páginas, tablas y fórmulas directamente en este visor interactivo, adjunta tu archivo <strong>.docx</strong>, <strong>.xlsx</strong> o <strong>.pdf</strong>:
                  </p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-primary"
                    style={{
                      padding: '0.65rem 1.4rem',
                      fontSize: '0.88rem',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <Upload size={16} /> Adjuntar Archivo Digital Ahora
                  </button>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                    Formatos admitidos: Word (.docx), Excel (.xlsx), PDF hasta 25 MB
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* PIE DE PÁGINA DEL VISOR */}
        <div
          style={{
            padding: '0.65rem 1.25rem',
            background: '#091124',
            borderTop: '1px solid rgba(56, 189, 248, 0.2)',
            fontSize: '0.75rem',
            color: '#94a3b8',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div>
            Laboratorio de Suelos y Materiales de Chiriquí (LSMCH &bull; UTP) &bull; Acreditado bajo ISO/IEC 17025
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {currentDoc.fileName && (
              <span>
                Archivo: <strong style={{ color: '#f1f5f9' }}>{currentDoc.fileName}</strong> ({currentDoc.fileSize || 'N/A'})
              </span>
            )}
            <button
              onClick={onClose}
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem' }}
            >
              Cerrar Visor
            </button>
          </div>
        </div>
      </div>

      {/* ESTILOS CSS INYECTADOS PARA DOCX Y EXCEL VIEWERS */}
      <style>{`
        /* Estilos del visor Word (.docx) */
        .docx-render-viewport .docx-wrapper {
          background: transparent !important;
          padding: 0 !important;
        }
        .docx-render-viewport .docx {
          background: #ffffff !important;
          color: #0f172a !important;
          margin: 0 auto 1.75rem auto !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(0,0,0,0.1) !important;
          border-radius: 4px !important;
          position: relative !important;
          font-family: 'Calibri', 'Arial', sans-serif !important;
        }
        .docx-render-viewport .docx table {
          border-collapse: collapse !important;
        }
        .docx-render-viewport .docx p {
          margin-top: 0 !important;
          margin-bottom: 0.5rem !important;
          line-height: 1.4 !important;
        }

        /* Estilos de tabla Excel (.xlsx) */
        .sgc-excel-preview-container table {
          border-collapse: collapse !important;
          width: 100% !important;
          font-family: 'Calibri', 'Segoe UI', sans-serif !important;
          font-size: 13px !important;
          color: #0f172a !important;
        }
        .sgc-excel-preview-container td,
        .sgc-excel-preview-container th {
          border: 1px solid #cbd5e1 !important;
          padding: 6px 12px !important;
          white-space: nowrap !important;
        }
        .sgc-excel-preview-container tr:first-child td,
        .sgc-excel-preview-container tr:first-child th {
          background: #0284c7 !important;
          color: #ffffff !important;
          font-weight: 800 !important;
        }
        .sgc-excel-preview-container tr:nth-child(even) {
          background: #f8fafc !important;
        }
        .sgc-excel-preview-container tr:hover {
          background: #e0f2fe !important;
        }
      `}</style>
    </div>
  );
};
