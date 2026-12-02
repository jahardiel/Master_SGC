import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import * as XLSX from 'xlsx';
import { SgcDocumentViewer } from './SgcDocumentViewer';
import { SgcCsvImportModal } from './SgcCsvImportModal';
import {
  FileText,
  Search,
  Plus,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink,
  Upload,
  Paperclip,
  History,
  ShieldCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  AlertOctagon,
  FileCheck,
  Layers,
  BookOpen,
  FolderOpen,
  ArrowRight,
  Tag,
  Check,
  X,
  FileCode,
  Calculator,
  Briefcase,
  Microscope,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';

/**
 * Limpia prefijos redundantes del tipo de documento para mostrar estrictamente el nombre oficial.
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

export const SgcDocumentsModule = () => {
  const {
    sgcDocuments = [],
    setSgcDocuments,
    sgcDocumentTypes = {},
    SGC_DOCUMENT_TYPES = {},
    addSgcDocumentType,
    deleteSgcDocumentType,
    addSgcDocument,
    updateSgcDocument,
    deleteSgcDocument,
    deleteMultipleSgcDocuments,
    addDocumentRevision,
    resetSgcDocuments,
    importSgcDocuments,
    currentRole = { canEdit: true },
    setActiveSystemModule,
  } = useApp();

  // Diccionario consolidado de tipos de documentos
  const activeTypes = Object.keys(sgcDocumentTypes || {}).length > 0 ? sgcDocumentTypes : SGC_DOCUMENT_TYPES;

  const [activeTab, setActiveTab] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterFormat, setFilterFormat] = useState('ALL');

  // Paginación: 10 renglones por defecto y selector de renglones
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Selección múltiple para borrado en lote
  const [selectedIds, setSelectedIds] = useState([]);

  // Modales
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);

  const [showCreateTypeModal, setShowCreateTypeModal] = useState(false);
  const [newTypeData, setNewTypeData] = useState({
    code: '',
    label: '',
    prefix: '',
    color: '#0284c7',
  });

  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [selectedDocForRevision, setSelectedDocForRevision] = useState(null);

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedDocForHistory, setSelectedDocForHistory] = useState(null);

  const [showViewerModal, setShowViewerModal] = useState(false);
  const [previewDocData, setPreviewDocData] = useState(null);

  const [showPrintableMasterList, setShowPrintableMasterList] = useState(false);
  const [showImportCsvModal, setShowImportCsvModal] = useState(false);

  // Formulario de creación / edición de documento (10 columnas oficiales de DG-LSMCH-019)
  const [formData, setFormData] = useState({
    tipoDocReg: 'FA',
    type: 'DG',
    code: '',
    title: '',
    status: 'V',
    fechaEmisionInicial: new Date().toISOString().split('T')[0],
    fechaAprobacion: new Date().toISOString().split('T')[0],
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: '',
    fileSize: '',
    fileData: '',
    fileType: '',
    description: '',
    initialReason: 'Emisión oficial inicial en el SGC conforme a DG-LSMCH-019.',
  });

  // Formulario para nueva versión (Control de Cambios Cláusula 8.3)
  const [revisionFormData, setRevisionFormData] = useState({
    newRevision: '',
    newVersion: '---',
    fechaAprobacion: new Date().toISOString().split('T')[0],
    proximaRevision: '5 años o hasta su nueva actualización',
    changeReason: '',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: '',
    fileSize: '',
    fileData: '',
    fileType: '',
  });

  // Manejador de subida de archivos (PDF, Word, Excel)
  const handleFileUpload = (e, isRevision = false) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      alert('El archivo supera el límite permitido de 20 MB.');
      return;
    }

    const formatBytes = (bytes) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const nameLower = file.name.toLowerCase();
    let detectedFormat = 'PDF';
    if (nameLower.endsWith('.docx') || nameLower.endsWith('.doc')) detectedFormat = 'DOCX';
    else if (nameLower.endsWith('.xlsx') || nameLower.endsWith('.xls')) detectedFormat = 'XLSX';

    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = evt.target.result;
      if (isRevision) {
        setRevisionFormData((prev) => ({
          ...prev,
          fileData: dataUrl,
          fileName: file.name,
          fileSize: formatBytes(file.size),
          fileType: file.type || 'application/octet-stream',
          format: detectedFormat,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          fileData: dataUrl,
          fileName: file.name,
          fileSize: formatBytes(file.size),
          fileType: file.type || 'application/octet-stream',
          format: detectedFormat,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Abrir modal de creación de documento
  const handleOpenCreateModal = () => {
    setEditingDocument(null);
    const defaultType = activeTab !== 'ALL' && activeTypes[activeTab] ? activeTab : 'DG';
    const typeMeta = activeTypes[defaultType] || { prefix: `${defaultType}-LSMCH` };
    const count = sgcDocuments.filter((d) => d.type === defaultType).length + 1;
    const suggestedCode = `${typeMeta.prefix}-${String(count).padStart(3, '0')}`;

    setFormData({
      tipoDocReg: 'FA',
      type: defaultType,
      code: suggestedCode,
      title: '',
      status: 'V',
      fechaEmisionInicial: new Date().toISOString().split('T')[0],
      fechaAprobacion: new Date().toISOString().split('T')[0],
      revision: '01',
      version: '---',
      proximaRevision: '5 años o hasta su nueva actualización',
      responsable: 'LSMCH',
      format: defaultType === 'HC' ? 'XLSX' : 'DOCX',
      fileName: '',
      fileSize: '',
      fileData: '',
      fileType: '',
      description: '',
      initialReason: 'Emisión oficial inicial en el SGC conforme a DG-LSMCH-019.',
    });
    setShowCreateModal(true);
  };

  // Cambiar tipo en el formulario y recalcular código sugerido
  const handleTypeChange = (selectedType) => {
    if (selectedType === '__NEW__') {
      setShowCreateTypeModal(true);
      return;
    }
    const typeMeta = activeTypes[selectedType] || { prefix: `${selectedType}-LSMCH` };
    const count = sgcDocuments.filter((d) => d.type === selectedType).length + 1;
    const suggestedCode = `${typeMeta.prefix}-${String(count).padStart(3, '0')}`;

    setFormData((prev) => ({
      ...prev,
      type: selectedType,
      code: suggestedCode,
      format: selectedType === 'HC' ? 'XLSX' : prev.format,
    }));
  };

  // Guardar nuevo tipo de documento ("DAME LA OPCION DE CREAR")
  const handleCreateNewType = (e) => {
    e.preventDefault();
    const code = (newTypeData.code || '').trim().toUpperCase();
    if (!code) {
      alert('Por favor ingrese el código del tipo (ej. DE, PR, GU, etc.).');
      return;
    }
    const label = newTypeData.label.trim() || `Documentos ${code}`;
    const prefix = (newTypeData.prefix.trim() || `${code}-LSMCH`).toUpperCase();

    if (addSgcDocumentType) {
      addSgcDocumentType({
        code,
        label,
        prefix,
        color: newTypeData.color || '#0284c7',
      });
    }

    setShowCreateTypeModal(false);
    setNewTypeData({ code: '', label: '', prefix: '', color: '#0284c7' });
    setActiveTab(code);

    // Si el modal de documento estaba abierto, seleccionarlo
    if (showCreateModal) {
      setFormData((prev) => ({
        ...prev,
        type: code,
        code: `${prefix}-001`,
      }));
    }
  };

  // Abrir modal de edición
  const handleOpenEditModal = (doc) => {
    setEditingDocument(doc);
    setFormData({
      tipoDocReg: doc.tipoDocReg || 'FA',
      type: doc.type || 'DG',
      code: doc.code || '',
      title: doc.title || '',
      status: doc.status || 'V',
      fechaEmisionInicial: doc.fechaEmisionInicial || doc.effectiveDate || '',
      fechaAprobacion: doc.fechaAprobacion || doc.effectiveDate || '',
      revision: doc.revision || '01',
      version: doc.version || '---',
      proximaRevision: doc.proximaRevision || '5 años o hasta su nueva actualización',
      responsable: doc.responsable || 'LSMCH',
      format: doc.format || 'DOCX',
      fileName: doc.fileName || '',
      fileSize: doc.fileSize || '',
      fileData: doc.fileData || '',
      fileType: doc.fileType || '',
      description: doc.description || '',
      initialReason: '',
    });
    setShowCreateModal(true);
  };

  // Abrir modal de nueva revisión / control de cambios
  const handleOpenRevisionModal = (doc) => {
    setSelectedDocForRevision(doc);
    const curRevNum = parseInt(doc.revision, 10);
    const nextRev = !isNaN(curRevNum) ? String(curRevNum + 1).padStart(2, '0') : `${doc.revision}-B`;

    setRevisionFormData({
      newRevision: nextRev,
      newVersion: doc.version || '---',
      fechaAprobacion: new Date().toISOString().split('T')[0],
      proximaRevision: '5 años o hasta su nueva actualización',
      changeReason: '',
      responsable: doc.responsable || 'LSMCH',
      format: doc.format || 'DOCX',
      fileName: '',
      fileSize: '',
      fileData: '',
      fileType: '',
    });
    setShowRevisionModal(true);
  };

  // Abrir modal de visor
  const handleOpenViewer = (doc) => {
    setPreviewDocData(doc);
    setShowViewerModal(true);
  };

  // Abrir modal de historial
  const handleOpenHistory = (doc) => {
    setSelectedDocForHistory(doc);
    setShowHistoryModal(true);
  };

  // Guardar documento (crear o editar)
  const handleSubmitDocument = (e) => {
    e.preventDefault();
    if (!formData.code.trim()) {
      alert('Por favor ingrese la codificación oficial del documento.');
      return;
    }
    if (!formData.title.trim()) {
      alert('Por favor ingrese la identificación (título) del documento.');
      return;
    }

    const typeMeta = activeTypes[formData.type] || { label: formData.type };

    if (editingDocument) {
      updateSgcDocument(editingDocument.id, {
        tipoDocReg: formData.tipoDocReg.trim(),
        type: formData.type,
        typeName: typeMeta.label,
        code: formData.code.trim(),
        title: formData.title.trim(),
        status: formData.status,
        fechaEmisionInicial: formData.fechaEmisionInicial,
        fechaAprobacion: formData.fechaAprobacion,
        revision: formData.revision.trim(),
        version: formData.version.trim(),
        proximaRevision: formData.proximaRevision.trim(),
        responsable: formData.responsable.trim(),
        format: formData.format,
        fileName: formData.fileName,
        fileSize: formData.fileSize,
        fileData: formData.fileData,
        fileType: formData.fileType,
        description: formData.description.trim(),
      });
    } else {
      addSgcDocument({
        ...formData,
        typeName: typeMeta.label,
      });
    }

    setShowCreateModal(false);
  };

  // Guardar nueva versión
  const handleSubmitRevision = (e) => {
    e.preventDefault();
    if (!selectedDocForRevision) return;
    if (!revisionFormData.newRevision.trim()) {
      alert('Por favor especifique el nuevo número de revisión.');
      return;
    }
    if (!revisionFormData.changeReason.trim()) {
      alert('Por favor detalle el motivo o justificación del cambio para control de cambios según ISO 17025 Cláusula 8.3.');
      return;
    }

    addDocumentRevision(selectedDocForRevision.id, revisionFormData);
    setShowRevisionModal(false);
    setSelectedDocForRevision(null);
  };

  // Borrado individual
  const handleDeleteDoc = (id, code) => {
    if (confirm(`¿Estás seguro de eliminar el documento ${code} de la Lista Maestra?`)) {
      deleteSgcDocument(id);
      setSelectedIds((prev) => prev.filter((i) => i !== id));
    }
  };

  // Borrado múltiple
  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`¿Estás seguro de eliminar los ${selectedIds.length} documentos seleccionados de la Lista Maestra?`)) {
      deleteMultipleSgcDocuments(selectedIds);
      setSelectedIds([]);
    }
  };

  // Exportar a Excel con las 10 columnas oficiales de DG-LSMCH-019
  const handleExportToExcel = () => {
    const dataToExport = filteredDocuments.map((doc, idx) => ({
      'No.': idx + 1,
      'Tipo de documento o registro 1': doc.tipoDocReg || 'FA',
      'Identificación del documento o registro': cleanDocumentTitle(doc.title),
      'Codificación (si aplica)': doc.code,
      'Estatus de la documentación 2': doc.status === 'V' || doc.status === 'Vigente' ? 'V' : doc.status === 'PA' ? 'PA' : 'A',
      'Fecha o año inicial de emisión': doc.fechaEmisionInicial || doc.effectiveDate || '',
      'Fecha de aprobación vigente': doc.fechaAprobacion || doc.effectiveDate || '',
      'No. de revisión vigente': doc.revision || '01',
      'No. de versión vigente': doc.version || '---',
      'Próxima revisión 3': doc.proximaRevision || '5 años o hasta su nueva actualización',
      'Responsable de su emisión 4': doc.responsable || 'LSMCH',
      'Formato de archivo': doc.format,
      'Nombre de Archivo Adjunto': doc.fileName || 'Físico en Archivo',
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'DG-LSMCH-019');
    XLSX.writeFile(wb, `Lista_Maestra_Documentos_LSMCH_DG-019_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Filtrado de documentos
  const filteredDocuments = sgcDocuments.filter((doc) => {
    // Pestaña por tipo
    if (activeTab !== 'ALL' && doc.type !== activeTab) {
      return false;
    }

    // Filtro por estatus
    if (filterStatus !== 'ALL') {
      const docSt = doc.status === 'Vigente' ? 'V' : doc.status === 'Obsoleto' ? 'A' : doc.status;
      if (docSt !== filterStatus) return false;
    }

    // Filtro por formato
    if (filterFormat !== 'ALL' && doc.format !== filterFormat) return false;

    // Búsqueda por término
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const code = (doc.code || '').toLowerCase();
      const title = (doc.title || '').toLowerCase();
      const resp = (doc.responsable || '').toLowerCase();
      const desc = (doc.description || '').toLowerCase();
      if (!code.includes(term) && !title.includes(term) && !resp.includes(term) && !desc.includes(term)) {
        return false;
      }
    }

    return true;
  });

  // Ordenar correlativamente por código
  filteredDocuments.sort((a, b) => (a.code || '').localeCompare(b.code || ''));

  // Métricas de estado
  const totalDocs = sgcDocuments.length;
  const vigentesDocs = sgcDocuments.filter((d) => d.status === 'V' || d.status === 'Vigente').length;
  const pendientesDocs = sgcDocuments.filter((d) => d.status === 'PA' || d.status === 'En Revisión').length;
  const anuladosDocs = sgcDocuments.filter((d) => d.status === 'A' || d.status === 'Obsoleto').length;
  const hojasCalculoDocs = sgcDocuments.filter((d) => d.type === 'HC').length;
  const tecnicosDocs = sgcDocuments.filter((d) => ['DT', 'MI', 'RT'].includes(d.type)).length;

  // Paginación
  const totalPages = itemsPerPage === 'ALL' ? 1 : Math.ceil(filteredDocuments.length / itemsPerPage);
  const effectiveCurrentPage = Math.min(Math.max(currentPage, 1), totalPages || 1);
  const startIndex = itemsPerPage === 'ALL' ? 0 : (effectiveCurrentPage - 1) * itemsPerPage;
  const paginatedDocuments = itemsPerPage === 'ALL' ? filteredDocuments : filteredDocuments.slice(startIndex, startIndex + itemsPerPage);

  const isAllSelected = paginatedDocuments.length > 0 && paginatedDocuments.every((d) => selectedIds.includes(d.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      const currentIds = new Set(paginatedDocuments.map((d) => d.id));
      setSelectedIds((prev) => prev.filter((id) => !currentIds.has(id)));
    } else {
      const newIds = new Set([...selectedIds, ...paginatedDocuments.map((d) => d.id)]);
      setSelectedIds(Array.from(newIds));
    }
  };

  const handleToggleSelectOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '3rem' }}>
      {/* =========================================================================
          ENCABEZADO INSTITUCIONAL DEL MÓDULO SGC (DG-LSMCH-019)
          ========================================================================= */}
      <div
        className="glass-card"
        style={{
          padding: '1.75rem 2rem',
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.15), rgba(139, 92, 246, 0.08))',
          border: '1px solid rgba(2, 132, 199, 0.3)',
          borderRadius: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#0284c7', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Building2 size={18} /> UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — CR. CHIRIQUÍ
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 900, margin: '0.3rem 0 0.4rem 0', color: 'var(--text-primary)' }}>
              MÓDULO DE DOCUMENTOS DEL SGC (LISTA MAESTRA)
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: 'rgba(2, 132, 199, 0.2)', color: '#0284c7', fontWeight: 800 }}>
                📋 DG-LSMCH-019 (Revisión 02)
              </span>
              <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', fontWeight: 800 }}>
                ⚖️ ISO/IEC 17025:2017 &bull; Cláusula 8.3
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                Control de Documentos Internos y Externos
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowPrintableMasterList(true)}
              className="btn btn-secondary"
              style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              title="Ver formato oficial DG-LSMCH-019 para auditoría"
            >
              <Printer size={16} /> Lista Maestra Oficial (PDF)
            </button>

            <button
              onClick={handleExportToExcel}
              className="btn btn-secondary"
              style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              title="Exportar archivo Excel (.xlsx)"
            >
              <FileSpreadsheet size={16} color="#10b981" /> Exportar Excel
            </button>

            {currentRole.canEdit && (
              <>
                <button
                  onClick={() => setShowImportCsvModal(true)}
                  className="btn btn-secondary"
                  style={{
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    borderColor: 'rgba(56, 189, 248, 0.4)',
                    color: '#38bdf8',
                  }}
                  title="Subir archivo CSV o Excel con documentos para la Lista Maestra"
                >
                  <Upload size={16} /> Subir CSV
                </button>

                <button
                  onClick={() => setShowCreateTypeModal(true)}
                  className="btn btn-secondary"
                  style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: '#8b5cf6', color: '#8b5cf6' }}
                  title="Crear un nuevo tipo / clasificación de documentos"
                >
                  <Tag size={16} /> Crear Tipo
                </button>

                <button
                  onClick={handleOpenCreateModal}
                  className="btn btn-primary"
                  style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'linear-gradient(135deg, #0284c7, #0369a1)' }}
                  title="Registrar nuevo documento en la Lista Maestra"
                >
                  <Plus size={18} /> Registrar Documento
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          TARJETAS DE MÉTRICAS RÁPIDAS
          ========================================================================= */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        <div className="glass-card" style={{ padding: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.85rem', borderLeft: '4px solid #0284c7' }}>
          <div style={{ background: 'rgba(2, 132, 199, 0.15)', color: '#0284c7', padding: '0.75rem', borderRadius: '12px' }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-primary)' }}>{totalDocs}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Total Registros SGC</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.85rem', borderLeft: '4px solid #10b981' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '0.75rem', borderRadius: '12px' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-primary)' }}>{vigentesDocs}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Estatus Vigente (V)</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.85rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '0.75rem', borderRadius: '12px' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-primary)' }}>{pendientesDocs}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Pendiente Aprob. (PA)</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.85rem', borderLeft: '4px solid #14b8a6' }}>
          <div style={{ background: 'rgba(20, 184, 166, 0.15)', color: '#14b8a6', padding: '0.75rem', borderRadius: '12px' }}>
            <Calculator size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-primary)' }}>{hojasCalculoDocs}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Hojas de Cálculo (HC)</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.85rem', borderLeft: '4px solid #8b5cf6' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6', padding: '0.75rem', borderRadius: '12px' }}>
            <Microscope size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-primary)' }}>{tecnicosDocs}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Técnicos (DT/MI/RT)</div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          PESTAÑAS DE CLASIFICACIÓN (TIPOS DE DOCUMENTO DEL LSMCH)
          ========================================================================= */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          onClick={() => {
            setActiveTab('ALL');
            setCurrentPage(1);
          }}
          className={`btn ${activeTab === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ fontSize: '0.82rem', padding: '0.5rem 0.9rem', fontWeight: 700 }}
        >
          Todos ({sgcDocuments.length})
        </button>

        {Object.entries(activeTypes).map(([typeKey, typeMeta]) => {
          const count = sgcDocuments.filter((d) => d.type === typeKey).length;
          const isActive = activeTab === typeKey;

          return (
            <button
              key={typeKey}
              onClick={() => {
                setActiveTab(typeKey);
                setCurrentPage(1);
              }}
              className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                fontSize: '0.82rem',
                padding: '0.5rem 0.9rem',
                fontWeight: 700,
                borderColor: isActive ? undefined : `${typeMeta.color}40`,
                color: isActive ? undefined : typeMeta.color,
              }}
            >
              {typeKey} &bull; {typeMeta.label} ({count})
            </button>
          );
        })}

        {currentRole.canEdit && (
          <button
            onClick={() => setShowCreateTypeModal(true)}
            className="btn btn-secondary"
            style={{ fontSize: '0.78rem', padding: '0.45rem 0.75rem', borderStyle: 'dashed', borderColor: 'var(--text-muted)' }}
            title="Agregar una nueva categoría o tipo de documento"
          >
            <Plus size={14} /> Nuevo Tipo
          </button>
        )}
      </div>

      {/* =========================================================================
          BARRA DE HERRAMIENTAS: BÚSQUEDA, FILTROS Y CONTROL DE RENGLONES
          ========================================================================= */}
      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
          {/* Búsqueda */}
          <div style={{ position: 'relative', flex: '1 1 280px', minWidth: '220px' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Buscar por código (ej. DG-001), título, responsable..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="form-control"
              style={{ paddingLeft: '2.3rem', fontSize: '0.85rem' }}
            />
          </div>

          {/* Filtros rápidos */}
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
              <Filter size={15} color="var(--text-muted)" />
              <span>Estatus:</span>
              <select
                className="form-control"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ fontSize: '0.82rem', padding: '0.35rem 0.6rem' }}
              >
                <option value="ALL">Todos los Estatus</option>
                <option value="V">V (Vigente)</option>
                <option value="PA">PA (Pendiente Aprob.)</option>
                <option value="A">A (Anulado / Obsoleto)</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
              <span>Formato:</span>
              <select
                className="form-control"
                value={filterFormat}
                onChange={(e) => {
                  setFilterFormat(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ fontSize: '0.82rem', padding: '0.35rem 0.6rem' }}
              >
                <option value="ALL">Todos los Formatos</option>
                <option value="DOCX">Microsoft Word (.docx)</option>
                <option value="PDF">Documento PDF (.pdf)</option>
                <option value="XLSX">Hoja Excel (.xlsx)</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
              <span>Mostrar:</span>
              <select
                className="form-control"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(e.target.value === 'ALL' ? 'ALL' : parseInt(e.target.value, 10));
                  setCurrentPage(1);
                }}
                style={{ fontSize: '0.82rem', padding: '0.35rem 0.6rem' }}
              >
                <option value="10">10 renglones</option>
                <option value="25">25 renglones</option>
                <option value="50">50 renglones</option>
                <option value="ALL">Ver Todos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Acciones para elementos seleccionados */}
        {selectedIds.length > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.55rem 0.85rem',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '8px',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <AlertOctagon size={16} color="#ef4444" />
              <strong>{selectedIds.length} documento(s) seleccionado(s)</strong>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setSelectedIds([])} className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '0.25rem 0.6rem' }}>
                Desmarcar Todo
              </button>
              {currentRole.canEdit && (
                <button onClick={handleDeleteSelected} className="btn btn-danger" style={{ fontSize: '0.78rem', padding: '0.25rem 0.75rem', fontWeight: 700 }}>
                  <Trash2 size={13} /> Eliminar Seleccionados ({selectedIds.length})
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          TABLA OFICIAL DE LA LISTA MAESTRA (DG-LSMCH-019 REVISIÓN 02)
          ========================================================================= */}
      <div className="table-responsive glass-card" style={{ overflowX: 'auto' }}>
        <table className="custom-table" style={{ fontSize: '0.82rem', width: '100%', minWidth: '1200px' }}>
          <thead>
            <tr style={{ background: 'rgba(2, 132, 199, 0.08)' }}>
              <th style={{ width: '38px', textAlign: 'center' }}>
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={handleToggleSelectAll}
                  style={{ width: '15px', height: '15px', cursor: 'pointer' }}
                />
              </th>
              <th style={{ width: '40px', textAlign: 'center' }}>No.</th>
              <th style={{ width: '70px', textAlign: 'center' }} title="Tipo de documento o registro 1">
                Tipo Doc. <sup>1</sup>
              </th>
              <th style={{ width: '140px' }} title="Codificación (si aplica)">
                Codificación
              </th>
              <th style={{ minWidth: '260px' }} title="Identificación del documento o registro">
                Identificación del documento o registro
              </th>
              <th style={{ width: '85px', textAlign: 'center' }} title="Estatus de la documentación 2 (V, PA, A)">
                Estatus <sup>2</sup>
              </th>
              <th style={{ width: '105px' }} title="Fecha o año inicial de emisión">
                Emisión Inicial
              </th>
              <th style={{ width: '105px' }} title="Fecha de aprobación vigente">
                Aprobación Vig.
              </th>
              <th style={{ width: '75px', textAlign: 'center' }} title="No. de revisión vigente">
                Rev. Vig.
              </th>
              <th style={{ width: '75px', textAlign: 'center' }} title="No. de versión vigente">
                Vers. Vig.
              </th>
              <th style={{ width: '150px' }} title="Próxima revisión 3">
                Próxima Revisión <sup>3</sup>
              </th>
              <th style={{ width: '100px' }} title="Responsable de su emisión 4">
                Resp. <sup>4</sup>
              </th>
              <th style={{ width: '100px', textAlign: 'center' }}>Archivo</th>
              <th style={{ width: '130px', textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDocuments.length === 0 ? (
              <tr>
                <td colSpan="14" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                  Sin documentos registrados para este filtro. Haz clic en <strong>"Registrar Documento"</strong> para incorporar uno a la Lista Maestra.
                </td>
              </tr>
            ) : (
              paginatedDocuments.map((doc, idx) => {
                const isSelected = selectedIds.includes(doc.id);
                const isVigente = doc.status === 'V' || doc.status === 'Vigente';
                const isPendiente = doc.status === 'PA' || doc.status === 'En Revisión';
                const isAnulado = doc.status === 'A' || doc.status === 'Obsoleto';
                const typeMeta = activeTypes[doc.type] || { color: '#0284c7', label: doc.type };

                return (
                  <tr key={doc.id} style={{ background: isSelected ? 'rgba(239, 68, 68, 0.08)' : undefined }}>
                    <td style={{ textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectOne(doc.id)}
                        style={{ width: '15px', height: '15px', cursor: 'pointer' }}
                      />
                    </td>

                    <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {startIndex + idx + 1}
                    </td>

                    {/* Columna 1: Tipo de documento o registro (FA, etc.) */}
                    <td style={{ textAlign: 'center', fontWeight: 700, color: '#475569' }}>
                      {doc.tipoDocReg || 'FA'}
                    </td>

                    {/* Columna 3: Codificación */}
                    <td>
                      <span
                        style={{
                          fontWeight: 800,
                          fontFamily: 'monospace',
                          fontSize: '0.88rem',
                          color: typeMeta.color || 'var(--accent)',
                          padding: '0.15rem 0.4rem',
                          borderRadius: '4px',
                          background: `${typeMeta.color}15`,
                        }}
                      >
                        {doc.code}
                      </span>
                    </td>

                    {/* Columna 2: Identificación del documento o registro (solamente el nombre del documento) */}
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.45 }}>
                        {cleanDocumentTitle(doc.title)}
                      </div>
                    </td>

                    {/* Columna 4: Estatus de la documentación (V, PA, A) */}
                    <td style={{ textAlign: 'center' }}>
                      {isVigente && (
                        <span className="badge badge-vigente" title="V = Vigente" style={{ fontWeight: 800 }}>
                          V
                        </span>
                      )}
                      {isPendiente && (
                        <span className="badge badge-proximo" title="PA = Pendiente de Aprobación" style={{ fontWeight: 800 }}>
                          PA
                        </span>
                      )}
                      {isAnulado && (
                        <span className="badge badge-vencido" title="A = Anulado / Obsoleto" style={{ fontWeight: 800 }}>
                          A
                        </span>
                      )}
                    </td>

                    {/* Columna 5: Fecha o año inicial de emisión */}
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {doc.fechaEmisionInicial || doc.effectiveDate || '---'}
                    </td>

                    {/* Columna 6: Fecha de aprobación vigente */}
                    <td style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {doc.fechaAprobacion || doc.effectiveDate || '---'}
                    </td>

                    {/* Columna 7: No. de revisión vigente */}
                    <td style={{ textAlign: 'center', fontWeight: 800 }}>
                      {doc.revision || '01'}
                    </td>

                    {/* Columna 8: No. de versión vigente */}
                    <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      {doc.version || '---'}
                    </td>

                    {/* Columna 9: Próxima revisión */}
                    <td style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                      {doc.proximaRevision || '5 años o hasta su nueva actualización'}
                    </td>

                    {/* Columna 10: Responsable de su emisión */}
                    <td style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {doc.responsable || 'LSMCH'}
                    </td>

                    {/* Archivo adjunto oficial */}
                    <td style={{ textAlign: 'center' }}>
                      {doc.fileData ? (
                        <button
                          onClick={() => handleOpenViewer(doc)}
                          className="btn btn-secondary"
                          style={{
                            fontSize: '0.74rem',
                            padding: '0.2rem 0.5rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            borderColor: doc.format === 'DOCX' ? '#2563eb' : doc.format === 'XLSX' ? '#10b981' : '#ef4444',
                            color: doc.format === 'DOCX' ? '#2563eb' : doc.format === 'XLSX' ? '#10b981' : '#ef4444',
                          }}
                          title={`Ver archivo oficial ${doc.format} (${doc.fileSize || ''})`}
                        >
                          <Paperclip size={12} />
                          <span>{doc.format}</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {doc.format || 'Físico'}
                        </span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.3rem' }}>
                        <button
                          onClick={() => handleOpenViewer(doc)}
                          className="btn-icon"
                          style={{ padding: '0.3rem', color: '#0284c7' }}
                          title="Visualizar documento / descargar archivo"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          onClick={() => handleOpenHistory(doc)}
                          className="btn-icon"
                          style={{ padding: '0.3rem', color: '#8b5cf6' }}
                          title="Historial de revisiones y control de cambios"
                        >
                          <History size={15} />
                        </button>

                        {currentRole.canEdit && (
                          <>
                            <button
                              onClick={() => handleOpenRevisionModal(doc)}
                              className="btn-icon"
                              style={{ padding: '0.3rem', color: '#10b981' }}
                              title="Emitir nueva revisión / Control de cambios (8.3)"
                            >
                              <FileCheck size={15} />
                            </button>

                            <button
                              onClick={() => handleOpenEditModal(doc)}
                              className="btn-icon"
                              style={{ padding: '0.3rem', color: '#f59e0b' }}
                              title="Editar campos del documento"
                            >
                              <Edit size={15} />
                            </button>

                            <button
                              onClick={() => handleDeleteDoc(doc.id, doc.code)}
                              className="btn-icon"
                              style={{ padding: '0.3rem', color: '#ef4444' }}
                              title="Eliminar documento"
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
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

      {/* =========================================================================
          PIE DE PÁGINA DE TABLA: PAGINACIÓN Y LEYENDAS OFICIALES
          ========================================================================= */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          <div><strong>1</strong> FA = Formato / Archivo (Tipo de documento o registro)</div>
          <div><strong>2</strong> V = Vigente, PA = Pendiente de Aprobación, A = Anulado / Obsoleto</div>
          <div><strong>3</strong> Regla de revisión: 5 años o hasta su nueva actualización</div>
          <div><strong>4</strong> LSMCH = Laboratorio de Suelos y Materiales de Chiriquí (UTP)</div>
        </div>

        {itemsPerPage !== 'ALL' && totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              onClick={() => setCurrentPage(1)}
              disabled={effectiveCurrentPage === 1}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
              title="Primera Página"
            >
              <ChevronsLeft size={16} />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={effectiveCurrentPage === 1}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
              title="Página Anterior"
            >
              <ChevronLeft size={16} />
            </button>

            <span style={{ fontSize: '0.85rem', padding: '0 0.5rem', fontWeight: 700 }}>
              Página {effectiveCurrentPage} de {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={effectiveCurrentPage === totalPages}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
              title="Página Siguiente"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* =========================================================================
          MODAL: CREAR NUEVO TIPO DE DOCUMENTO ("DAME LA OPCION DE CREAR")
          ========================================================================= */}
      {showCreateTypeModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCreateTypeModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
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
              width: '100%',
              maxWidth: '520px',
              background: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.75rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Tag size={20} color="#8b5cf6" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>
                  Crear Nuevo Tipo de Documento
                </h3>
              </div>
              <button onClick={() => setShowCreateTypeModal(false)} className="btn-icon">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewType} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                  Código o Abreviatura del Tipo * (ej. DE, PR, GU, IT)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. DE"
                  value={newTypeData.code}
                  onChange={(e) => {
                    const c = e.target.value.toUpperCase();
                    setNewTypeData((prev) => ({
                      ...prev,
                      code: c,
                      prefix: prev.prefix ? prev.prefix : `${c}-LSMCH`,
                    }));
                  }}
                  className="form-control"
                  style={{ textTransform: 'uppercase', fontWeight: 700 }}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                  Nombre Descriptivo del Tipo * (ej. Documentos Externos)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. Documentos Externos de Referencia"
                  value={newTypeData.label}
                  onChange={(e) => setNewTypeData({ ...newTypeData, label: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                  Prefijo Oficial para Codificación * (ej. DE-LSMCH)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. DE-LSMCH"
                  value={newTypeData.prefix}
                  onChange={(e) => setNewTypeData({ ...newTypeData, prefix: e.target.value.toUpperCase() })}
                  className="form-control"
                  style={{ textTransform: 'uppercase', fontFamily: 'monospace' }}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                  Color Distintivo para Badges y Filtros
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="color"
                    value={newTypeData.color}
                    onChange={(e) => setNewTypeData({ ...newTypeData, color: e.target.value })}
                    style={{ width: '45px', height: '36px', border: 'none', cursor: 'pointer', borderRadius: '6px' }}
                  />
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {newTypeData.color}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateTypeModal(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ fontWeight: 700, background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}
                >
                  Guardar Tipo de Documento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: REGISTRAR / EDITAR DOCUMENTO EN LA LISTA MAESTRA (10 COLUMNAS)
          ========================================================================= */}
      {showCreateModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCreateModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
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
              width: '100%',
              maxWidth: '820px',
              maxHeight: '92vh',
              overflowY: 'auto',
              background: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.75rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#0284c7', fontWeight: 800 }}>
                  LISTA MAESTRA &bull; DG-LSMCH-019
                </div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>
                  {editingDocument ? `Editar Documento: ${editingDocument.code}` : 'Registrar Nuevo Documento en la Lista Maestra'}
                </h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="btn-icon">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitDocument} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* FILA 1: Tipo de Documento y Tipo Doc/Reg */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Clasificación / Tipo de Documento *
                  </label>
                  <select
                    className="form-control"
                    value={formData.type}
                    onChange={(e) => handleTypeChange(e.target.value)}
                    style={{ fontWeight: 700 }}
                  >
                    {Object.entries(activeTypes).map(([k, meta]) => (
                      <option key={k} value={k}>
                        {k} — {meta.label} ({meta.prefix})
                      </option>
                    ))}
                    <option value="__NEW__">➕ Crear Nuevo Tipo de Documento...</option>
                  </select>
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Tipo de Doc. o Registro <sup>1</sup> (ej. FA)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.tipoDocReg}
                    onChange={(e) => setFormData({ ...formData, tipoDocReg: e.target.value })}
                    className="form-control"
                    placeholder="FA"
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Codificación Oficial *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="form-control"
                    placeholder="ej. DG-LSMCH-022"
                    style={{ fontFamily: 'monospace', fontWeight: 700 }}
                  />
                </div>
              </div>

              {/* FILA 2: Identificación del documento (Título) */}
              <div>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                  Identificación del Documento o Registro (Título Oficial) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. Procedimiento para la Supervisión y Evaluación del Desempeño Técnico"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="form-control"
                />
              </div>

              {/* FILA 3: Fechas y Versiones (Columnas oficiales) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem' }}>
                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Estatus <sup>2</sup>
                  </label>
                  <select
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    style={{ fontWeight: 700 }}
                  >
                    <option value="V">V — Vigente</option>
                    <option value="PA">PA — Pendiente de Aprobación</option>
                    <option value="A">A — Anulado / Obsoleto</option>
                  </select>
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Fecha o Año Inicial de Emisión
                  </label>
                  <input
                    type="date"
                    value={formData.fechaEmisionInicial}
                    onChange={(e) => setFormData({ ...formData, fechaEmisionInicial: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Fecha Aprobación Vigente
                  </label>
                  <input
                    type="date"
                    value={formData.fechaAprobacion}
                    onChange={(e) => setFormData({ ...formData, fechaAprobacion: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    No. Revisión Vigente
                  </label>
                  <input
                    type="text"
                    value={formData.revision}
                    onChange={(e) => setFormData({ ...formData, revision: e.target.value })}
                    className="form-control"
                    placeholder="01"
                    style={{ textAlign: 'center', fontWeight: 700 }}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    No. Versión Vigente
                  </label>
                  <input
                    type="text"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    className="form-control"
                    placeholder="---"
                    style={{ textAlign: 'center' }}
                  />
                </div>
              </div>

              {/* FILA 4: Próxima Revisión y Responsable */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Próxima Revisión <sup>3</sup>
                  </label>
                  <input
                    type="text"
                    value={formData.proximaRevision}
                    onChange={(e) => setFormData({ ...formData, proximaRevision: e.target.value })}
                    className="form-control"
                    placeholder="5 años o hasta su nueva actualización"
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Responsable de su Emisión <sup>4</sup>
                  </label>
                  <input
                    type="text"
                    value={formData.responsable}
                    onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                    className="form-control"
                    placeholder="LSMCH"
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Formato Oficial del Archivo
                  </label>
                  <select
                    className="form-control"
                    value={formData.format}
                    onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                  >
                    <option value="DOCX">Microsoft Word (.docx)</option>
                    <option value="PDF">Documento PDF (.pdf)</option>
                    <option value="XLSX">Hoja de Cálculo Excel (.xlsx)</option>
                    <option value="Físico">Físico en Carpeta Archivador</option>
                  </select>
                </div>
              </div>

              {/* FILA 5: Adjuntar Archivo Oficial (Drag and Drop / Explorador) */}
              <div
                style={{
                  border: '2px dashed rgba(2, 132, 199, 0.4)',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  textAlign: 'center',
                  background: 'rgba(2, 132, 199, 0.03)',
                  cursor: 'pointer',
                  position: 'relative',
                }}
                onClick={() => document.getElementById('sgcDocFileInput').click()}
              >
                <input
                  type="file"
                  id="sgcDocFileInput"
                  style={{ display: 'none' }}
                  accept=".pdf,.docx,.doc,.xlsx,.xls"
                  onChange={(e) => handleFileUpload(e, false)}
                />
                <Upload size={28} color="#0284c7" style={{ marginBottom: '0.4rem' }} />
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {formData.fileName ? `Archivo cargado: ${formData.fileName} (${formData.fileSize})` : 'Haga clic o arrastre el archivo digital (Word .docx, PDF o Excel .xlsx)'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  El archivo se codifica y se almacena en el sistema para consulta y descarga inmediata. Límite: 20 MB.
                </div>

                {formData.fileName && (
                  <div style={{ marginTop: '0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700 }}>
                      ✓ {formData.format} adjunto correctamente
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormData((prev) => ({ ...prev, fileName: '', fileData: '', fileSize: '' }));
                      }}
                      className="btn-icon"
                      style={{ color: '#ef4444' }}
                      title="Quitar archivo"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Notas u observaciones */}
              <div>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                  Descripción, Notas u Observaciones
                </label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-control"
                  placeholder="Detalles sobre el alcance, equipo asociado o normas de referencia..."
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Botones del modal */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ fontWeight: 800, background: 'linear-gradient(135deg, #0284c7, #0369a1)' }}
                >
                  {editingDocument ? 'Guardar Cambios' : 'Registrar en Lista Maestra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: NUEVA REVISIÓN / CONTROL DE CAMBIOS (ISO/IEC 17025 CLÁUSULA 8.3)
          ========================================================================= */}
      {showRevisionModal && selectedDocForRevision && (
        <div
          className="modal-backdrop"
          onClick={() => setShowRevisionModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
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
              width: '100%',
              maxWidth: '650px',
              background: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.75rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#10b981', fontWeight: 800 }}>
                  CONTROL DE CAMBIOS (ISO 17025 &bull; 8.3)
                </div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>
                  Emitir Nueva Versión: {selectedDocForRevision.code}
                </h3>
              </div>
              <button onClick={() => setShowRevisionModal(false)} className="btn-icon">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitRevision} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ background: 'rgba(2, 132, 199, 0.08)', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.85rem' }}>
                <div><strong>Documento:</strong> {selectedDocForRevision.title}</div>
                <div><strong>Revisión actual:</strong> Rev. {selectedDocForRevision.revision} (Aprobada: {selectedDocForRevision.fechaAprobacion || selectedDocForRevision.effectiveDate || 'N/A'})</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Nuevo Número de Revisión *
                  </label>
                  <input
                    type="text"
                    required
                    value={revisionFormData.newRevision}
                    onChange={(e) => setRevisionFormData({ ...revisionFormData, newRevision: e.target.value })}
                    className="form-control"
                    style={{ textAlign: 'center', fontWeight: 800 }}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Fecha de Aprobación Nueva
                  </label>
                  <input
                    type="date"
                    required
                    value={revisionFormData.fechaAprobacion}
                    onChange={(e) => setRevisionFormData({ ...revisionFormData, fechaAprobacion: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                    Próxima Revisión
                  </label>
                  <input
                    type="text"
                    value={revisionFormData.proximaRevision}
                    onChange={(e) => setRevisionFormData({ ...revisionFormData, proximaRevision: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                  Motivo / Justificación del Cambio * (Registro de Auditoría)
                </label>
                <textarea
                  required
                  rows="3"
                  value={revisionFormData.changeReason}
                  onChange={(e) => setRevisionFormData({ ...revisionFormData, changeReason: e.target.value })}
                  className="form-control"
                  placeholder="Describa claramente la modificación realizada, adición de cláusulas o cambios en el procedimiento..."
                />
              </div>

              {/* Subida de nuevo archivo */}
              <div
                style={{
                  border: '2px dashed rgba(16, 185, 129, 0.4)',
                  borderRadius: '12px',
                  padding: '1rem',
                  textAlign: 'center',
                  background: 'rgba(16, 185, 129, 0.04)',
                  cursor: 'pointer',
                }}
                onClick={() => document.getElementById('sgcRevFileInput').click()}
              >
                <input
                  type="file"
                  id="sgcRevFileInput"
                  style={{ display: 'none' }}
                  accept=".pdf,.docx,.doc,.xlsx,.xls"
                  onChange={(e) => handleFileUpload(e, true)}
                />
                <Upload size={24} color="#10b981" style={{ marginBottom: '0.3rem' }} />
                <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                  {revisionFormData.fileName ? `Nuevo archivo: ${revisionFormData.fileName} (${revisionFormData.fileSize})` : 'Adjuntar archivo oficial de la nueva versión (Word o PDF)'}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowRevisionModal(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ fontWeight: 800, background: 'linear-gradient(135deg, #10b981, #059669)' }}
                >
                  Aprobar y Emitir Nueva Revisión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: HISTORIAL DE REVISIONES Y CONTROL DE AUDITORÍA
          ========================================================================= */}
      {showHistoryModal && selectedDocForHistory && (
        <div
          className="modal-backdrop"
          onClick={() => setShowHistoryModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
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
              width: '100%',
              maxWidth: '700px',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.75rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#8b5cf6', fontWeight: 800 }}>
                  HISTORIAL DE REVISIONES &bull; AUDITORÍA ISO/IEC 17025
                </div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>
                  {selectedDocForHistory.code} — {selectedDocForHistory.title}
                </h3>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="btn-icon">
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <span className="badge badge-vigente">Revisión Actual: Rev. {selectedDocForHistory.revision}</span>
                <span style={{ color: 'var(--text-muted)' }}>&bull;</span>
                <span>Aprobación: {selectedDocForHistory.fechaAprobacion || selectedDocForHistory.effectiveDate || 'N/A'}</span>
              </div>

              <div style={{ borderLeft: '3px solid #8b5cf6', paddingLeft: '1rem', marginLeft: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {(selectedDocForHistory.revisionsHistory || []).map((rev, i) => (
                  <div key={i} style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-1.45rem', top: '0.15rem', width: '10px', height: '10px', borderRadius: '50%', background: '#8b5cf6' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>Revisión {rev.revision}</strong>
                      <span className="badge" style={{ fontSize: '0.7rem' }}>{rev.date}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Aprobó: {rev.approvedBy || 'LSMCH'}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {rev.reason}
                    </p>
                    {rev.archivedFileName && (
                      <div style={{ fontSize: '0.75rem', color: '#0284c7', marginTop: '0.3rem' }}>
                        📎 Archivo histórico: {rev.archivedFileName}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <button onClick={() => setShowHistoryModal(false)} className="btn btn-secondary">
                Cerrar Historial
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: VISOR MULTIFORMATO OFICIAL (WORD DOCX / EXCEL XLSX / PDF)
          ========================================================================= */}
      {showViewerModal && previewDocData && (
        <SgcDocumentViewer
          doc={previewDocData}
          onClose={() => setShowViewerModal(false)}
          onUpdateDoc={(updatedDoc) => {
            updateSgcDocument(updatedDoc.id, updatedDoc);
            setPreviewDocData(updatedDoc);
          }}
        />
      )}

      {/* =========================================================================
          MODAL: IMPORTAR LISTA MAESTRA DESDE CSV / EXCEL
          ========================================================================= */}
      <SgcCsvImportModal
        isOpen={showImportCsvModal}
        onClose={() => setShowImportCsvModal(false)}
        onImport={(importedDocs, mode) => {
          if (importSgcDocuments) {
            importSgcDocuments(importedDocs, mode);
          }
        }}
        activeTypes={activeTypes}
      />

      {/* =========================================================================
          MODAL DE VISTA IMPRIMIBLE: FORMATO OFICIAL DG-LSMCH-019 REVISIÓN 02
          ========================================================================= */}
      {showPrintableMasterList && (
        <div
          className="modal-backdrop"
          onClick={() => setShowPrintableMasterList(false)}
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
              maxWidth: '1200px',
              maxHeight: '94vh',
              overflowY: 'auto',
              background: '#ffffff',
              color: '#111827',
              padding: '2rem',
              borderRadius: '8px',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            {/* Barra de Acciones de Impresión (No Imprimible) */}
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.75rem' }}>
              <div>
                <strong style={{ fontSize: '1rem', color: '#1f2937' }}>Formato Oficial DG-LSMCH-019 para Auditorías CNA / ISO/IEC 17025</strong>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn btn-primary"
                  style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#0284c7' }}
                >
                  <Printer size={16} /> Imprimir Lista Maestra Oficial
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrintableMasterList(false)}
                  className="btn btn-secondary"
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* ENCABEZADO INSTITUCIONAL EXACTO SEGÚN DG-LSMCH-019 REVISIÓN 02 */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: '0.2rem' }}>
              <tbody>
                <tr>
                  {/* Columna Izquierda: Logo UTP */}
                  <td style={{ width: '22%', border: '1.5px solid #000', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                    <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                    <div style={{ fontSize: '0.62rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase', color: '#000' }}>
                      UNIVERSIDAD TECNOLÓGICA DE PANAMA
                    </div>
                  </td>

                  {/* Columna Centro: Título Institucional y Código */}
                  <td style={{ width: '56%', border: '1.5px solid #000', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                    <div style={{ fontSize: '0.92rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#000' }}>
                      LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.15rem', color: '#000' }}>
                      DOCUMENTOS DE GESTIÓN
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 'bold', marginTop: '0.1rem', color: '#000' }}>
                      DG-LSMCH-019
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.1rem', color: '#000' }}>
                      Revisión 02
                    </div>
                  </td>

                  {/* Columna Derecha: Logo LSMCH */}
                  <td style={{ width: '22%', border: '1.5px solid #000', textAlign: 'center', padding: '0.5rem', verticalAlign: 'middle' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.15rem', color: '#b91c1c' }}>LSMCH</div>
                    <div style={{ fontSize: '0.62rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                    <div style={{ fontSize: '0.58rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                    <div style={{ fontSize: '0.62rem', fontWeight: 'bold', marginTop: '0.2rem', borderTop: '1px solid #000', paddingTop: '0.2rem', color: '#000' }}>
                      LABORATORIO DE SUELOS Y MATERIALES
                    </div>
                  </td>
                </tr>

                {/* Título de la tabla */}
                <tr>
                  <td colSpan="3" style={{ border: '1.5px solid #000', background: '#f3f4f6', textAlign: 'center', padding: '0.45rem', fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'uppercase', color: '#000', letterSpacing: '0.04em' }}>
                    LISTA MAESTRA DE DOCUMENTOS Y REGISTROS INTERNOS DEL LSMCH
                  </td>
                </tr>
              </tbody>
            </table>

            {/* TABLA OFICIAL CON LAS 10 COLUMNAS DE LA NORMA */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', fontSize: '0.72rem', marginBottom: '1rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={{ width: '55px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    Tipo de documento o registro <sup>1</sup>
                  </th>
                  <th style={{ border: '1px solid #000', padding: '4px', textAlign: 'left', minWidth: '220px' }}>
                    Identificación del documento o registro
                  </th>
                  <th style={{ width: '110px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    Codificación (si aplica)
                  </th>
                  <th style={{ width: '70px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    Estatus de la documentación <sup>2</sup>
                  </th>
                  <th style={{ width: '85px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    Fecha o año inicial de emisión
                  </th>
                  <th style={{ width: '85px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    Fecha de aprobación vigente
                  </th>
                  <th style={{ width: '55px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    No. de revisión vigente
                  </th>
                  <th style={{ width: '55px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    No. de versión vigente
                  </th>
                  <th style={{ width: '110px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    Próxima revisión <sup>3</sup>
                  </th>
                  <th style={{ width: '80px', border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                    Responsable de su emisión <sup>4</sup>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id}>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontWeight: 'bold' }}>
                      {doc.tipoDocReg || 'FA'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px' }}>
                      {cleanDocumentTitle(doc.title)}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontFamily: 'monospace', fontWeight: 'bold' }}>
                      {doc.code}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontWeight: 'bold' }}>
                      {doc.status === 'V' || doc.status === 'Vigente' ? 'V' : doc.status === 'PA' ? 'PA' : 'A'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                      {doc.fechaEmisionInicial || doc.effectiveDate || '---'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                      {doc.fechaAprobacion || doc.effectiveDate || '---'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontWeight: 'bold' }}>
                      {doc.revision || '01'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                      {doc.version || '---'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontSize: '0.68rem' }}>
                      {doc.proximaRevision || '5 años o hasta su nueva actualización'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>
                      {doc.responsable || 'LSMCH'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* NOTAS AL PIE DE PÁGINA (1, 2, 3, 4) */}
            <div style={{ fontSize: '0.72rem', color: '#374151', marginBottom: '1.5rem', lineHeight: 1.4 }}>
              <div><sup>1</sup> <strong>FA</strong> = Formato / Archivo (Tipo de documento o registro)</div>
              <div><sup>2</sup> <strong>V</strong> = Vigente, <strong>PA</strong> = Pendiente de Aprobación, <strong>A</strong> = Anulado / Obsoleto</div>
              <div><sup>3</sup> <strong>5 años o hasta su nueva actualización</strong></div>
              <div><sup>4</sup> <strong>LSMCH</strong> = Laboratorio de Suelos y Materiales de Chiriquí</div>
            </div>

            {/* BLOQUE DE FIRMAS OFICIALES DE CONTROL ISO 17025 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginTop: '2rem', pageBreakInside: 'avoid' }}>
              <div style={{ textAlign: 'center', borderTop: '1px solid #000', paddingTop: '0.5rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#000' }}>Elaborado por:</div>
                <div style={{ fontSize: '0.75rem', marginTop: '0.2rem', color: '#111827' }}>Ing. Amir Atencio</div>
                <div style={{ fontSize: '0.68rem', color: '#4b5563' }}>Gestión de la Calidad</div>
              </div>

              <div style={{ textAlign: 'center', borderTop: '1px solid #000', paddingTop: '0.5rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#000' }}>Revisado por:</div>
                <div style={{ fontSize: '0.75rem', marginTop: '0.2rem', color: '#111827' }}>Licdo. Juan Quiel</div>
                <div style={{ fontSize: '0.68rem', color: '#4b5563' }}>Responsable Técnico</div>
              </div>

              <div style={{ textAlign: 'center', borderTop: '1px solid #000', paddingTop: '0.5rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#000' }}>Aprobado por:</div>
                <div style={{ fontSize: '0.75rem', marginTop: '0.2rem', color: '#111827' }}>Dr. Alexis De La Rosa</div>
                <div style={{ fontSize: '0.68rem', color: '#4b5563' }}>Director LSMCH — UTP Chiriquí</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SgcDocumentsModule;
