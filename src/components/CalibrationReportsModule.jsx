import React, { useState, useId } from 'react';
import { useApp } from '../context/AppContext';
import * as XLSX from 'xlsx';
import {
  Award,
  Plus,
  Search,
  Filter,
  FileText,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  Printer,
  ChevronDown,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Check,
  X,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  AlertOctagon,
  Upload,
  Download,
  FileCheck,
  Paperclip,
} from 'lucide-react';

export const REQ_GENERALES_ITEMS = [
  { key: 'numeroCertificado', literal: 'a', label: 'Número de Certificado' },
  { key: 'nombreInstrumento', literal: 'b', label: 'Nombre del Instrumento' },
  { key: 'identificacionInstrumento', literal: 'c', label: 'Identificación del Instrumento' },
  { key: 'noActivo', literal: 'd', label: 'No. Activo' },
];

export const REQ_ISO_COMUNES_ITEMS = [
  { key: 'titulo', literal: 'a', label: 'Titulo' },
  { key: 'nombreDireccionLab', literal: 'b', label: 'Nombre y dirección del laboratorio' },
  { key: 'lugarCalibracion', literal: 'c', label: 'Lugar de Calibración' },
  { key: 'identificacionHoja', literal: 'd', label: 'Identificación de hoja' },
  { key: 'nombreInfoContacto', literal: 'e', label: 'Nombre e Información del Contacto' },
  { key: 'metodoUtilizado', literal: 'f', label: 'Método utilizado' },
  { key: 'identificacionItemCalibrado', literal: 'g', label: 'Identificación del ítem Calibrado' },
  { key: 'fechaRecepcion', literal: 'h', label: 'Fecha de Recepción' },
  { key: 'fechaCalibracion', literal: 'i', label: 'Fecha de Calibración' },
  { key: 'fechaEmision', literal: 'j', label: 'Fecha de emisión' },
  { key: 'planMetodoMuestreo', literal: 'k', label: 'Plan y método de muestreo' },
  { key: 'declaracionResultados', literal: 'l', label: 'Declaración de resultados' },
  { key: 'resultadosCalibracion', literal: 'm', label: 'Resultados de la Calibración' },
  { key: 'adicionesExclusiones', literal: 'n', label: 'Adiciones o exclusiones' },
  { key: 'identificacionAutorizados', literal: 'o', label: 'Identificación de Autorizados' },
  { key: 'resultadosExternos', literal: 'p', label: 'Resultados externos' },
];

export const REQ_ISO_ESPECIFICOS_ITEMS = [
  { key: 'incertidumbreMedicion', literal: 'a', label: 'Incertidumbre de medición' },
  { key: 'condicionesAmbientales', literal: 'b', label: 'Condiciones ambientales' },
  { key: 'declaracionTrazabilidad', literal: 'c', label: 'Declaración de trazabilidad' },
  { key: 'resultadosAntesAjuste', literal: 'd', label: 'Resultados antes de ajuste' },
  { key: 'declaracionConformidad', literal: 'e', label: 'Declaración de conformidad' },
  { key: 'opinionesInterpretaciones', literal: 'f', label: 'Opiniones o interpretaciones' },
  { key: 'noRecomiendaIntervalo', literal: 'Numeral 7.8.4.3', label: 'No recomienda intervalo de calibración' },
];

export const CalibrationReportsModule = () => {
  const {
    equipments,
    calibrationReports = [],
    addCalibrationReport,
    updateCalibrationReport,
    deleteCalibrationReport,
    deleteMultipleCalibrationReports,
    updateCalibrationRevisionRt056,
    currentRole,
    setActiveModule,
    setSelectedEquipmentForResume,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterRevisionStatus, setFilterRevisionStatus] = useState('ALL');

  // Paginación: 10 renglones por defecto y páginas adicionales
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Selección múltiple para borrado en lote
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal para registrar / editar entrada de certificado
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [editingReport, setEditingReport] = useState(null);

  // Modal de revisión de certificado (Formato RT-LSMCH-056)
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedReportForReview, setSelectedReportForReview] = useState(null);
  const [reviewFormData, setReviewFormData] = useState(null);

  // Modal para ver certificado digital (PDF / Imagen)
  const [showCertPreviewModal, setShowCertPreviewModal] = useState(false);
  const [previewCertData, setPreviewCertData] = useState(null);

  // Formulario de entrada
  const [entryForm, setEntryForm] = useState({
    equipmentId: '',
    fechaRecepcion: new Date().toISOString().split('T')[0],
    certificateNo: '',
    fechaCalibracion: new Date().toISOString().split('T')[0],
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    observaciones: '',
    fileData: '',
    fileName: '',
    fileSize: '',
    fileType: '',
    fileUploadDate: '',
  });

  const selectedEquipmentInForm = equipments.find((e) => e.id === entryForm.equipmentId);

  // Manejador de subida del certificado oficial (PDF o Imagen)
  const handleCertificateFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert('El archivo supera el tamaño máximo permitido de 15 MB.');
      return;
    }

    const formatBytes = (bytes) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = evt.target.result;
      setEntryForm((prev) => ({
        ...prev,
        fileData: dataUrl,
        fileName: file.name,
        fileSize: formatBytes(file.size),
        fileType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
        fileUploadDate: new Date().toISOString(),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAttachedFile = () => {
    setEntryForm((prev) => ({
      ...prev,
      fileData: '',
      fileName: '',
      fileSize: '',
      fileType: '',
      fileUploadDate: '',
    }));
  };

  const handleOpenCertPreview = (certObj) => {
    if (!certObj || !certObj.fileData) return;
    setPreviewCertData(certObj);
    setShowCertPreviewModal(true);
  };

  // Abrir modal de nuevo registro
  const handleOpenCreateModal = () => {
    setEditingReport(null);
    const firstEq = equipments.find((e) => (e.code || '').includes('-EM-')) || equipments[0];
    setEntryForm({
      equipmentId: firstEq?.id || '',
      fechaRecepcion: new Date().toISOString().split('T')[0],
      certificateNo: '',
      fechaCalibracion: new Date().toISOString().split('T')[0],
      recibidoPor: 'Amir Atencio',
      calibradoPor: firstEq?.calibradoPor || 'CEI-LABM',
      observaciones: '',
      fileData: '',
      fileName: '',
      fileSize: '',
      fileType: '',
      fileUploadDate: '',
    });
    setShowEntryModal(true);
  };

  // Abrir modal de edición
  const handleOpenEditModal = (report) => {
    setEditingReport(report);
    setEntryForm({
      equipmentId: report.equipmentId,
      fechaRecepcion: report.fechaRecepcion || '',
      certificateNo: report.certificateNo || '',
      fechaCalibracion: report.fechaCalibracion || '',
      recibidoPor: report.recibidoPor || 'Amir Atencio',
      calibradoPor: report.calibradoPor || 'CEI-LABM',
      observaciones: report.revisionRt056?.observaciones || '',
      fileData: report.fileData || '',
      fileName: report.fileName || '',
      fileSize: report.fileSize || '',
      fileType: report.fileType || '',
      fileUploadDate: report.fileUploadDate || '',
    });
    setShowEntryModal(true);
  };

  // Guardar entrada de certificado
  const handleSubmitEntry = (e) => {
    e.preventDefault();
    if (!entryForm.equipmentId) {
      alert('Por favor selecciona un equipo del inventario.');
      return;
    }
    if (!entryForm.certificateNo.trim()) {
      alert('Por favor ingresa el número de informe o certificado.');
      return;
    }
    if (!entryForm.fechaCalibracion) {
      alert('Por favor ingresa la fecha de calibración.');
      return;
    }

    if (editingReport) {
      updateCalibrationReport(editingReport.id, {
        equipmentId: entryForm.equipmentId,
        fechaRecepcion: entryForm.fechaRecepcion,
        certificateNo: entryForm.certificateNo.trim(),
        fechaCalibracion: entryForm.fechaCalibracion,
        recibidoPor: entryForm.recibidoPor.trim(),
        calibradoPor: entryForm.calibradoPor.trim(),
        fileData: entryForm.fileData,
        fileName: entryForm.fileName,
        fileSize: entryForm.fileSize,
        fileType: entryForm.fileType,
        fileUploadDate: entryForm.fileUploadDate,
      });
    } else {
      addCalibrationReport({
        equipmentId: entryForm.equipmentId,
        fechaRecepcion: entryForm.fechaRecepcion,
        certificateNo: entryForm.certificateNo.trim(),
        fechaCalibracion: entryForm.fechaCalibracion,
        recibidoPor: entryForm.recibidoPor.trim(),
        calibradoPor: entryForm.calibradoPor.trim(),
        observaciones: entryForm.observaciones.trim(),
        fileData: entryForm.fileData,
        fileName: entryForm.fileName,
        fileSize: entryForm.fileSize,
        fileType: entryForm.fileType,
        fileUploadDate: entryForm.fileUploadDate,
      });
    }

    setShowEntryModal(false);
  };

  // Abrir Formato de Revisión RT-LSMCH-056
  const handleOpenReviewModal = (report) => {
    setSelectedReportForReview(report);
    const existing = report.revisionRt056 || {};

    // Defaults si no existen
    const defaultGenerales = REQ_GENERALES_ITEMS.reduce((acc, it) => {
      acc[it.key] = existing.reqGenerales?.[it.key] || 'CUMPLE';
      return acc;
    }, {});

    const defaultComunes = REQ_ISO_COMUNES_ITEMS.reduce((acc, it) => {
      acc[it.key] = existing.reqIsoComunes?.[it.key] || 'CUMPLE';
      return acc;
    }, {});

    const defaultEspecificos = REQ_ISO_ESPECIFICOS_ITEMS.reduce((acc, it) => {
      acc[it.key] = existing.reqIsoEspecificos?.[it.key] || 'CUMPLE';
      return acc;
    }, {});

    setReviewFormData({
      reqGenerales: defaultGenerales,
      reqIsoComunes: defaultComunes,
      reqIsoEspecificos: defaultEspecificos,
      observaciones: existing.observaciones || '',
      seAceptaCertificado: existing.seAceptaCertificado || 'SÍ',
      accionATomar: existing.accionATomar || 'Aceptado para uso metrológico. Se actualiza ficha de inventario y etiqueta QR del equipo.',
      revisadoPor: existing.revisadoPor || report.recibidoPor || 'Amir Atencio',
      fechaRevision: existing.fechaRevision || report.fechaRecepcion || new Date().toISOString().split('T')[0],
      aprobadoPor: existing.aprobadoPor || 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: existing.fechaAprobacion || new Date().toISOString().split('T')[0],
      estadoRevision: existing.estadoRevision || 'Aceptado',
    });

    setShowReviewModal(true);
  };

  // Marcar todos como "CUMPLE"
  const handleMarkAllCumple = () => {
    setReviewFormData((prev) => {
      const g = { ...prev.reqGenerales };
      REQ_GENERALES_ITEMS.forEach((it) => (g[it.key] = 'CUMPLE'));

      const c = { ...prev.reqIsoComunes };
      REQ_ISO_COMUNES_ITEMS.forEach((it) => (c[it.key] = 'CUMPLE'));

      const e = { ...prev.reqIsoEspecificos };
      REQ_ISO_ESPECIFICOS_ITEMS.forEach((it) => (e[it.key] = 'CUMPLE'));

      return {
        ...prev,
        reqGenerales: g,
        reqIsoComunes: c,
        reqIsoEspecificos: e,
        seAceptaCertificado: 'SÍ',
        estadoRevision: 'Aceptado',
      };
    });
  };

  // Guardar Revisión RT-056
  const handleSaveReview = () => {
    if (!selectedReportForReview) return;
    const finalEstado = reviewFormData.seAceptaCertificado === 'SÍ' ? 'Aceptado' : 'No Aceptado';
    const payload = {
      ...reviewFormData,
      estadoRevision: finalEstado,
    };
    updateCalibrationRevisionRt056(selectedReportForReview.id, payload);
    setShowReviewModal(false);
  };

  // Eliminar informe
  const handleDeleteReport = (report) => {
    if (window.confirm(`¿Seguro que deseas eliminar el registro de certificado ${report.certificateNo} del equipo ${report.internalId}?`)) {
      deleteCalibrationReport(report.id);
    }
  };

  // Ver Hoja de Vida
  const handleViewResume = (eqId) => {
    const eq = equipments.find((e) => e.id === eqId);
    if (eq) {
      setSelectedEquipmentForResume(eq);
      setActiveModule('resume');
    }
  };

  // Imprimir formato RT-LSMCH-056
  const handlePrintReview = () => {
    window.print();
  };

  // Exportar Excel
  const exportToExcel = () => {
    const dataToExport = filteredReports.map((r, idx) => ({
      'No.': idx + 1,
      'ID. INTERNA': r.internalId || '',
      'NOMBRE DEL EQUIPO': r.equipmentName || '',
      'No. DE ACTIVO UTP': r.noActivoUtp || '',
      'FECHA DE RECEPCION': r.fechaRecepcion || '',
      'INFORME No. o CERTIFICADO No.': r.certificateNo || '',
      'FECHA DE CALIBRACION': r.fechaCalibracion || '',
      'RECIBIDO POR': r.recibidoPor || '',
      'LABORATORIO CALIBRADOR': r.calibradoPor || '',
      'ESTADO REVISIÓN (RT-056)': r.revisionRt056?.estadoRevision || 'Pendiente',
      'SE ACEPTA CERTIFICADO': r.revisionRt056?.seAceptaCertificado || '',
      'ACCIÓN A TOMAR': r.revisionRt056?.accionATomar || '',
      'REVISADO POR': r.revisionRt056?.revisadoPor || '',
      'FECHA REVISIÓN': r.revisionRt056?.fechaRevision || '',
      'APROBADO POR': r.revisionRt056?.aprobadoPor || '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Entrada Certificados LSMCH');
    XLSX.writeFile(workbook, `LSMCH_Entrada_Certificados_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Filtrado de la tabla
  const filteredReports = calibrationReports.filter((r) => {
    const search = searchTerm.toLowerCase();
    const matchSearch =
      (r.internalId || '').toLowerCase().includes(search) ||
      (r.equipmentName || '').toLowerCase().includes(search) ||
      (r.certificateNo || '').toLowerCase().includes(search) ||
      (r.recibidoPor || '').toLowerCase().includes(search) ||
      (r.noActivoUtp || '').toLowerCase().includes(search);

    if (!matchSearch) return false;

    if (filterRevisionStatus === 'ALL') return true;
    const est = r.revisionRt056?.estadoRevision || 'Pendiente';
    return est === filterRevisionStatus;
  });

  // Cálculos de Paginación (10 renglones por defecto y páginas adicionales)
  const totalItems = filteredReports.length;
  const totalPages = itemsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = itemsPerPage === 'ALL' ? 0 : (validCurrentPage - 1) * itemsPerPage;
  const endIndex = itemsPerPage === 'ALL' ? totalItems : Math.min(startIndex + (typeof itemsPerPage === 'number' ? itemsPerPage : totalItems), totalItems);
  const paginatedReports = itemsPerPage === 'ALL' ? filteredReports : filteredReports.slice(startIndex, endIndex);

  // Lógica de Selección Múltiple para Borrado en Lote
  const isAllSelected =
    filteredReports.length > 0 &&
    filteredReports.every((r) => selectedIds.includes(r.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredReports.map((r) => r.id));
    }
  };

  const handleToggleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    const confirmMessage =
      selectedIds.length === 1
        ? '¿Seguro que deseas eliminar el registro de certificado seleccionado?'
        : `¿Seguro que deseas eliminar los ${selectedIds.length} registros de certificados seleccionados?`;

    if (window.confirm(confirmMessage)) {
      deleteMultipleCalibrationReports(selectedIds);
      setSelectedIds([]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Membrete Oficial del Módulo */}
      <div
        className="glass-card"
        style={{
          padding: '0.9rem 1.25rem',
          background: 'var(--bg-surface)',
          border: '1.5px solid var(--border-color-highlight)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid var(--border-color)' }}>
          <tbody>
            <tr>
              <td style={{ width: '22%', border: '1px solid var(--border-color)', textAlign: 'center', padding: '0.6rem', verticalAlign: 'middle' }}>
                <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                  UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
                </div>
              </td>
              <td style={{ width: '56%', border: '1px solid var(--border-color)', textAlign: 'center', padding: '0.6rem', verticalAlign: 'middle' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                  LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.15rem', color: 'var(--text-primary)' }}>
                  REGISTROS TÉCNICOS
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', marginTop: '0.1rem', color: 'var(--accent)' }}>
                  RT-LSMCH-056
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 'bold', marginTop: '0.1rem', color: 'var(--text-secondary)' }}>
                  Revisión 01
                </div>
              </td>
              <td style={{ width: '22%', border: '1px solid var(--border-color)', textAlign: 'center', padding: '0.6rem', verticalAlign: 'middle' }}>
                <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#b91c1c' }}>LSMCH</div>
                <div style={{ fontSize: '0.65rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                <div style={{ fontSize: '0.6rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.25rem', color: 'var(--text-primary)' }}>
                  LABORATORIO DE SUELOS Y MATERIALES
                </div>
              </td>
            </tr>
            <tr>
              <td colSpan="3" style={{ border: '1px solid var(--border-color)', background: 'var(--bg-input)', textAlign: 'center', padding: '0.55rem', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'uppercase', color: 'var(--text-primary)', letterSpacing: '0.03em' }}>
                REGISTRO DE ENTRADA DE CERTIFICADOS DE CALIBRACIÓN AL LSMCH
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Barra de Acciones, Búsqueda, Filtros y Renglones por página */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', flex: 1, minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '2.4rem' }}
              placeholder="Buscar por ID Interna, Equipo, Certificado No., Recibido por..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                setFilterRevisionStatus('ALL');
                setCurrentPage(1);
              }}
              className={`btn ${filterRevisionStatus === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '50px', fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
            >
              Todos ({calibrationReports.length})
            </button>
            <button
              onClick={() => {
                setFilterRevisionStatus('Aceptado');
                setCurrentPage(1);
              }}
              className={`btn ${filterRevisionStatus === 'Aceptado' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '50px', fontSize: '0.8rem', padding: '0.35rem 0.75rem', borderColor: 'var(--status-vigente)' }}
            >
              <CheckCircle2 size={14} style={{ color: 'var(--status-vigente)' }} /> Aceptados ({calibrationReports.filter((r) => r.revisionRt056?.estadoRevision === 'Aceptado').length})
            </button>
            <button
              onClick={() => {
                setFilterRevisionStatus('Pendiente');
                setCurrentPage(1);
              }}
              className={`btn ${filterRevisionStatus === 'Pendiente' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '50px', fontSize: '0.8rem', padding: '0.35rem 0.75rem', borderColor: 'var(--status-proximo)' }}
            >
              <AlertTriangle size={14} style={{ color: 'var(--status-proximo)' }} /> Pendientes ({calibrationReports.filter((r) => r.revisionRt056?.estadoRevision === 'Pendiente').length})
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* SELECTOR DE RENGLONES POR PÁGINA (10, 20, 50, Todos) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: 'var(--bg-input)', padding: '0.35rem 0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
              Renglones:
            </label>
            <select
              className="form-select"
              value={itemsPerPage}
              onChange={(e) => {
                const val = e.target.value === 'ALL' ? 'ALL' : parseInt(e.target.value);
                setItemsPerPage(val);
                setCurrentPage(1);
              }}
              style={{ width: '130px', fontWeight: 700, padding: '0.25rem 0.5rem', height: '32px' }}
            >
              <option value={10}>10 renglones</option>
              <option value={20}>20 renglones</option>
              <option value={50}>50 renglones</option>
              <option value="ALL">Mostrar Todos ({totalItems})</option>
            </select>
          </div>

          <button onClick={exportToExcel} className="btn btn-secondary" title="Descargar como archivo Excel (.xlsx)">
            <FileSpreadsheet size={16} /> Exportar Excel
          </button>

          {currentRole.canEdit && (
            <button onClick={handleOpenCreateModal} className="btn btn-primary" style={{ fontWeight: 700 }}>
              <Plus size={18} /> Registrar Nuevo Informe / Certificado
            </button>
          )}
        </div>
      </div>

      {/* BARRA FLOTANTE DE ACCIÓN EN LOTE (SELECCIONAR VARIOS Y BORRAR) */}
      {selectedIds.length > 0 && (
        <div
          className="glass-card"
          style={{
            padding: '0.85rem 1.5rem',
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(185, 28, 28, 0.25) 100%)',
            borderColor: 'var(--status-vencido)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderRadius: 'var(--radius-md)',
            animation: 'modalPop 0.2s ease-out',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertOctagon style={{ color: 'var(--status-vencido)' }} size={22} />
            <div>
              <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                {selectedIds.length} {selectedIds.length === 1 ? 'certificado seleccionado' : 'certificados seleccionados'}
              </strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Puedes eliminar los certificados seleccionados o desmarcar la selección actual.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button
              onClick={() => setSelectedIds([])}
              className="btn btn-secondary"
              style={{ fontSize: '0.82rem', padding: '0.4rem 0.75rem' }}
            >
              Desmarcar Todo
            </button>

            {currentRole.canEdit ? (
              <button
                onClick={handleDeleteSelected}
                className="btn btn-danger"
                style={{ fontSize: '0.88rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}
              >
                <Trash2 size={16} /> Eliminar Seleccionados ({selectedIds.length})
              </button>
            ) : (
              <span style={{ fontSize: '0.78rem', color: 'var(--status-proximo)', background: 'var(--bg-input)', padding: '0.4rem 0.6rem', borderRadius: '4px' }}>
                🔒 Requiere permisos para eliminar
              </span>
            )}
          </div>
        </div>
      )}

      {/* TABLA PRINCIPAL: REGISTRO DE ENTRADA DE CERTIFICADOS DE CALIBRACIÓN AL LSMCH */}
      <div className="table-responsive glass-card">
        <table className="custom-table" style={{ fontSize: '0.84rem' }}>
          <thead>
            <tr>
              <th style={{ width: '40px', textAlign: 'center' }}>
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={handleToggleSelectAll}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  title="Seleccionar / Deseleccionar Todo"
                />
              </th>
              <th style={{ width: '45px', textAlign: 'center' }}>No.</th>
              <th style={{ minWidth: '120px' }}>ID. INTERNA</th>
              <th style={{ minWidth: '220px' }}>NOMBRE DEL EQUIPO</th>
              <th style={{ minWidth: '120px' }}>FECHA DE RECEPCION</th>
              <th style={{ minWidth: '160px' }}>INFORME No. o CERTIFICADO No.</th>
              <th style={{ minWidth: '130px' }}>FECHA DE CALIBRACION</th>
              <th style={{ minWidth: '140px' }}>RECIBIDO POR</th>
              <th style={{ minWidth: '180px', textAlign: 'center' }}>Revision del certificado</th>
              <th style={{ textAlign: 'right', minWidth: '110px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginatedReports.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                  Sin registros de certificados de calibración. Haz clic en <strong>"Registrar Nuevo Informe / Certificado"</strong> para ingresar uno.
                </td>
              </tr>
            ) : (
              paginatedReports.map((report, idx) => {
                const isSelected = selectedIds.includes(report.id);
                const estado = report.revisionRt056?.estadoRevision || 'Pendiente';
                const isAceptado = estado === 'Aceptado';
                const isRechazado = estado === 'No Aceptado';

                return (
                  <tr key={report.id} style={{ background: isSelected ? 'rgba(239, 68, 68, 0.08)' : undefined }}>
                    <td style={{ textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectOne(report.id)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                    </td>
                    <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {startIndex + idx + 1}
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace' }}>
                      {report.internalId || 'N/A'}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {report.equipmentName || '#N/D'}
                      {report.noActivoUtp && report.noActivoUtp !== 'No Aplica' && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          Activo UTP: {report.noActivoUtp}
                        </div>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {report.fechaRecepcion || '-'}
                    </td>
                    <td style={{ fontWeight: 700, fontFamily: 'monospace', color: '#38bdf8' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                        <span style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '0.2rem 0.45rem', borderRadius: '4px', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
                          {report.certificateNo || 'Sin número'}
                        </span>
                        {report.fileData ? (
                          <button
                            type="button"
                            onClick={() => handleOpenCertPreview(report)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.3rem',
                              fontSize: '0.7rem',
                              background: 'rgba(14, 165, 233, 0.15)',
                              color: '#0284c7',
                              border: '1px solid rgba(14, 165, 233, 0.35)',
                              padding: '0.15rem 0.45rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontWeight: 700,
                            }}
                            title={`Ver archivo digital adjunto: ${report.fileName || 'PDF'}`}
                          >
                            <FileCheck size={11} /> Ver Certificado ({report.fileName?.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOC'})
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(report)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.67rem',
                              color: 'var(--text-muted)',
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                            title="Adjuntar certificado oficial en PDF o Imagen"
                          >
                            <Upload size={10} /> Adjuntar PDF
                          </button>
                        )}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {report.fechaCalibracion || '-'}
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {report.recibidoPor || '-'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => handleOpenReviewModal(report)}
                        className="btn"
                        style={{
                          fontSize: '0.78rem',
                          padding: '0.35rem 0.7rem',
                          borderRadius: '50px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          background: isAceptado
                            ? 'rgba(16, 185, 129, 0.18)'
                            : isRechazado
                            ? 'rgba(239, 68, 68, 0.18)'
                            : 'rgba(245, 158, 11, 0.18)',
                          color: isAceptado
                            ? '#10b981'
                            : isRechazado
                            ? '#ef4444'
                            : '#f59e0b',
                          border: `1px solid ${isAceptado ? 'rgba(16, 185, 129, 0.4)' : isRechazado ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.4)'}`,
                        }}
                        title="Ver o editar el formato oficial de revisión RT-LSMCH-056"
                      >
                        {isAceptado ? (
                          <>
                            <CheckCircle2 size={14} /> Formato RT-056 (Aceptado)
                          </>
                        ) : isRechazado ? (
                          <>
                            <XCircle size={14} /> Formato RT-056 (Rechazado)
                          </>
                        ) : (
                          <>
                            <AlertTriangle size={14} /> Formato RT-056 (Pendiente)
                          </>
                        )}
                        <ExternalLink size={12} style={{ opacity: 0.7 }} />
                      </button>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleViewResume(report.equipmentId)}
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.5rem' }}
                          title="Ver Hoja de Vida del Equipo"
                        >
                          <FileText size={14} />
                        </button>
                        {currentRole.canEdit && (
                          <button
                            onClick={() => handleOpenEditModal(report)}
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.5rem' }}
                            title="Editar Datos de Entrada"
                          >
                            <Edit size={14} />
                          </button>
                        )}
                        {currentRole.canEdit && (
                          <button
                            onClick={() => handleDeleteReport(report)}
                            className="btn btn-danger"
                            style={{ padding: '0.35rem 0.5rem' }}
                            title="Eliminar Registro de Certificado"
                          >
                            <Trash2 size={14} />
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

      {/* BARRA DE NAVEGACIÓN DE PAGINACIÓN */}
      <div
        className="glass-card"
        style={{
          padding: '0.85rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {totalItems > 0 ? (
            <>
              Mostrando <strong>{startIndex + 1}</strong> a <strong>{endIndex}</strong> de <strong>{totalItems}</strong> certificados registrados
            </>
          ) : (
            'Sin registros que mostrar'
          )}
        </div>

        {itemsPerPage !== 'ALL' && totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setCurrentPage(1)}
              disabled={validCurrentPage === 1}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.6rem', fontSize: '0.82rem', opacity: validCurrentPage === 1 ? 0.4 : 1, cursor: validCurrentPage === 1 ? 'not-allowed' : 'pointer' }}
              title="Primera página"
            >
              <ChevronsLeft size={16} />
            </button>

            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={validCurrentPage === 1}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.3rem', opacity: validCurrentPage === 1 ? 0.4 : 1, cursor: validCurrentPage === 1 ? 'not-allowed' : 'pointer' }}
              title="Página anterior"
            >
              <ChevronLeft size={16} /> Anterior
            </button>

            {/* Botones numéricos de página */}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((page) => {
                return page === 1 || page === totalPages || Math.abs(page - validCurrentPage) <= 2;
              })
              .map((page, index, arr) => {
                const prevPage = arr[index - 1];
                const hasGap = prevPage && page - prevPage > 1;
                return (
                  <React.Fragment key={page}>
                    {hasGap && <span style={{ color: 'var(--text-muted)', padding: '0 0.2rem' }}>...</span>}
                    <button
                      onClick={() => setCurrentPage(page)}
                      className={`btn ${validCurrentPage === page ? 'btn-primary' : 'btn-secondary'}`}
                      style={{
                        padding: '0.35rem 0.65rem',
                        fontSize: '0.82rem',
                        minWidth: '32px',
                        fontWeight: validCurrentPage === page ? 700 : 500,
                      }}
                    >
                      {page}
                    </button>
                  </React.Fragment>
                );
              })}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={validCurrentPage === totalPages}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.3rem', opacity: validCurrentPage === totalPages ? 0.4 : 1, cursor: validCurrentPage === totalPages ? 'not-allowed' : 'pointer' }}
              title="Página siguiente"
            >
              Siguiente <ChevronRight size={16} />
            </button>

            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={validCurrentPage === totalPages}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.6rem', fontSize: '0.82rem', opacity: validCurrentPage === totalPages ? 0.4 : 1, cursor: validCurrentPage === totalPages ? 'not-allowed' : 'pointer' }}
              title="Última página"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* MODAL 1: REGISTRAR / EDITAR ENTRADA DE CERTIFICADO */}
      {showEntryModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Award size={22} style={{ color: 'var(--accent)' }} />
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
                  {editingReport ? 'Editar Registro de Certificado de Calibración' : 'Registrar Nuevo Informe de Calibración'}
                </h3>
              </div>
              <button onClick={() => setShowEntryModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitEntry}>
              {/* Selector de Equipo del Inventario */}
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 700 }}>
                  Seleccionar Equipo de la Base de Datos del Inventario *
                </label>
                <select
                  className="form-select"
                  value={entryForm.equipmentId}
                  onChange={(e) => setEntryForm({ ...entryForm, equipmentId: e.target.value })}
                  required
                >
                  <option value="">-- Seleccionar Equipo del Inventario --</option>
                  {equipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      [{eq.code}] {eq.name} — Activo UTP: {eq.noActivoUtp || 'No Aplica'} ({eq.category || 'General'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Tarjeta de Resumen del Equipo Seleccionado */}
              {selectedEquipmentInForm && (
                <div
                  style={{
                    padding: '0.85rem 1rem',
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    borderRadius: '8px',
                    marginBottom: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '0.5rem',
                    fontSize: '0.82rem',
                  }}
                >
                  <div><strong>ID Interna:</strong> <span style={{ color: 'var(--accent)' }}>{selectedEquipmentInForm.code}</span></div>
                  <div><strong>Nombre:</strong> {selectedEquipmentInForm.name}</div>
                  <div><strong>No. Activo UTP:</strong> {selectedEquipmentInForm.noActivoUtp || 'No Aplica'}</div>
                  <div><strong>Marca / Modelo:</strong> {selectedEquipmentInForm.brand || selectedEquipmentInForm.fabricante || 'N/A'} / {selectedEquipmentInForm.model || 'N/A'}</div>
                  <div><strong>Periodo Calibración:</strong> {selectedEquipmentInForm.periodoCalibracion || 'Anual'}</div>
                  <div><strong>Última Calibración Actual:</strong> {selectedEquipmentInForm.lastCalibrationDate || 'Sin registro'}</div>
                </div>
              )}

              {/* Campos de Entrada */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700 }}>
                    Fecha de Recepción *
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={entryForm.fechaRecepcion}
                    onChange={(e) => setEntryForm({ ...entryForm, fechaRecepcion: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700 }}>
                    Informe No. o Certificado No. *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej: 03-SI-248-2023"
                    value={entryForm.certificateNo}
                    onChange={(e) => setEntryForm({ ...entryForm, certificateNo: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700 }}>
                    Fecha de Calibración *
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={entryForm.fechaCalibracion}
                    onChange={(e) => setEntryForm({ ...entryForm, fechaCalibracion: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700 }}>
                    Recibido Por *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Nombre del receptor (ej: Amir Atencio)"
                    value={entryForm.recibidoPor}
                    onChange={(e) => setEntryForm({ ...entryForm, recibidoPor: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Laboratorio o Proveedor Calibrador</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: CEI-LABM / METROLOGÍA & CALIBRACIÓN S.A."
                  value={entryForm.calibradoPor}
                  onChange={(e) => setEntryForm({ ...entryForm, calibradoPor: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Observaciones Iniciales (Opcional)</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Comentarios u observaciones de entrada del certificado..."
                  value={entryForm.observaciones}
                  onChange={(e) => setEntryForm({ ...entryForm, observaciones: e.target.value })}
                />
              </div>

              {/* SUBIDA DEL CERTIFICADO DE CALIBRACIÓN (PDF / IMAGEN) */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Paperclip size={14} color="#0ea5e9" /> Subir Certificado de Calibración Oficial (PDF / Imagen)
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    PDF, JPG, PNG (Hasta 15 MB)
                  </span>
                </label>

                {!entryForm.fileData ? (
                  <div
                    onClick={() => document.getElementById('certFileInput').click()}
                    style={{
                      border: '2px dashed rgba(14, 165, 233, 0.4)',
                      borderRadius: '8px',
                      padding: '1.25rem 1rem',
                      textAlign: 'center',
                      background: 'rgba(14, 165, 233, 0.03)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = '#0ea5e9'; e.currentTarget.style.background = 'rgba(14, 165, 233, 0.08)'; }}
                    onDragLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(14, 165, 233, 0.4)'; e.currentTarget.style.background = 'rgba(14, 165, 233, 0.03)'; }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.style.borderColor = 'rgba(14, 165, 233, 0.4)';
                      e.currentTarget.style.background = 'rgba(14, 165, 233, 0.03)';
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        const file = e.dataTransfer.files[0];
                        const fakeEvent = { target: { files: [file] } };
                        handleCertificateFileUpload(fakeEvent);
                      }
                    }}
                  >
                    <input
                      id="certFileInput"
                      type="file"
                      accept=".pdf,image/png,image/jpeg,image/jpg"
                      onChange={handleCertificateFileUpload}
                      style={{ display: 'none' }}
                    />
                    <Upload size={28} color="#0ea5e9" style={{ marginBottom: '0.4rem', opacity: 0.8 }} />
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Haz clic aquí o arrastra el certificado oficial de calibración
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      El archivo se relacionará automáticamente en la <strong>Hoja de Vida (RT-LSMCH-001)</strong> y ficha del equipo.
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 1rem',
                      background: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      borderRadius: '8px',
                      flexWrap: 'wrap',
                      gap: '0.75rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(14, 165, 233, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileCheck size={22} color="#0ea5e9" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          {entryForm.fileName || 'Certificado_Calibracion.pdf'}
                          <span style={{ fontSize: '0.68rem', padding: '0.1rem 0.35rem', background: '#0284c7', color: '#fff', borderRadius: '4px', fontWeight: 800 }}>
                            {entryForm.fileName?.toLowerCase().endsWith('.pdf') ? 'PDF' : 'IMAGEN'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {entryForm.fileSize || 'Adjunto'} &bull; Vinculado directamente a la Hoja de Vida
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenCertPreview({
                          fileData: entryForm.fileData,
                          fileName: entryForm.fileName,
                          fileType: entryForm.fileType,
                          certificateNo: entryForm.certificateNo || 'En registro',
                          equipmentName: selectedEquipmentInForm?.name || 'Equipo',
                          internalId: selectedEquipmentInForm?.code || 'Código',
                        })}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#0ea5e9' }}
                      >
                        <Eye size={13} /> Previsualizar
                      </button>
                      <button
                        type="button"
                        onClick={() => document.getElementById('certFileInput').click()}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
                      >
                        Cambiar
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveAttachedFile}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem', color: '#ef4444' }}
                        title="Quitar certificado adjunto"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mensaje de Actualización Automática en el Inventario */}
              <div
                style={{
                  padding: '0.85rem 1rem',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '8px',
                  marginBottom: '1.5rem',
                  fontSize: '0.83rem',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                }}
              >
                <CheckCircle2 size={20} style={{ color: 'var(--status-vigente)', flexShrink: 0 }} />
                <div>
                  <strong>Actualización Automática del Inventario:</strong> Al guardar, el número de certificado{' '}
                  <strong style={{ color: 'var(--accent)' }}>"{entryForm.certificateNo || '...'}"</strong> y la fecha de calibración{' '}
                  <strong style={{ color: 'var(--status-vigente)' }}>"{entryForm.fechaCalibracion || '...'}"</strong> se actualizarán inmediatamente en la ficha técnica del equipo en el Inventario, y se recalculará su fecha de próxima calibración.
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setShowEntryModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ fontWeight: 700 }}>
                  <Award size={18} /> Guardar y Actualizar Inventario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: FORMATO OFICIAL RT-LSMCH-056 (Revisión 01) - "REVISIÓN DEL CERTIFICADO DE CALIBRACIÓN" */}
      {showReviewModal && selectedReportForReview && reviewFormData && (
        <div className="modal-overlay">
          <div
            className="modal-content"
            style={{
              maxWidth: '920px',
              maxHeight: '92vh',
              overflowY: 'auto',
              background: '#0e1626',
              padding: '1.5rem',
              border: '1.5px solid var(--border-color-highlight)',
              color: '#f1f5f9',
            }}
          >
            {/* Barra Superior con Acciones Rápidas */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1.25rem',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={22} style={{ color: '#38bdf8' }} />
                <strong style={{ fontSize: '1.1rem' }}>Formato Técnico RT-LSMCH-056 (Revisión 01)</strong>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button onClick={handleMarkAllCumple} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                  <Check size={14} style={{ color: '#10b981' }} /> Marcar Todos CUMPLE
                </button>

                <button onClick={handlePrintReview} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                  <Printer size={14} /> Imprimir / PDF
                </button>

                <button onClick={() => setShowReviewModal(false)} className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem' }}>
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* BANNER DE ACCESO RÁPIDO AL CERTIFICADO OFICIAL ADJUNTO */}
            {selectedReportForReview?.fileData && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.65rem 1rem',
                  marginBottom: '1rem',
                  background: 'rgba(14, 165, 233, 0.12)',
                  border: '1px solid rgba(14, 165, 233, 0.35)',
                  borderRadius: '8px',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                  <FileCheck size={18} color="#0ea5e9" />
                  <span style={{ fontWeight: 600 }}>Certificado oficial digital adjunto:</span>
                  <span style={{ fontWeight: 700, color: '#0284c7' }}>
                    {selectedReportForReview.fileName || `Certificado-${selectedReportForReview.certificateNo}.pdf`}
                  </span>
                  {selectedReportForReview.fileSize && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({selectedReportForReview.fileSize})</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => handleOpenCertPreview(selectedReportForReview)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#0ea5e9', fontWeight: 600 }}
                  >
                    <Eye size={14} /> Abrir y Revisar Certificado
                  </button>
                  <a
                    href={selectedReportForReview.fileData}
                    download={selectedReportForReview.fileName || `Certificado-${selectedReportForReview.certificateNo}.pdf`}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <Download size={14} /> Descargar
                  </a>
                </div>
              </div>
            )}

            {/* CONTENEDOR DOCUMENTO OFICIAL RT-LSMCH-056 */}
            <div
              id="printable-rt056-document"
              style={{
                background: '#ffffff',
                color: '#111827',
                padding: '1.75rem',
                borderRadius: '8px',
                fontFamily: 'Arial, sans-serif',
                boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
              }}
            >
              {/* ENCABEZADO OFICIAL REVISIÓN DEL CERTIFICADO DE CALIBRACIÓN */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', marginBottom: '0.5rem' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '22%', border: '1.5px solid #000', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                      <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                      <div style={{ fontSize: '0.62rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase', color: '#000' }}>
                        UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
                      </div>
                    </td>
                    <td style={{ width: '56%', border: '1.5px solid #000', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#000' }}>
                        LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 'bold', marginTop: '0.15rem', color: '#000' }}>
                        REGISTROS TÉCNICOS
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 'bold', marginTop: '0.1rem', color: '#000' }}>
                        RT-LSMCH-056
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 'bold', marginTop: '0.1rem', color: '#000' }}>
                        Revisión 01
                      </div>
                    </td>
                    <td style={{ width: '22%', border: '1.5px solid #000', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                      <div style={{ fontWeight: 'bold', fontSize: '1.15rem', color: '#b91c1c' }}>LSMCH</div>
                      <div style={{ fontSize: '0.62rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                      <div style={{ fontSize: '0.58rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                      <div style={{ fontSize: '0.62rem', fontWeight: 'bold', marginTop: '0.2rem', borderTop: '1px solid #000', paddingTop: '0.2rem', color: '#000' }}>
                        LABORATORIO DE SUELOS Y MATERIALES
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan="3" style={{ border: '1.5px solid #000', background: '#f3f4f6', textAlign: 'center', padding: '0.45rem', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'uppercase', color: '#000', letterSpacing: '0.04em' }}>
                      REVISIÓN DEL CERTIFICADO DE CALIBRACIÓN
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* CAMPOS SUPERIORES DE IDENTIFICACIÓN */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', padding: '0.6rem 0.2rem', fontSize: '0.9rem', color: '#000', fontWeight: 'bold' }}>
                <div style={{ flex: '1 1 280px', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>No. de Certificado:</span>
                  <span style={{ borderBottom: '1px solid #000', flex: 1, padding: '0 0.4rem', fontWeight: 700, color: '#0369a1' }}>
                    {selectedReportForReview.certificateNo || 'Sin número'}
                  </span>
                </div>
                <div style={{ flex: '1 1 320px', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>Equipo:</span>
                  <span style={{ borderBottom: '1px solid #000', flex: 1, padding: '0 0.4rem', fontWeight: 600 }}>
                    {selectedReportForReview.equipmentName || 'Sin nombre'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', padding: '0.3rem 0 0.8rem 0', fontSize: '0.9rem', color: '#000', fontWeight: 'bold' }}>
                <div style={{ width: '380px', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>ID. LSMCH-:</span>
                  <span style={{ borderBottom: '1px solid #000', flex: 1, padding: '0 0.4rem', textAlign: 'center', fontWeight: 700, color: '#b91c1c' }}>
                    {selectedReportForReview.internalId || 'N/A'}
                  </span>
                </div>
              </div>

              {/* SECCIÓN 1: REQUISITOS GENERALES */}
              <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.88rem', margin: '0.75rem 0 0.4rem 0', color: '#000', textTransform: 'uppercase' }}>
                REQUISITOS GENERALES
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', marginBottom: '1.25rem', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ background: '#e5e7eb' }}>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '55%' }}>DESCRIPCIÓN</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>CUMPLE</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>NO CUMPLE</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>NO APLICA</th>
                  </tr>
                </thead>
                <tbody>
                  {REQ_GENERALES_ITEMS.map((item) => {
                    const currentVal = reviewFormData.reqGenerales?.[item.key] || 'CUMPLE';
                    return (
                      <tr key={item.key}>
                        <td style={{ border: '1px solid #000', padding: '0.35rem 0.6rem', fontWeight: 600 }}>
                          <strong>{item.literal}.</strong> {item.label}
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqGenerales: { ...reviewFormData.reqGenerales, [item.key]: 'CUMPLE' },
                              })
                            }
                            style={{
                              background: currentVal === 'CUMPLE' ? '#10b981' : '#f3f4f6',
                              color: currentVal === 'CUMPLE' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.2rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'CUMPLE' ? '✓ CUMPLE' : 'Cumple'}
                          </button>
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqGenerales: { ...reviewFormData.reqGenerales, [item.key]: 'NO CUMPLE' },
                              })
                            }
                            style={{
                              background: currentVal === 'NO CUMPLE' ? '#ef4444' : '#f3f4f6',
                              color: currentVal === 'NO CUMPLE' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.2rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'NO CUMPLE' ? '✗ NO CUMPLE' : 'No Cumple'}
                          </button>
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqGenerales: { ...reviewFormData.reqGenerales, [item.key]: 'NO APLICA' },
                              })
                            }
                            style={{
                              background: currentVal === 'NO APLICA' ? '#6b7280' : '#f3f4f6',
                              color: currentVal === 'NO APLICA' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.2rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'NO APLICA' ? '— NO APLICA' : 'No Aplica'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* SECCIÓN 2: REQUISITOS ISO/IEC 17025:2017, Numeral 7.8.2.1 (REQUISITOS COMUNES) */}
              <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.88rem', margin: '0.75rem 0 0.4rem 0', color: '#000', textTransform: 'uppercase' }}>
                REQUISITOS ISO/IEC 17025:2017, Numeral 7.8.2.1 (REQUISITOS COMUNES)
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', marginBottom: '1.25rem', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ background: '#e5e7eb' }}>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '55%' }}>LITERAL</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>CUMPLE</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>NO CUMPLE</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>NO APLICA</th>
                  </tr>
                </thead>
                <tbody>
                  {REQ_ISO_COMUNES_ITEMS.map((item) => {
                    const currentVal = reviewFormData.reqIsoComunes?.[item.key] || 'CUMPLE';
                    return (
                      <tr key={item.key}>
                        <td style={{ border: '1px solid #000', padding: '0.3rem 0.6rem', fontWeight: 600 }}>
                          <strong>{item.literal}.</strong> {item.label}
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.2rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqIsoComunes: { ...reviewFormData.reqIsoComunes, [item.key]: 'CUMPLE' },
                              })
                            }
                            style={{
                              background: currentVal === 'CUMPLE' ? '#10b981' : '#f3f4f6',
                              color: currentVal === 'CUMPLE' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.18rem 0.4rem',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'CUMPLE' ? '✓ CUMPLE' : 'Cumple'}
                          </button>
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.2rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqIsoComunes: { ...reviewFormData.reqIsoComunes, [item.key]: 'NO CUMPLE' },
                              })
                            }
                            style={{
                              background: currentVal === 'NO CUMPLE' ? '#ef4444' : '#f3f4f6',
                              color: currentVal === 'NO CUMPLE' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.18rem 0.4rem',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'NO CUMPLE' ? '✗ NO CUMPLE' : 'No Cumple'}
                          </button>
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.2rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqIsoComunes: { ...reviewFormData.reqIsoComunes, [item.key]: 'NO APLICA' },
                              })
                            }
                            style={{
                              background: currentVal === 'NO APLICA' ? '#6b7280' : '#f3f4f6',
                              color: currentVal === 'NO APLICA' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.18rem 0.4rem',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'NO APLICA' ? '— NO APLICA' : 'No Aplica'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* SECCIÓN 3: REQUISITOS ISO/IEC 17025:2017, Numeral 7.8.4.1 (REQUISITOS ESPECÍFICOS) */}
              <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.88rem', margin: '0.75rem 0 0.4rem 0', color: '#000', textTransform: 'uppercase' }}>
                REQUISITOS ISO/IEC 17025:2017, Numeral 7.8.4.1 (REQUISITOS ESPECÍFICOS)
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', marginBottom: '1rem', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ background: '#e5e7eb' }}>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '55%' }}>LITERAL</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>CUMPLE</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>NO CUMPLE</th>
                    <th style={{ border: '1.5px solid #000', padding: '0.4rem', textAlign: 'center', width: '15%' }}>NO APLICA</th>
                  </tr>
                </thead>
                <tbody>
                  {REQ_ISO_ESPECIFICOS_ITEMS.map((item) => {
                    const currentVal = reviewFormData.reqIsoEspecificos?.[item.key] || 'CUMPLE';
                    return (
                      <tr key={item.key}>
                        <td style={{ border: '1px solid #000', padding: '0.35rem 0.6rem', fontWeight: 600 }}>
                          <strong>{item.literal}.</strong> {item.label}
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqIsoEspecificos: { ...reviewFormData.reqIsoEspecificos, [item.key]: 'CUMPLE' },
                              })
                            }
                            style={{
                              background: currentVal === 'CUMPLE' ? '#10b981' : '#f3f4f6',
                              color: currentVal === 'CUMPLE' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.2rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'CUMPLE' ? '✓ CUMPLE' : 'Cumple'}
                          </button>
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqIsoEspecificos: { ...reviewFormData.reqIsoEspecificos, [item.key]: 'NO CUMPLE' },
                              })
                            }
                            style={{
                              background: currentVal === 'NO CUMPLE' ? '#ef4444' : '#f3f4f6',
                              color: currentVal === 'NO CUMPLE' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.2rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'NO CUMPLE' ? '✗ NO CUMPLE' : 'No Cumple'}
                          </button>
                        </td>
                        <td style={{ border: '1px solid #000', textAlign: 'center', padding: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewFormData({
                                ...reviewFormData,
                                reqIsoEspecificos: { ...reviewFormData.reqIsoEspecificos, [item.key]: 'NO APLICA' },
                              })
                            }
                            style={{
                              background: currentVal === 'NO APLICA' ? '#6b7280' : '#f3f4f6',
                              color: currentVal === 'NO APLICA' ? '#fff' : '#4b5563',
                              border: '1px solid #9ca3af',
                              borderRadius: '4px',
                              padding: '0.2rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              width: '90%',
                            }}
                          >
                            {currentVal === 'NO APLICA' ? '— NO APLICA' : 'No Aplica'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* OBSERVACIONES */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ fontWeight: 'bold', fontSize: '0.88rem', marginBottom: '0.35rem', color: '#000' }}>
                  OBSERVACIONES:
                </div>
                <textarea
                  rows={3}
                  value={reviewFormData.observaciones}
                  onChange={(e) => setReviewFormData({ ...reviewFormData, observaciones: e.target.value })}
                  placeholder="Escriba las observaciones del certificado de calibración..."
                  style={{
                    width: '100%',
                    border: '1px solid #9ca3af',
                    borderRadius: '4px',
                    padding: '0.5rem',
                    fontSize: '0.85rem',
                    fontFamily: 'inherit',
                    color: '#000',
                    background: '#fafafa',
                  }}
                />
              </div>

              {/* CONTROL INTERNO */}
              <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.88rem', margin: '0.75rem 0 0.4rem 0', color: '#000', textTransform: 'uppercase' }}>
                CONTROL INTERNO
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '35%', border: '1.5px solid #000', padding: '0.5rem 0.75rem', fontWeight: 'bold', background: '#f9fafb' }}>
                      SE ACEPTA EL CERTIFICADO
                    </td>
                    <td style={{ width: '65%', border: '1.5px solid #000', padding: '0.5rem 0.75rem' }}>
                      <select
                        value={reviewFormData.seAceptaCertificado}
                        onChange={(e) =>
                          setReviewFormData({
                            ...reviewFormData,
                            seAceptaCertificado: e.target.value,
                            estadoRevision: e.target.value === 'SÍ' ? 'Aceptado' : 'No Aceptado',
                          })
                        }
                        style={{
                          width: '100%',
                          padding: '0.4rem',
                          border: '1px solid #9ca3af',
                          borderRadius: '4px',
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          color: reviewFormData.seAceptaCertificado === 'SÍ' ? '#047857' : '#b91c1c',
                          background: '#fff',
                        }}
                      >
                        <option value="SÍ">SÍ — Se Acepta el Certificado Conforme a Criterios</option>
                        <option value="NO">NO — Se Rechaza el Certificado (No Conforme)</option>
                      </select>
                    </td>
                  </tr>

                  <tr>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem', fontWeight: 'bold', background: '#f9fafb' }}>
                      ACCIÓN A TOMAR
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem' }}>
                      <input
                        type="text"
                        value={reviewFormData.accionATomar}
                        onChange={(e) => setReviewFormData({ ...reviewFormData, accionATomar: e.target.value })}
                        placeholder="Acción metrológica o administrativa a tomar..."
                        style={{ width: '100%', padding: '0.4rem', border: '1px solid #9ca3af', borderRadius: '4px', fontSize: '0.85rem' }}
                      />
                    </td>
                  </tr>

                  <tr>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem', fontWeight: 'bold', background: '#f9fafb' }}>
                      REVISADO POR:
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem' }}>
                      <input
                        type="text"
                        value={reviewFormData.revisadoPor}
                        onChange={(e) => setReviewFormData({ ...reviewFormData, revisadoPor: e.target.value })}
                        style={{ width: '100%', padding: '0.4rem', border: '1px solid #9ca3af', borderRadius: '4px', fontSize: '0.85rem' }}
                      />
                    </td>
                  </tr>

                  <tr>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem', fontWeight: 'bold', background: '#f9fafb' }}>
                      FECHA DE REVISIÓN:
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem' }}>
                      <input
                        type="date"
                        value={reviewFormData.fechaRevision}
                        onChange={(e) => setReviewFormData({ ...reviewFormData, fechaRevision: e.target.value })}
                        style={{ width: '100%', padding: '0.4rem', border: '1px solid #9ca3af', borderRadius: '4px', fontSize: '0.85rem' }}
                      />
                    </td>
                  </tr>

                  <tr>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem', fontWeight: 'bold', background: '#f9fafb' }}>
                      APROBADO POR:
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem' }}>
                      <input
                        type="text"
                        value={reviewFormData.aprobadoPor}
                        onChange={(e) => setReviewFormData({ ...reviewFormData, aprobadoPor: e.target.value })}
                        style={{ width: '100%', padding: '0.4rem', border: '1px solid #9ca3af', borderRadius: '4px', fontSize: '0.85rem' }}
                      />
                    </td>
                  </tr>

                  <tr>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem', fontWeight: 'bold', background: '#f9fafb' }}>
                      FECHA:
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '0.5rem 0.75rem' }}>
                      <input
                        type="date"
                        value={reviewFormData.fechaAprobacion}
                        onChange={(e) => setReviewFormData({ ...reviewFormData, fechaAprobacion: e.target.value })}
                        style={{ width: '100%', padding: '0.4rem', border: '1px solid #9ca3af', borderRadius: '4px', fontSize: '0.85rem' }}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>

              <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#6b7280', borderTop: '1px dashed #d1d5db', paddingTop: '0.5rem' }}>
                UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ (LSMCH) — REGISTRO TÉCNICO RT-LSMCH-056 REVISIÓN 01
              </div>
            </div>

            {/* BOTONES INFERIORES MODAL */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button type="button" onClick={() => setShowReviewModal(false)} className="btn btn-secondary">
                Cerrar
              </button>
              <button type="button" onClick={handleSaveReview} className="btn btn-primary" style={{ fontWeight: 700 }}>
                <CheckCircle2 size={18} /> Guardar Revisión RT-LSMCH-056
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA VER EL CERTIFICADO DIGITAL ADJUNTO (PDF / IMAGEN) */}
      {showCertPreviewModal && previewCertData && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCertPreviewModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            className="glass-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '95vw',
              maxWidth: '1000px',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              background: '#1e293b',
              color: '#f8fafc',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              overflow: 'hidden',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1.25rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                background: '#0f172a',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <FileCheck size={22} color="#38bdf8" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    Certificado de Calibración No. {previewCertData.certificateNo || 'S/N'}
                    <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
                      {previewCertData.fileType?.includes('pdf') || previewCertData.fileName?.toLowerCase().endsWith('.pdf') ? 'PDF' : 'IMAGEN'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                    {previewCertData.equipmentName ? `${previewCertData.equipmentName} (${previewCertData.internalId || ''})` : previewCertData.fileName || ''}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <a
                  href={previewCertData.fileData}
                  download={previewCertData.fileName || `Certificado_${previewCertData.certificateNo || 'calibracion'}.pdf`}
                  className="btn btn-secondary"
                  style={{
                    fontSize: '0.8rem',
                    padding: '0.35rem 0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    color: '#f8fafc',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                  title="Descargar archivo en su equipo"
                >
                  <Download size={14} /> Descargar
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const win = window.open();
                    if (win) {
                      win.document.write(
                        `<iframe src="${previewCertData.fileData}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`
                      );
                    }
                  }}
                  className="btn btn-secondary"
                  style={{
                    fontSize: '0.8rem',
                    padding: '0.35rem 0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    color: '#f8fafc',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                  title="Abrir en pestaña completa"
                >
                  <ExternalLink size={14} /> Abrir Pestaña
                </button>
                <button
                  type="button"
                  onClick={() => setShowCertPreviewModal(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    padding: '0.25rem',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, padding: '0.5rem', background: '#0b1120', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '500px', maxHeight: '78vh', overflow: 'auto' }}>
              {previewCertData.fileType?.includes('pdf') || previewCertData.fileData?.startsWith('data:application/pdf') || previewCertData.fileName?.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewCertData.fileData}
                  title={`Certificado ${previewCertData.certificateNo}`}
                  style={{ width: '100%', height: '75vh', border: 'none', borderRadius: '6px' }}
                />
              ) : (
                <img
                  src={previewCertData.fileData}
                  alt={`Certificado ${previewCertData.certificateNo}`}
                  style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: '6px' }}
                />
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.65rem 1.25rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                background: '#0f172a',
                fontSize: '0.78rem',
                color: '#94a3b8',
              }}
            >
              <div>
                Documento respaldado en base64 &bull; Vinculado a Hoja de Vida <strong>RT-LSMCH-001</strong>
              </div>
              <button
                type="button"
                onClick={() => setShowCertPreviewModal(false)}
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem' }}
              >
                Cerrar Visor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalibrationReportsModule;
