import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import QRCode from 'qrcode';
import {
  Printer,
  Edit3,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Boxes,
  ShieldCheck,
  Award,
  Wrench,
  ShoppingBag,
  Search,
  Layers,
  Upload,
  Image as ImageIcon,
  Check,
  X,
  ArrowLeft,
  Eye,
  Download,
  FileCheck,
  ExternalLink,
  Paperclip,
} from 'lucide-react';

export const OPERACION_LABELS = {
  '1': '1. CALIBRACION',
  '2': '2. VERIFICACION/CONTROL',
  '3': '3. MANTENIMIENTO PREVENTIVO',
  '4': '4. MANTENIMIENTO CORRECTIVO',
};

export const getOperacionNumber = (op) => {
  if (!op) return '1';
  if (op.operacionNum !== undefined && op.operacionNum !== null && String(op.operacionNum).trim() !== '') {
    const numMatch = String(op.operacionNum).match(/[1-4]/);
    if (numMatch) return numMatch[0];
  }
  if (typeof op.operacionText === 'string') {
    const match = op.operacionText.trim().match(/^([1-4])/);
    if (match) return match[1];
    const lower = op.operacionText.toLowerCase();
    if (lower.includes('calibraci')) return '1';
    if (lower.includes('verificaci') || lower.includes('control') || lower.includes('recepci')) return '2';
    if (lower.includes('correctiv')) return '4';
    if (lower.includes('preventiv') || lower.includes('mantenim')) return '3';
  }
  return '1';
};

export const TIPO_LABELS = {
  '1': '1. Interna',
  '2': '2. Externa',
};

export const getTipoNumber = (op) => {
  if (!op) return '1';
  const val = typeof op === 'object' ? (op.tipoNum !== undefined && op.tipoNum !== null && String(op.tipoNum).trim() !== '' ? op.tipoNum : op.tipo) : op;
  if (val !== undefined && val !== null && String(val).trim() !== '') {
    const numMatch = String(val).match(/[1-2]/);
    if (numMatch) return numMatch[0];
  }
  const str = String(val || '').toLowerCase();
  if (str.includes('extern')) return '2';
  if (str.includes('intern')) return '1';
  return '1';
};

export const EquipmentResume = () => {
  const {
    equipments,
    calibrations,
    calibrationReports = [],
    acquisitions,
    maintenances,
    verificationsRt008,
    selectedEquipmentForResume,
    setSelectedEquipmentForResume,
    updateEquipment,
    currentRole,
    setActiveSystemModule,
  } = useApp();

  const fileInputRef = useRef(null);

  // CATEGORIZACIÓN / AGRUPAMIENTO POR TIPO DE EQUIPO
  const [selectedCategoryTab, setSelectedCategoryTab] = useState('ALL');

  const getCategoryKey = (eq) => {
    if (!eq) return 'EM';
    const cat = (eq.category || '').toLowerCase();
    const code = (eq.code || '').toUpperCase();
    if (cat.includes('medición') || cat.includes('medicion') || code.includes('-EM-')) return 'EM';
    if (cat.includes('auxiliar') || cat.includes('campo') || code.includes('-EA-')) return 'EA';
    if (cat.includes('cristalería') || cat.includes('cristaleria') || code.includes('-CR-')) return 'CR';
    if (cat.includes('herramienta') || code.includes('-HE-')) return 'HE';
    return 'EM';
  };

  const getCategoryLabel = (key) => {
    switch (key) {
      case 'EM': return 'EQUIPOS DE MEDICIÓN (EM)';
      case 'EA': return 'EQUIPOS AUXILIARES / CAMPO (EA)';
      case 'CR': return 'CRISTALERÍA (CR)';
      case 'HE': return 'HERRAMIENTAS (HE)';
      default: return 'EQUIPOS';
    }
  };

  const [currentEquipment, setCurrentEquipment] = useState(
    selectedEquipmentForResume || equipments[0]
  );

  const [isBatchPrinting, setIsBatchPrinting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  
  // ESTADOS PARA MODALES DE EDICIÓN Y OPERACIONES
  const [showGeneralEditModal, setShowGeneralEditModal] = useState(false);
  const [showAddOpModal, setShowAddOpModal] = useState(false);
  const [showEditOpModal, setShowEditOpModal] = useState(false);
  const [editingOpData, setEditingOpData] = useState(null);

  const [showAddDamageModal, setShowAddDamageModal] = useState(false);
  const [showEditDamageModal, setShowEditDamageModal] = useState(false);
  const [editingDamageData, setEditingDamageData] = useState(null);

  // Modal para ver certificado de calibración digital (PDF / Imagen)
  const [showCertPreviewModal, setShowCertPreviewModal] = useState(false);
  const [previewCertData, setPreviewCertData] = useState(null);

  const handleOpenCertPreview = (certObj) => {
    if (!certObj || !certObj.fileData) return;
    setPreviewCertData(certObj);
    setShowCertPreviewModal(true);
  };

  const [newObsInput, setNewObsInput] = useState('');
  const [editingObsIndex, setEditingObsIndex] = useState(null);
  const [editingObsText, setEditingObsText] = useState('');

  // FILTRADO POR CATEGORÍA Y BÚSQUEDA
  const categoryEquipments = equipments.filter((e) => {
    if (selectedCategoryTab === 'ALL') return true;
    return getCategoryKey(e) === selectedCategoryTab;
  });

  const filteredEquipments = categoryEquipments.filter((e) => {
    const term = searchTerm.toLowerCase();
    return (
      (e.code && e.code.toLowerCase().includes(term)) ||
      (e.name && e.name.toLowerCase().includes(term)) ||
      (e.noActivoUtp && e.noActivoUtp.toLowerCase().includes(term)) ||
      (e.fabricante && e.fabricante.toLowerCase().includes(term))
    );
  });

  const handleSelectCategoryTab = (catKey) => {
    setSelectedCategoryTab(catKey);
    const catGroup = equipments.filter((e) => {
      if (catKey === 'ALL') return true;
      return getCategoryKey(e) === catKey;
    });
    if (catGroup.length > 0) {
      setCurrentEquipment(catGroup[0]);
      setSelectedEquipmentForResume(catGroup[0]);
    }
  };

  useEffect(() => {
    if (selectedEquipmentForResume) {
      setCurrentEquipment(selectedEquipmentForResume);
      const catKey = getCategoryKey(selectedEquipmentForResume);
      if (selectedCategoryTab !== 'ALL' && selectedCategoryTab !== catKey) {
        setSelectedCategoryTab(catKey);
      }
    } else if (equipments.length > 0 && !currentEquipment) {
      setCurrentEquipment(equipments[0]);
    }
  }, [selectedEquipmentForResume, equipments]);

  useEffect(() => {
    if (currentEquipment) {
      const targetUrl = `${window.location.origin}/#resume-${currentEquipment.id}`;
      QRCode.toDataURL(targetUrl, { width: 110, margin: 1 })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Error generando QR:', err));
    }
  }, [currentEquipment]);

  // FORMULARIO DE EDICIÓN LOCAL DE FICHA RT-LSMCH-001
  const [editFormData, setEditFormData] = useState({
    name: '',
    noActivoUtp: '',
    code: '',
    fabricante: '',
    model: '',
    serial: '',
    serviceStartDate: '',
    manualExiste: 'SI',
    manualIdioma: 'ESPAÑOL',
    manualIdiomaOtro: '',
    photo: '',
    aplicaciones: '',
    guiaUsoOperacion: 'Conforme a procedimiento interno del LSMCH y recomendaciones del fabricante.',
    modoMetrologico: 'FUNCIONAMIENTO',
    unidad: 'gramos',
    valorMinimo: '0.1',
    valorMaximo: '8200',
    resolucion: '0.01',
    tolerancia: '± 0.05 g',
    calibracionTipo: '2. Externa',
    calibracionFrecuencia: 'Años',
    verificacionTipo: '1. Interna',
    verificacionFrecuencia: 'Semanas',
    mantenimientoTipo: '2. Externa',
    mantenimientoFrecuencia: 'Años',
    observaciones: [],
    reporteDanos: [],
    customOperations: [],
  });

  // ESTADO PARA NUEVA OPERACIÓN (SECCIÓN 3)
  const [newOpFormData, setNewOpFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    operacionNum: '1',
    operacionText: '1',
    tipo: '2. Externa',
    certificado: 'CERT-UTP-MANUAL',
    fechaProxima: '',
    registradoPor: 'Licdo. Juan Quiel',
    responsable: 'Licdo. Juan Quiel',
  });

  // ESTADO PARA NUEVO REPORTE DE DAÑO (SECCIÓN 4)
  const [newDamageFormData, setNewDamageFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    descripcion: '',
    revisadoPor: 'Licdo. Juan Quiel',
    comentarios: '',
    responsable: 'Ing. Amir Atencio',
  });

  useEffect(() => {
    if (currentEquipment) {
      const hd = currentEquipment.hojaDeVida || {};
      setEditFormData({
        name: currentEquipment.name || '',
        noActivoUtp: currentEquipment.noActivoUtp || '',
        code: currentEquipment.code || '',
        fabricante: currentEquipment.fabricante || currentEquipment.brand || '',
        model: currentEquipment.model || '',
        serial: currentEquipment.serial || '',
        serviceStartDate: currentEquipment.serviceStartDate || currentEquipment.lastCalibrationDate || '2023/02/21',
        manualExiste: hd.manualExiste || currentEquipment.manualDisponible || 'SI',
        manualIdioma: hd.manualIdioma || currentEquipment.manualIdioma || 'ESPAÑOL',
        manualIdiomaOtro: hd.manualIdiomaOtro || '',
        photo: currentEquipment.photo || '',
        aplicaciones: hd.aplicaciones || currentEquipment.aplicaciones || `Es un instrumento empleado en el laboratorio para ensayos de suelos y materiales (${currentEquipment.name}).`,
        guiaUsoOperacion: hd.guiaUsoOperacion || currentEquipment.guiaUsoOperacion || 'Conforme a procedimiento interno del LSMCH y manual de fabricante.',
        modoMetrologico: hd.modoMetrologico || 'FUNCIONAMIENTO',
        unidad: hd.unidad || 'gramos',
        valorMinimo: hd.valorMinimo || '0.1',
        valorMaximo: hd.valorMaximo || (currentEquipment.capacidad ? String(currentEquipment.capacidad).replace(/[^0-9.]/g, '') : '8200'),
        resolucion: hd.resolucion || '0.01',
        tolerancia: hd.tolerancia || '± 0.05',
        calibracionTipo: hd.calibracionTipo || '2. Externa',
        calibracionFrecuencia: hd.calibracionFrecuencia || 'Años',
        verificacionTipo: hd.verificacionTipo || '1. Interna',
        verificacionFrecuencia: hd.verificacionFrecuencia || 'Semanas',
        mantenimientoTipo: hd.mantenimientoTipo || '2. Externa',
        mantenimientoFrecuencia: hd.mantenimientoFrecuencia || 'Años',
        observaciones: hd.observaciones || [
          '1. El equipo opera en ambiente controlado conforme a norma ISO/IEC 17025.',
          '2. Plan de mantenimiento preventivo y calibración al día.',
        ],
        reporteDanos: hd.reporteDanos || [],
        customOperations: hd.customOperations || [],
      });
    }
  }, [currentEquipment]);

  const saveUpdatedHojaDeVida = (updatedFieldsObj) => {
    if (!currentEquipment) return;
    const newHojaDeVida = {
      ...editFormData,
      ...updatedFieldsObj,
    };
    setEditFormData(newHojaDeVida);

    updateEquipment(currentEquipment.id, {
      name: updatedFieldsObj.name !== undefined ? updatedFieldsObj.name : currentEquipment.name,
      noActivoUtp: updatedFieldsObj.noActivoUtp !== undefined ? updatedFieldsObj.noActivoUtp : currentEquipment.noActivoUtp,
      code: updatedFieldsObj.code !== undefined ? updatedFieldsObj.code : currentEquipment.code,
      fabricante: updatedFieldsObj.fabricante !== undefined ? updatedFieldsObj.fabricante : currentEquipment.fabricante,
      brand: updatedFieldsObj.fabricante !== undefined ? updatedFieldsObj.fabricante : currentEquipment.brand,
      model: updatedFieldsObj.model !== undefined ? updatedFieldsObj.model : currentEquipment.model,
      serial: updatedFieldsObj.serial !== undefined ? updatedFieldsObj.serial : currentEquipment.serial,
      photo: updatedFieldsObj.photo !== undefined ? updatedFieldsObj.photo : currentEquipment.photo,
      aplicaciones: newHojaDeVida.aplicaciones,
      guiaUsoOperacion: newHojaDeVida.guiaUsoOperacion,
      manualDisponible: newHojaDeVida.manualExiste,
      manualIdioma: newHojaDeVida.manualIdioma,
      hojaDeVida: newHojaDeVida,
    });
  };

  // MANEJADOR DE SUBIDA DE IMAGEN (JPG / PNG)
  const handleImageFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.match('image.*')) {
      alert('Por favor seleccione una imagen en formato JPG o PNG.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const dataUrl = uploadEvent.target.result;
      saveUpdatedHojaDeVida({ photo: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveGeneralForm = () => {
    saveUpdatedHojaDeVida(editFormData);
    setShowGeneralEditModal(false);
  };

  // AGREGAR OBSERVACIÓN
  const handleAddObservation = () => {
    if (!newObsInput.trim()) return;
    const currentList = [...editFormData.observaciones];
    const cleanInput = newObsInput.trim().replace(/^\d+\.\s*/, '');
    const newList = [...currentList, cleanInput];
    saveUpdatedHojaDeVida({ observaciones: newList });
    setNewObsInput('');
  };

  // ELIMINAR OBSERVACIÓN
  const handleRemoveObservation = (index) => {
    const newList = editFormData.observaciones.filter((_, i) => i !== index);
    saveUpdatedHojaDeVida({ observaciones: newList });
  };

  // EDITAR OBSERVACIÓN (INLINE)
  const handleStartEditObservation = (index, text) => {
    const cleanText = text.replace(/^\d+\.\s*/, '');
    setEditingObsIndex(index);
    setEditingObsText(cleanText);
  };

  const handleSaveEditObservation = (index) => {
    if (!editingObsText.trim()) return;
    const newList = [...editFormData.observaciones];
    newList[index] = editingObsText.trim();
    saveUpdatedHojaDeVida({ observaciones: newList });
    setEditingObsIndex(null);
    setEditingObsText('');
  };

  // AGREGAR OPERACIÓN EN SECCIÓN 3
  const handleAddCustomOperation = () => {
    const num = newOpFormData.operacionNum || '1';

    const newOpItem = {
      id: `CUSTOM-OP-${Date.now()}`,
      fecha: newOpFormData.fecha,
      operacionText: num,
      operacionNum: num,
      tipo: newOpFormData.tipo,
      certificado: newOpFormData.certificado,
      fechaProxima: newOpFormData.fechaProxima || '-',
      registradoPor: newOpFormData.registradoPor,
      responsable: newOpFormData.responsable,
      sortDate: newOpFormData.fecha,
      isCustom: true,
    };

    const newList = [newOpItem, ...(editFormData.customOperations || [])];
    saveUpdatedHojaDeVida({ customOperations: newList });
    setShowAddOpModal(false);
  };

  // EDITAR OPERACIÓN EN SECCIÓN 3
  const handleStartEditOperation = (op) => {
    const num = getOperacionNumber(op);
    setEditingOpData({
      id: op.id,
      fecha: op.fecha || new Date().toISOString().split('T')[0],
      operacionNum: num,
      operacionText: num,
      tipo: op.tipo || '2. Externa',
      certificado: op.certificado || '',
      fechaProxima: op.fechaProxima || '-',
      registradoPor: op.registradoPor || 'Licdo. Juan Quiel',
      responsable: op.responsable || 'Licdo. Juan Quiel',
      isCustom: op.isCustom,
    });
    setShowEditOpModal(true);
  };

  const handleSaveEditOperation = () => {
    if (!editingOpData) return;
    const num = editingOpData.operacionNum || '1';

    const updatedItem = {
      ...editingOpData,
      operacionText: num,
      operacionNum: num,
      sortDate: editingOpData.fecha,
      isCustom: true,
    };

    const currentCustoms = editFormData.customOperations || [];
    const existingIdx = currentCustoms.findIndex((o) => o.id === editingOpData.id);

    let newList;
    if (existingIdx !== -1) {
      newList = [...currentCustoms];
      newList[existingIdx] = updatedItem;
    } else {
      newList = [updatedItem, ...currentCustoms];
    }

    saveUpdatedHojaDeVida({ customOperations: newList });
    setShowEditOpModal(false);
    setEditingOpData(null);
  };

  // ELIMINAR OPERACIÓN EN SECCIÓN 3
  const handleRemoveCustomOperation = (opId) => {
    const newList = (editFormData.customOperations || []).filter((o) => o.id !== opId);
    const deletedAutoIds = editFormData.deletedAutoOpIds || [];
    saveUpdatedHojaDeVida({ customOperations: newList, deletedAutoOpIds: [...deletedAutoIds, opId] });
  };

  // AGREGAR REPORTE DE DAÑO EN SECCIÓN 4
  const handleAddDamageReport = () => {
    if (!newDamageFormData.descripcion.trim()) return;
    const newDamageItem = {
      id: `DAM-${Date.now()}`,
      fecha: newDamageFormData.fecha,
      descripcion: newDamageFormData.descripcion,
      revisadoPor: newDamageFormData.revisadoPor,
      comentarios: newDamageFormData.comentarios,
      responsable: newDamageFormData.responsable,
    };
    const newList = [newDamageItem, ...(editFormData.reporteDanos || [])];
    saveUpdatedHojaDeVida({ reporteDanos: newList });
    setShowAddDamageModal(false);
    setNewDamageFormData({
      fecha: new Date().toISOString().split('T')[0],
      descripcion: '',
      revisadoPor: 'Licdo. Juan Quiel',
      comentarios: '',
      responsable: 'Ing. Amir Atencio',
    });
  };

  // EDITAR REPORTE DE DAÑO (SECCIÓN 4)
  const handleStartEditDamage = (damageItem, index) => {
    setEditingDamageData({
      id: damageItem.id || `DAM-${index}`,
      index,
      fecha: damageItem.fecha || new Date().toISOString().split('T')[0],
      descripcion: damageItem.descripcion || '',
      revisadoPor: damageItem.revisadoPor || 'Licdo. Juan Quiel',
      comentarios: damageItem.comentarios || '',
      responsable: damageItem.responsable || 'Ing. Amir Atencio',
    });
    setShowEditDamageModal(true);
  };

  const handleSaveEditDamage = () => {
    if (!editingDamageData) return;
    const currentList = [...(editFormData.reporteDanos || [])];
    const targetIdx = currentList.findIndex((d, idx) => d.id === editingDamageData.id || idx === editingDamageData.index);

    const updatedObj = {
      id: editingDamageData.id,
      fecha: editingDamageData.fecha,
      descripcion: editingDamageData.descripcion,
      revisadoPor: editingDamageData.revisadoPor,
      comentarios: editingDamageData.comentarios,
      responsable: editingDamageData.responsable,
    };

    if (targetIdx !== -1) {
      currentList[targetIdx] = updatedObj;
    } else {
      currentList.unshift(updatedObj);
    }

    saveUpdatedHojaDeVida({ reporteDanos: currentList });
    setShowEditDamageModal(false);
    setEditingDamageData(null);
  };

  // ELIMINAR REPORTE DE DAÑO DE SECCIÓN 4
  const handleRemoveDamageReport = (damageId) => {
    const newList = (editFormData.reporteDanos || []).filter((d, idx) => d.id !== damageId && idx !== damageId);
    saveUpdatedHojaDeVida({ reporteDanos: newList });
  };

  if (!currentEquipment) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <Boxes size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
        <h3>No hay registros de inventario disponibles.</h3>
      </div>
    );
  }

  // --- HALAR Y VINCULAR INFORMACIÓN DE TODAS LAS SECCIONES MEDIANTE CÓDIGO DE EQUIPO ---
  const eqCode = currentEquipment.code;
  const eqUtp = currentEquipment.noActivoUtp;
  const eqId = currentEquipment.id;

  // 1. Recepciones y Adquisiciones RT-LSMCH-006
  const matchingAcquisition = acquisitions.find(
    (a) => (a.noIdAsignado && a.noIdAsignado === eqCode) || (a.noActivoUtp && a.noActivoUtp === eqUtp)
  );

  // 2. Verificaciones de Ingreso RT-LSMCH-008
  const matchingVerifications = verificationsRt008.filter(
    (v) => (v.idAsignado && v.idAsignado === eqCode) || (v.serie && v.serie === eqUtp)
  );

  // 3. Calibraciones DT-LSMCH-008
  const matchingCalibrations = calibrations.filter(
    (c) => (c.equipmentCode && c.equipmentCode === eqCode) || (c.equipmentId && c.equipmentId === eqId)
  );

  // 4. Mantenimientos
  const matchingMaintenances = maintenances.filter(
    (m) => (m.equipmentCode && m.equipmentCode === eqCode) || (m.equipmentId && m.equipmentId === eqId)
  );

  // CONSOLIDAR EVENTOS DE SECCIÓN 3 (HALADOS + INGRESADOS MANUALMENTE)
  const autoOperations = [];

  if (matchingAcquisition) {
    autoOperations.push({
      id: `OP-ACQ-${matchingAcquisition.id}`,
      fecha: matchingAcquisition.fechaRecepcion || 'N/A',
      operacionText: '2',
      operacionNum: '2',
      tipo: '2. Externa',
      certificado: `FAC/OC-${matchingAcquisition.id}`,
      fechaProxima: '-',
      registradoPor: matchingAcquisition.recibidoPor || matchingAcquisition.evaluadoPor || 'Recepción',
      responsable: 'Licdo. Juan Quiel',
      sortDate: matchingAcquisition.fechaRecepcion || '1900-01-01',
      isCustom: false,
    });
  }

  matchingVerifications.forEach((v) => {
    autoOperations.push({
      id: `OP-VER-${v.id}`,
      fecha: v.fechaVerificado || v.fechaRecibido || 'N/A',
      operacionText: '2',
      operacionNum: '2',
      tipo: '1. Interna',
      certificado: v.ordenCompraNo || v.idAsignado || 'RT-LSMCH-008',
      fechaProxima: '-',
      registradoPor: v.verificadoPor || 'Técnico Lab',
      responsable: v.revisadoPor || 'Licdo. Juan Quiel',
      sortDate: v.fechaVerificado || '1900-01-01',
      isCustom: false,
    });
  });

  // 5. Entradas de Certificados de Calibración RT-LSMCH-056
  const matchingCalibrationReports = calibrationReports.filter(
    (r) =>
      (r.equipmentId && r.equipmentId === eqId) ||
      (r.internalId && r.internalId === eqCode) ||
      (r.noActivoUtp && r.noActivoUtp !== 'No Aplica' && r.noActivoUtp === eqUtp)
  );

  matchingCalibrations.forEach((c) => {
    const matchingRep = matchingCalibrationReports.find(
      (r) => r.certificateNo === c.certificateNo || r.fechaCalibracion === c.date
    );
    const certFile = matchingRep?.fileData
      ? {
          fileData: matchingRep.fileData,
          fileName: matchingRep.fileName,
          fileSize: matchingRep.fileSize,
          fileType: matchingRep.fileType,
          certificateNo: matchingRep.certificateNo,
        }
      : currentEquipment?.certificateFile?.certificateNo === c.certificateNo
      ? currentEquipment.certificateFile
      : null;

    autoOperations.push({
      id: `OP-CAL-${c.id}`,
      fecha: c.date || 'N/A',
      operacionText: '1',
      operacionNum: '1',
      tipo: c.type && c.type.toLowerCase().includes('interna') ? '1. Interna' : '2. Externa',
      certificado: c.certificateNo || 'CERT-UTP-CAL',
      fechaProxima: c.nextDate || 'N/A',
      registradoPor: c.calibradoPor || 'LABM / Proveedor',
      responsable: 'Licdo. Juan Quiel',
      sortDate: c.date || '1900-01-01',
      isCustom: false,
      certificateFile: certFile,
    });
  });

  // Consolidar reportes de RT-LSMCH-056 que no estén duplicados en matchingCalibrations
  matchingCalibrationReports.forEach((rep) => {
    const alreadyIncluded = autoOperations.some(
      (op) => op.certificado && rep.certificateNo && op.certificado === rep.certificateNo
    );
    if (!alreadyIncluded) {
      autoOperations.push({
        id: `OP-REP-${rep.id}`,
        fecha: rep.fechaCalibracion || rep.fechaRecepcion || 'N/A',
        operacionText: '1',
        operacionNum: '1',
        tipo: '2. Externa',
        certificado: rep.certificateNo || 'CERT-CAL',
        fechaProxima: currentEquipment?.nextCalibrationDate || 'N/A',
        registradoPor: rep.calibradoPor || 'Laboratorio Calibrador',
        responsable: rep.revisionRt056?.aprobadoPor || rep.recibidoPor || 'Licdo. Juan Quiel',
        sortDate: rep.fechaCalibracion || rep.fechaRecepcion || '1900-01-01',
        isCustom: false,
        certificateFile: rep.fileData ? {
          fileData: rep.fileData,
          fileName: rep.fileName,
          fileSize: rep.fileSize,
          fileType: rep.fileType,
          certificateNo: rep.certificateNo,
        } : (currentEquipment?.certificateFile?.certificateNo === rep.certificateNo ? currentEquipment.certificateFile : null),
      });
    }
  });

  matchingMaintenances.forEach((m) => {
    const isCorrective = m.type && m.type.toLowerCase().includes('correct');
    autoOperations.push({
      id: `OP-MNT-${m.id}`,
      fecha: m.date || 'N/A',
      operacionText: isCorrective ? '4' : '3',
      operacionNum: isCorrective ? '4' : '3',
      tipo: '2. Externa',
      certificado: m.invoiceNo || m.id || 'INF-MNT',
      fechaProxima: m.nextDate || '-',
      registradoPor: m.technician || 'Técnico Especializado',
      responsable: 'Ing. Amir Atencio',
      sortDate: m.date || '1900-01-01',
      isCustom: false,
    });
  });

  const customOpsMap = new Set((editFormData.customOperations || []).map((o) => o.id));
  const deletedAutoIds = new Set(editFormData.deletedAutoOpIds || []);
  const filteredAutoOps = autoOperations.filter((a) => !customOpsMap.has(a.id) && !deletedAutoIds.has(a.id));
  const consolidatedOperations = [...(editFormData.customOperations || []).filter((o) => !deletedAutoIds.has(o.id)), ...filteredAutoOps];
  consolidatedOperations.sort((a, b) => new Date(b.sortDate || b.fecha) - new Date(a.sortDate || a.fecha));

  const categoryAbbr = () => {
    return getCategoryKey(currentEquipment);
  };

  // ESTILO DE ENCABEZADO COLOR CELESTE MUY CLARO (#e0f2fe / #0369a1)
  const headerCelesteStyle = {
    background: '#e0f2fe',
    color: '#0369a1',
    padding: '0.4rem 0.6rem',
    fontWeight: 'bold',
    fontSize: '0.88rem',
    border: '1px solid #000',
    borderTop: 'none',
    textTransform: 'uppercase',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ELEMENTO INVISIBLE PARA SUBIDA DE ARCHIVOS DE IMAGEN (PNG/JPG) */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/png, image/jpeg, image/jpg"
        onChange={handleImageFileChange}
        style={{ display: 'none' }}
      />

      {/* CONTROL PANEL BAR (NO PRINT) */}
      <div
        className="no-print glass-card"
        style={{
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText color="var(--primary)" size={24} /> HOJA DE VIDA DE LOS EQUIPOS (RT-LSMCH-001)
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
              Formato Oficial UTP — Enlazado dinámicamente mediante el Código de Identificación Interna ({eqCode}).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button onClick={() => setActiveSystemModule('hub')} className="btn btn-secondary" title="Volver al Portal Principal de Módulos">
              <ArrowLeft size={16} /> Volver al Hub
            </button>

            {currentRole.canEdit && (
              <button onClick={() => fileInputRef.current && fileInputRef.current.click()} className="btn btn-secondary" title="Subir foto del equipo en JPG o PNG">
                <Upload size={16} /> Subir Imagen (JPG/PNG)
              </button>
            )}

            {currentRole.canEdit && (
              <button onClick={() => setShowGeneralEditModal(true)} className="btn btn-secondary">
                <Edit3 size={16} /> Editar Ficha Completa
              </button>
            )}

            <button
              onClick={() => {
                setIsBatchPrinting(false);
                setTimeout(() => window.print(), 100);
              }}
              className="btn btn-primary"
              title="Imprimir solo la Hoja de Vida del equipo seleccionado"
            >
              <Printer size={16} /> Imprimir Ficha Actual ({eqCode})
            </button>

            <button
              onClick={() => {
                setIsBatchPrinting(true);
                setTimeout(() => {
                  window.print();
                  setTimeout(() => setIsBatchPrinting(false), 500);
                }, 300);
              }}
              className="btn btn-secondary"
              style={{ borderColor: '#0284c7', color: '#0284c7', fontWeight: 700, background: 'rgba(2, 132, 199, 0.08)' }}
              title={`Imprimir todas las Hojas de Vida del grupo ${selectedCategoryTab} (${categoryEquipments.length} equipos)`}
            >
              <Printer size={16} /> 📚 Imprimir Grupo [{selectedCategoryTab === 'ALL' ? 'TODOS' : selectedCategoryTab}] ({categoryEquipments.length} Equipos)
            </button>
          </div>
        </div>

        {/* 1. SELECCIÓN DE AGRUPACIÓN POR TIPO DE EQUIPO (TABS DE CATEGORÍA) */}
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Layers size={15} color="var(--accent)" /> AGRUPAR HOJAS DE VIDA POR TIPO DE EQUIPO:
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              className={`btn ${selectedCategoryTab === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
              onClick={() => handleSelectCategoryTab('ALL')}
            >
              TODOS LOS EQUIPOS ({equipments.length})
            </button>

            <button
              className={`btn ${selectedCategoryTab === 'EM' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
              onClick={() => handleSelectCategoryTab('EM')}
            >
              📊 MEDICIÓN (EM) ({equipments.filter((e) => getCategoryKey(e) === 'EM').length})
            </button>

            <button
              className={`btn ${selectedCategoryTab === 'EA' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
              onClick={() => handleSelectCategoryTab('EA')}
            >
              🛠️ AUXILIARES / CAMPO (EA) ({equipments.filter((e) => getCategoryKey(e) === 'EA').length})
            </button>

            <button
              className={`btn ${selectedCategoryTab === 'CR' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
              onClick={() => handleSelectCategoryTab('CR')}
            >
              🧪 CRISTALERÍA (CR) ({equipments.filter((e) => getCategoryKey(e) === 'CR').length})
            </button>

            <button
              className={`btn ${selectedCategoryTab === 'HE' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
              onClick={() => handleSelectCategoryTab('HE')}
            >
              🔧 HERRAMIENTAS (HE) ({equipments.filter((e) => getCategoryKey(e) === 'HE').length})
            </button>
          </div>
        </div>

        {/* Barra de Selección de Equipo en la Categoría Actual y Búsqueda */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
              Seleccionar Registro:
            </label>
            <select
              className="form-select"
              value={currentEquipment.id}
              onChange={(e) => {
                const eq = equipments.find((item) => item.id === e.target.value);
                if (eq) {
                  setCurrentEquipment(eq);
                  setSelectedEquipmentForResume(eq);
                }
              }}
              style={{ width: '100%', fontWeight: 700 }}
            >
              <optgroup label="EQUIPOS DE MEDICIÓN (EM)">
                {filteredEquipments.filter((e) => getCategoryKey(e) === 'EM').map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    [{eq.code}] ({eq.noActivoUtp || 'Sin Activo'}) — {eq.name}
                  </option>
                ))}
              </optgroup>

              <optgroup label="EQUIPOS AUXILIARES / CAMPO (EA)">
                {filteredEquipments.filter((e) => getCategoryKey(e) === 'EA').map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    [{eq.code}] ({eq.noActivoUtp || 'Sin Activo'}) — {eq.name}
                  </option>
                ))}
              </optgroup>

              <optgroup label="CRISTALERÍA (CR)">
                {filteredEquipments.filter((e) => getCategoryKey(e) === 'CR').map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    [{eq.code}] ({eq.noActivoUtp || 'Sin Activo'}) — {eq.name}
                  </option>
                ))}
              </optgroup>

              <optgroup label="HERRAMIENTAS (HE)">
                {filteredEquipments.filter((e) => getCategoryKey(e) === 'HE').map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    [{eq.code}] ({eq.noActivoUtp || 'Sin Activo'}) — {eq.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Buscar por código, activo o nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2rem', fontSize: '0.82rem' }}
            />
          </div>
        </div>

        {/* Resumen de enlaces detectados */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.75rem', background: 'var(--bg-input)', padding: '0.6rem 1rem', borderRadius: '6px' }}>
          <span><strong>Grupo Actual:</strong> <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{getCategoryLabel(categoryAbbr())}</span></span>
          <span><strong>Código Base:</strong> <span style={{ color: 'var(--primary)', fontFamily: 'monospace' }}>{eqCode}</span></span>
          <span><strong>Adquisición (RT-006):</strong> {matchingAcquisition ? '🟢 Vinculada' : '⚪ No registrada'}</span>
          <span><strong>Verificaciones (RT-008):</strong> {matchingVerifications.length} registro(s)</span>
          <span><strong>Calibraciones (DT-008):</strong> {matchingCalibrations.length} registro(s)</span>
          <span><strong>Mantenimientos:</strong> {matchingMaintenances.length} registro(s)</span>
          <span><strong>Certificados RT-056:</strong> {matchingCalibrationReports.length} registro(s)</span>
        </div>

        {/* TARJETA DE CERTIFICADO DE CALIBRACIÓN ACTIVO VINCULADO */}
        {(() => {
          const activeCertFile = currentEquipment?.certificateFile?.fileData
            ? currentEquipment.certificateFile
            : matchingCalibrationReports.find((r) => r.fileData)
            ? {
                fileData: matchingCalibrationReports.find((r) => r.fileData).fileData,
                fileName: matchingCalibrationReports.find((r) => r.fileData).fileName,
                fileSize: matchingCalibrationReports.find((r) => r.fileData).fileSize,
                fileType: matchingCalibrationReports.find((r) => r.fileData).fileType,
                certificateNo: matchingCalibrationReports.find((r) => r.fileData).certificateNo || currentEquipment?.certificateNo,
              }
            : null;

          if (!activeCertFile) return null;

          return (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.65rem 1rem',
                background: 'rgba(14, 165, 233, 0.1)',
                border: '1px solid rgba(14, 165, 233, 0.35)',
                borderRadius: '8px',
                flexWrap: 'wrap',
                gap: '0.6rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(14, 165, 233, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileCheck size={18} color="#0284c7" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    Certificado Oficial de Calibración Vinculado:
                    <span style={{ color: '#0284c7', fontFamily: 'monospace' }}>No. {activeCertFile.certificateNo || currentEquipment.certificateNo || 'Vigente'}</span>
                    <span style={{ fontSize: '0.68rem', padding: '0.1rem 0.35rem', background: '#0284c7', color: '#fff', borderRadius: '4px', fontWeight: 800 }}>
                      {activeCertFile.fileName?.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOC'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {activeCertFile.fileName || 'Archivo digital respaldado'} {activeCertFile.fileSize ? `(${activeCertFile.fileSize})` : ''} &bull; Sincronizado automáticamente desde Entrada de Certificados (RT-LSMCH-056)
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => handleOpenCertPreview(activeCertFile)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#0ea5e9', fontWeight: 700 }}
                >
                  <Eye size={13} /> Ver Certificado
                </button>
                <a
                  href={activeCertFile.fileData}
                  download={activeCertFile.fileName || `Certificado_${activeCertFile.certificateNo || eqCode}.pdf`}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Download size={13} /> Descargar
                </a>
              </div>
            </div>
          );
        })()}
      </div>

      {/* DOCUMENTO IMPRESO OFICIAL FORMATO RT-LSMCH-001 REVISIÓN 01 */}
      {(isBatchPrinting ? categoryEquipments : [currentEquipment]).map((eqItem, eqIndex) => {
        const isCurrent = eqItem.id === currentEquipment.id;
        const hd = eqItem.hojaDeVida || {};

        const docData = isCurrent
          ? editFormData
          : {
              name: eqItem.name || '',
              noActivoUtp: eqItem.noActivoUtp || '',
              code: eqItem.code || '',
              fabricante: eqItem.fabricante || eqItem.brand || '',
              model: eqItem.model || '',
              serial: eqItem.serial || '',
              serviceStartDate: eqItem.serviceStartDate || eqItem.lastCalibrationDate || '2023/02/21',
              manualExiste: hd.manualExiste || eqItem.manualDisponible || 'SI',
              manualIdioma: hd.manualIdioma || eqItem.manualIdioma || 'ESPAÑOL',
              manualIdiomaOtro: hd.manualIdiomaOtro || '',
              photo: eqItem.photo || hd.photo || '',
              aplicaciones:
                hd.aplicaciones ||
                eqItem.aplicaciones ||
                `Es un instrumento empleado en el laboratorio para ensayos de suelos y materiales (${eqItem.name}).`,
              guiaUsoOperacion:
                hd.guiaUsoOperacion ||
                eqItem.guiaUsoOperacion ||
                'Conforme a procedimiento interno del LSMCH y manual de fabricante.',
              modoMetrologico: hd.modoMetrologico || 'FUNCIONAMIENTO',
              unidad: hd.unidad || 'gramos',
              valorMinimo: hd.valorMinimo || '0.1',
              valorMaximo:
                hd.valorMaximo || (eqItem.capacidad ? String(eqItem.capacidad).replace(/[^0-9.]/g, '') : '8200'),
              resolucion: hd.resolucion || '0.01',
              tolerancia: hd.tolerancia || '± 0.05',
              calibracionTipo: hd.calibracionTipo || '2. Externa',
              calibracionFrecuencia: hd.calibracionFrecuencia || 'Años',
              verificacionTipo: hd.verificacionTipo || '1. Interna',
              verificacionFrecuencia: hd.verificacionFrecuencia || 'Semanas',
              mantenimientoTipo: hd.mantenimientoTipo || '2. Externa',
              mantenimientoFrecuencia: hd.mantenimientoFrecuencia || 'Años',
              observaciones: hd.observaciones || [
                '1. El equipo opera en ambiente controlado conforme a norma ISO/IEC 17025.',
                '2. Plan de mantenimiento preventivo y calibración al día.',
              ],
              reporteDanos: hd.reporteDanos || [],
              customOperations: hd.customOperations || [],
            };

        const docCode = docData.code || eqItem.code;
        const docUtp = docData.noActivoUtp || eqItem.noActivoUtp;
        const docId = eqItem.id;

        // 1. Recepciones y Adquisiciones RT-LSMCH-006
        const matchingAcqItem = acquisitions.find(
          (a) => (a.noIdAsignado && a.noIdAsignado === docCode) || (a.noActivoUtp && a.noActivoUtp === docUtp)
        );

        // 2. Verificaciones de Ingreso RT-LSMCH-008
        const matchingVerifsItem = verificationsRt008.filter(
          (v) => (v.idAsignado && v.idAsignado === docCode) || (v.serie && v.serie === docUtp)
        );

        // 3. Calibraciones DT-LSMCH-008
        const matchingCalsItem = calibrations.filter(
          (c) => (c.equipmentCode && c.equipmentCode === docCode) || (c.equipmentId && c.equipmentId === docId)
        );

        // 4. Mantenimientos
        const matchingMaintsItem = maintenances.filter(
          (m) => (m.equipmentCode && m.equipmentCode === docCode) || (m.equipmentId && m.equipmentId === docId)
        );

        const autoOpsItem = [];

        if (matchingAcqItem) {
          autoOpsItem.push({
            id: `OP-ACQ-${matchingAcqItem.id}`,
            fecha: matchingAcqItem.fechaRecepcion || 'N/A',
            operacionText: '2',
            operacionNum: '2',
            tipo: '2. Externa',
            certificado: `FAC/OC-${matchingAcqItem.id}`,
            fechaProxima: '-',
            registradoPor: matchingAcqItem.recibidoPor || matchingAcqItem.evaluadoPor || 'Recepción',
            responsable: 'Licdo. Juan Quiel',
            sortDate: matchingAcqItem.fechaRecepcion || '1900-01-01',
            isCustom: false,
          });
        }

        matchingVerifsItem.forEach((v) => {
          autoOpsItem.push({
            id: `OP-VER-${v.id}`,
            fecha: v.fechaVerificado || v.fechaRecibido || 'N/A',
            operacionText: '2',
            operacionNum: '2',
            tipo: '1. Interna',
            certificado: v.ordenCompraNo || v.idAsignado || 'RT-LSMCH-008',
            fechaProxima: '-',
            registradoPor: v.verificadoPor || 'Técnico Lab',
            responsable: v.revisadoPor || 'Licdo. Juan Quiel',
            sortDate: v.fechaVerificado || '1900-01-01',
            isCustom: false,
          });
        });

        // 5. Entradas de Certificados de Calibración RT-LSMCH-056
        const matchingRepsItem = calibrationReports.filter(
          (r) =>
            (r.equipmentId && r.equipmentId === docId) ||
            (r.internalId && r.internalId === docCode) ||
            (r.noActivoUtp && r.noActivoUtp !== 'No Aplica' && r.noActivoUtp === docUtp)
        );

        matchingCalsItem.forEach((c) => {
          const matchingRep = matchingRepsItem.find(
            (r) => r.certificateNo === c.certificateNo || r.fechaCalibracion === c.date
          );
          const certFile = matchingRep?.fileData
            ? {
                fileData: matchingRep.fileData,
                fileName: matchingRep.fileName,
                fileSize: matchingRep.fileSize,
                fileType: matchingRep.fileType,
                certificateNo: matchingRep.certificateNo,
              }
            : eqItem?.certificateFile?.certificateNo === c.certificateNo
            ? eqItem.certificateFile
            : null;

          autoOpsItem.push({
            id: `OP-CAL-${c.id}`,
            fecha: c.date || 'N/A',
            operacionText: '1',
            operacionNum: '1',
            tipo: c.type && c.type.toLowerCase().includes('interna') ? '1. Interna' : '2. Externa',
            certificado: c.certificateNo || 'CERT-UTP-CAL',
            fechaProxima: c.nextDate || 'N/A',
            registradoPor: c.calibradoPor || 'LABM / Proveedor',
            responsable: 'Licdo. Juan Quiel',
            sortDate: c.date || '1900-01-01',
            isCustom: false,
            certificateFile: certFile,
          });
        });

        matchingRepsItem.forEach((rep) => {
          const alreadyIncluded = autoOpsItem.some(
            (op) => op.certificado && rep.certificateNo && op.certificado === rep.certificateNo
          );
          if (!alreadyIncluded) {
            autoOpsItem.push({
              id: `OP-REP-${rep.id}`,
              fecha: rep.fechaCalibracion || rep.fechaRecepcion || 'N/A',
              operacionText: '1',
              operacionNum: '1',
              tipo: '2. Externa',
              certificado: rep.certificateNo || 'CERT-CAL',
              fechaProxima: eqItem?.nextCalibrationDate || 'N/A',
              registradoPor: rep.calibradoPor || 'Laboratorio Calibrador',
              responsable: rep.revisionRt056?.aprobadoPor || rep.recibidoPor || 'Licdo. Juan Quiel',
              sortDate: rep.fechaCalibracion || rep.fechaRecepcion || '1900-01-01',
              isCustom: false,
              certificateFile: rep.fileData ? {
                fileData: rep.fileData,
                fileName: rep.fileName,
                fileSize: rep.fileSize,
                fileType: rep.fileType,
                certificateNo: rep.certificateNo,
              } : (eqItem?.certificateFile?.certificateNo === rep.certificateNo ? eqItem.certificateFile : null),
            });
          }
        });

        matchingMaintsItem.forEach((m) => {
          const isCorrective = m.type && m.type.toLowerCase().includes('correct');
          autoOpsItem.push({
            id: `OP-MNT-${m.id}`,
            fecha: m.date || 'N/A',
            operacionText: isCorrective ? '4' : '3',
            operacionNum: isCorrective ? '4' : '3',
            tipo: '2. Externa',
            certificado: m.invoiceNo || m.id || 'INF-MNT',
            fechaProxima: m.nextDate || '-',
            registradoPor: m.technician || 'Técnico Especializado',
            responsable: 'Ing. Amir Atencio',
            sortDate: m.date || '1900-01-01',
            isCustom: false,
          });
        });

        const customOpsMapItem = new Set((docData.customOperations || []).map((o) => o.id));
        const deletedAutoIdsItem = new Set(docData.deletedAutoOpIds || []);
        const filteredAutoOpsItem = autoOpsItem.filter((a) => !customOpsMapItem.has(a.id) && !deletedAutoIdsItem.has(a.id));
        const consolidatedOpsItem = [
          ...(docData.customOperations || []).filter((o) => !deletedAutoIdsItem.has(o.id)),
          ...filteredAutoOpsItem,
        ];
        consolidatedOpsItem.sort((a, b) => new Date(b.sortDate || b.fecha) - new Date(a.sortDate || a.fecha));

        const catKeyItem = getCategoryKey(eqItem);

        return (
          <div
            key={eqItem.id}
            className="print-page"
            style={{
              background: '#ffffff',
              color: '#000000',
              padding: '2rem',
              borderRadius: '8px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
              fontFamily: 'Arial, sans-serif',
              maxWidth: '100%',
              marginBottom: isBatchPrinting ? '2.5rem' : '0',
              pageBreakAfter: 'always',
              breakAfter: 'page',
            }}
          >
            {/* ENCABEZADO OFICIAL DE TABLA 3 COLUMNAS */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: '1px' }}>
              <tbody>
                <tr>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase' }}>
                      UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
                    </div>
                  </td>
                  <td style={{ width: '56%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.1rem' }}>
                      REGISTROS TÉCNICOS
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                      RT-LSMCH-001
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                      Revisión 01
                    </div>
                  </td>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#b91c1c' }}>LSMCH</div>
                    <div style={{ fontSize: '0.65rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                    <div style={{ fontSize: '0.6rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', borderTop: '1px solid #000', paddingTop: '0.2rem' }}>
                      LABORATORIO DE SUELOS Y MATERIALES
                    </div>
                  </td>
                </tr>
                <tr>
                  <td colSpan="3" style={{ border: '1px solid #000', background: '#ffffff', textAlign: 'center', padding: '0.35rem', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'uppercase' }}>
                    HOJA DE VIDA DE LOS EQUIPOS
                  </td>
                </tr>
              </tbody>
            </table>

            {/* 1. INFORMACIÓN GENERAL (COLOR CELESTE MUY CLARO) */}
            <div style={{ ...headerCelesteStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>1. INFORMACIÓN GENERAL</span>
              {currentRole.canEdit && isCurrent && (
                <button onClick={() => setShowGeneralEditModal(true)} className="no-print btn btn-secondary" style={{ padding: '0.1rem 0.4rem', fontSize: '0.7rem', color: '#0369a1', borderColor: '#0369a1', background: '#ffffff' }}>
                  <Edit3 size={12} /> Editar Datos
                </button>
              )}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', borderTop: 'none', fontSize: '0.78rem' }}>
              <tbody>
                <tr>
                  <td colSpan="2" style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <strong>Nombre del Equipo:</strong> {docData.name || eqItem.name}
                  </td>
                </tr>
                <tr>
                  <td style={{ width: '50%', border: '1px solid #000', padding: '0.4rem' }}>
                    <strong>No. Activo UTP:</strong> {docData.noActivoUtp || eqItem.noActivoUtp || '171106'}
                  </td>
                  <td style={{ width: '50%', border: '1px solid #000', padding: '0.4rem' }}>
                    <strong>No. de Identificación Interna:</strong> <span style={{ fontWeight: 'bold' }}>{docData.code || eqItem.code}</span>
                  </td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <strong>MARCA:</strong> <span style={{ textDecoration: 'underline' }}>{docData.fabricante || eqItem.fabricante || eqItem.brand || 'RICE LAKE'}</span>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                      <div><strong>MODELO:</strong> <span style={{ textDecoration: 'underline' }}>{docData.model || eqItem.model || 'TP 8200'}</span></div>
                      <div><strong>NUMERO DE SERIE:</strong> <span style={{ textDecoration: 'underline' }}>{docData.serial || eqItem.serial || '1902224020'}</span></div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <strong>Fecha de inicio de servicio:</strong> {docData.serviceStartDate || eqItem.lastCalibrationDate || matchingAcqItem?.fechaRecepcion || '2023/02/21'}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <strong>EXISTE EL MANUAL DEL FABRICANTE:</strong>
                      <span
                        onClick={() => isCurrent && saveUpdatedHojaDeVida({ manualExiste: 'SI' })}
                        style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                      >
                        {docData.manualExiste === 'SI' ? '🔵 SI ( X )' : '⃝ SI'}
                      </span>
                      <span
                        onClick={() => isCurrent && saveUpdatedHojaDeVida({ manualExiste: 'NO' })}
                        style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                      >
                        {docData.manualExiste === 'NO' ? '🔵 NO ( X )' : '⃝ NO'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                      <strong>IDIOMA :</strong>
                      <span
                        onClick={() => isCurrent && saveUpdatedHojaDeVida({ manualIdioma: 'ESPAÑOL' })}
                        style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                      >
                        {docData.manualIdioma === 'ESPAÑOL' ? '🔵 ESPAÑOL ( X )' : '⃝ ESPAÑOL'}
                      </span>
                      <span
                        onClick={() => isCurrent && saveUpdatedHojaDeVida({ manualIdioma: 'INGLÉS' })}
                        style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                      >
                        {docData.manualIdioma === 'INGLÉS' ? '🔵 INGLÉS ( X )' : '⃝ INGLÉS'}
                      </span>
                      <span
                        onClick={() => isCurrent && saveUpdatedHojaDeVida({ manualIdioma: 'OTRO' })}
                        style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                      >
                        {docData.manualIdioma === 'OTRO' ? '🔵 OTRO ( X )' : '⃝ OTRO'} {docData.manualIdiomaOtro ? `__${docData.manualIdiomaOtro}__` : '______________________'}
                      </span>
                    </div>
                  </td>
                </tr>

                {/* FOTO DEL EQUIPO */}
                <tr>
                  <td colSpan="2" style={{ ...headerCelesteStyle, textAlign: 'center', fontSize: '0.8rem' }}>
                    FOTO DEL EQUIPO
                  </td>
                </tr>

                <tr>
                  <td colSpan="2" style={{ border: '1px solid #000', padding: '0.75rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        {/* Marco proporcional 12.5cm x 13.5cm en escala de documento */}
                        <img
                          src={docData.photo || eqItem.photo || 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80'}
                          alt={eqItem.name}
                          style={{
                            width: '12.5cm',
                            height: '13.5cm',
                            maxWidth: '320px',
                            maxHeight: '345px',
                            objectFit: 'cover',
                            border: '2px solid #000',
                            padding: '4px',
                            borderRadius: '4px',
                            background: '#f8fafc',
                          }}
                        />

                        {currentRole.canEdit && isCurrent && (
                          <button
                            onClick={() => fileInputRef.current && fileInputRef.current.click()}
                            className="no-print btn btn-primary"
                            style={{
                              position: 'absolute',
                              bottom: '10px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              fontSize: '0.72rem',
                              padding: '0.3rem 0.6rem',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <ImageIcon size={14} /> Cambiar Foto (JPG/PNG)
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td colSpan="2" style={{ border: '1px solid #000', padding: '0.5rem' }}>
                    <strong>APLICACIONES DEL EQUIPO:</strong>
                    <p style={{ margin: '0.3rem 0 0 0', fontStyle: 'italic', color: '#1e293b' }}>
                      {docData.aplicaciones}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td colSpan="2" style={{ border: '1px solid #000', padding: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                      <strong>CATEGORIA DEL EQUIPO:</strong>
                      <span onClick={() => isCurrent && updateEquipment(eqItem.id, { category: 'Equipos de Medición' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                        {catKeyItem === 'EM' ? '🔵 EM ( X )' : '⃝ EM'}
                      </span>
                      <span onClick={() => isCurrent && updateEquipment(eqItem.id, { category: 'Equipos de Campo y/o Auxiliares' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                        {catKeyItem === 'EA' ? '🔵 EA ( X )' : '⃝ EA'}
                      </span>
                      <span onClick={() => isCurrent && updateEquipment(eqItem.id, { category: 'Cristalería' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                        {catKeyItem === 'CR' ? '🔵 CR ( X )' : '⃝ CR'}
                      </span>
                      <span onClick={() => isCurrent && updateEquipment(eqItem.id, { category: 'Herramientas' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                        {catKeyItem === 'HE' ? '🔵 HE ( X )' : '⃝ HE'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.72rem', marginTop: '0.3rem', color: '#334155' }}>
                      <strong>EM:</strong> EQUIPO DE MEDICIÓN &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; <strong>EA:</strong> EQUIPO AUXILIAR &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; <strong>CR:</strong> CONSUMIBLES/REACTIVOS &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; <strong>HE:</strong> HERRAMIENTAS
                    </div>
                  </td>
                </tr>
                <tr>
                  <td colSpan="2" style={{ border: '1px solid #000', padding: '0.5rem' }}>
                    <strong>GUÍA DE USO USO Y OPERACIÓN DE EQUIPOS:</strong>
                    <p style={{ margin: '0.2rem 0 0 0', color: '#1e293b' }}>
                      {docData.guiaUsoOperacion}
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* PIE DE PÁGINA IMPRESO OFICIAL - PÁGINA 1 DE 4 */}
            <div className="print-page-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.2rem', paddingTop: '0.4rem', borderTop: '1px solid #cbd5e1', fontSize: '0.72rem', color: '#475569' }}>
              <span>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — RT-LSMCH-001 (Revisión 01)</span>
              <span className="print-footer-right" style={{ fontWeight: 'bold' }}>Página 1 de 4</span>
            </div>

            {/* SALTO DE PÁGINA PARA IMPRESIÓN PÁGINA 2 */}
            <div style={{ pageBreakBefore: 'always', marginTop: '1.5rem' }} />

            {/* ENCABEZADO OFICIAL DE SEGUNDA PÁGINA */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: '1px' }}>
              <tbody>
                <tr>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase' }}>
                      UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
                    </div>
                  </td>
                  <td style={{ width: '56%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.1rem' }}>
                      REGISTROS TÉCNICOS
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                      RT-LSMCH-001
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                      Revisión 01
                    </div>
                  </td>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#b91c1c' }}>LSMCH</div>
                    <div style={{ fontSize: '0.65rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                    <div style={{ fontSize: '0.6rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', borderTop: '1px solid #000', paddingTop: '0.2rem' }}>
                      LABORATORIO DE SUELOS Y MATERIALES
                    </div>
                  </td>
                </tr>
                <tr>
                  <td colSpan="3" style={{ border: '1px solid #000', background: '#ffffff', textAlign: 'center', padding: '0.35rem', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'uppercase' }}>
                    HOJA DE VIDA DE LOS EQUIPOS
                  </td>
                </tr>
              </tbody>
            </table>

            {/* 2. DATOS METROLÓGICOS O DE FUNCIONAMIENTO (COLOR CELESTE CLARO) */}
            <div style={headerCelesteStyle}>
              2. DATOS METROLÓGICOS O DE FUNCIONAMIENTO
            </div>

            <div style={{ border: '1px solid #000', borderTop: 'none', padding: '0.4rem 0.6rem', fontSize: '0.78rem', display: 'flex', gap: '2rem' }}>
              <span onClick={() => isCurrent && saveUpdatedHojaDeVida({ modoMetrologico: 'ESCALA' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                {docData.modoMetrologico === 'ESCALA' ? '🔵 ESCALA/RANGO DE MEDICIÓN ( X )' : '⃝ ESCALA/RANGO DE MEDICIÓN'}
              </span>
              <span onClick={() => isCurrent && saveUpdatedHojaDeVida({ modoMetrologico: 'FUNCIONAMIENTO' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                {docData.modoMetrologico === 'FUNCIONAMIENTO' ? '🔵 FUNCIONAMIENTO ( X )' : '⃝ FUNCIONAMIENTO'}
              </span>
            </div>

            {/* TABLA DE METROLOGÍA */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', borderTop: 'none', fontSize: '0.75rem', textAlign: 'center' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', fontWeight: 'bold' }}>
                  <th style={{ border: '1px solid #000', padding: '0.4rem' }}>UNIDAD</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem' }}>VALOR MÍNIMO</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem' }}>VALOR MÁXIMO</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem' }}>RESOLUCIÓN</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem' }}>TOLERANCIA</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{docData.unidad}</td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{docData.valorMinimo}</td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{docData.valorMaximo}</td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{docData.resolucion}</td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{docData.tolerancia}</td>
                </tr>
              </tbody>
            </table>

            {/* TABLA DE FRECUENCIA DE OPERACIÓN */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', borderTop: 'none', fontSize: '0.75rem' }}>
              <thead>
                <tr style={{ ...headerCelesteStyle, textAlign: 'left' }}>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '30%' }}>OPERACIÓN</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '30%' }}>TIPO</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '40%' }}>FRECUENCIA DE LA OPERACIÓN CADA:</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold' }}>
                    1. CALIBRACIÓN<br /><span style={{ fontSize: '0.68rem', fontWeight: 'normal' }}>(PROVEEDOR)</span>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div onClick={() => isCurrent && saveUpdatedHojaDeVida({ calibracionTipo: '1. Interna' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                      {docData.calibracionTipo.includes('Interna') ? '🔵 1. Interna ( X )' : '⃝ 1. Interna (_____)'}
                    </div>
                    <div onClick={() => isCurrent && saveUpdatedHojaDeVida({ calibracionTipo: '2. Externa' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                      {docData.calibracionTipo.includes('Externa') ? '🔵 2. Externa ( X )' : '⃝ 2. Externa (_____)'}
                    </div>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                      {['Uso', 'Días', 'Semanas', 'Meses', 'Años'].map((freq) => (
                        <span
                          key={freq}
                          onClick={() => isCurrent && saveUpdatedHojaDeVida({ calibracionFrecuencia: freq })}
                          style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                        >
                          {docData.calibracionFrecuencia === freq ? `🔵 ${freq} ( X )` : `⃝ ${freq}`}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold' }}>
                    2. VERIFICACIÓN O CONTROL<br /><span style={{ fontSize: '0.68rem', fontWeight: 'normal' }}>(PROVEEDOR)</span>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div onClick={() => isCurrent && saveUpdatedHojaDeVida({ verificacionTipo: '1. Interna' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                      {docData.verificacionTipo.includes('Interna') ? '🔵 1. Interna ( X )' : '⃝ 1. Interna (_____)'}
                    </div>
                    <div onClick={() => isCurrent && saveUpdatedHojaDeVida({ verificacionTipo: '2. Externa' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                      {docData.verificacionTipo.includes('Externa') ? '🔵 2. Externa ( X )' : '⃝ 2. Externa (_____)'}
                    </div>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                      {['Uso', 'Días', 'Semanas', 'Meses', 'Años'].map((freq) => (
                        <span
                          key={freq}
                          onClick={() => isCurrent && saveUpdatedHojaDeVida({ verificacionFrecuencia: freq })}
                          style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                        >
                          {docData.verificacionFrecuencia === freq ? `🔵 ${freq} ( X )` : `⃝ ${freq}`}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold' }}>
                    3. MANTENIMIENTO PREVENTIVO<br /><span style={{ fontSize: '0.68rem', fontWeight: 'normal' }}>(PROVEEDOR)</span>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div onClick={() => isCurrent && saveUpdatedHojaDeVida({ mantenimientoTipo: '1. Interna' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                      {docData.mantenimientoTipo.includes('Interna') ? '🔵 1. Interna ( X )' : '⃝ 1. Interna (_____)'}
                    </div>
                    <div onClick={() => isCurrent && saveUpdatedHojaDeVida({ mantenimientoTipo: '2. Externa' })} style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}>
                      {docData.mantenimientoTipo.includes('Externa') ? '🔵 2. Externa ( X )' : '⃝ 2. Externa (_____)'}
                    </div>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '0.4rem' }}>
                    <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                      {['Uso', 'Días', 'Semanas', 'Meses', 'Años'].map((freq) => (
                        <span
                          key={freq}
                          onClick={() => isCurrent && saveUpdatedHojaDeVida({ mantenimientoFrecuencia: freq })}
                          style={{ cursor: isCurrent ? 'pointer' : 'default', userSelect: 'none' }}
                        >
                          {docData.mantenimientoFrecuencia === freq ? `🔵 ${freq} ( X )` : `⃝ ${freq}`}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* PIE DE PÁGINA IMPRESO OFICIAL - PÁGINA 2 DE 4 */}
            <div className="print-page-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.2rem', paddingTop: '0.4rem', borderTop: '1px solid #cbd5e1', fontSize: '0.72rem', color: '#475569' }}>
              <span>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — RT-LSMCH-001 (Revisión 01)</span>
              <span className="print-footer-right" style={{ fontWeight: 'bold' }}>Página 2 de 4</span>
            </div>

            {/* SALTO DE PÁGINA PARA IMPRESIÓN PÁGINA 3 */}
            <div style={{ pageBreakBefore: 'always', marginTop: '1.5rem' }} />

            {/* ENCABEZADO OFICIAL DE TERCERA PÁGINA */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: '1px' }}>
              <tbody>
                <tr>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase' }}>
                      UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
                    </div>
                  </td>
                  <td style={{ width: '56%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.1rem' }}>
                      REGISTROS TÉCNICOS
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                      RT-LSMCH-001
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                      Revisión 01
                    </div>
                  </td>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#b91c1c' }}>LSMCH</div>
                    <div style={{ fontSize: '0.65rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                    <div style={{ fontSize: '0.6rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', borderTop: '1px solid #000', paddingTop: '0.2rem' }}>
                      LABORATORIO DE SUELOS Y MATERIALES
                    </div>
                  </td>
                </tr>
                <tr>
                  <td colSpan="3" style={{ border: '1px solid #000', background: '#ffffff', textAlign: 'center', padding: '0.35rem', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'uppercase' }}>
                    HOJA DE VIDA DE LOS EQUIPOS
                  </td>
                </tr>
              </tbody>
            </table>

            {/* 3. RESULTADOS DEL TIPO DE OPERACIÓN REALIZADA AL EQUIPO (COLOR CELESTE CLARO) */}
            <div style={{ ...headerCelesteStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>3. RESULTADOS DEL TIPO DE OPERACIÓN REALIZADA AL EQUIPO</span>
              {currentRole.canEdit && isCurrent && (
                <button onClick={() => setShowAddOpModal(true)} className="no-print btn btn-secondary" style={{ padding: '0.1rem 0.5rem', fontSize: '0.7rem', color: '#0f172a', borderColor: '#0f172a', background: 'rgba(255,255,255,0.7)' }}>
                  <Plus size={12} /> Agregar Operación
                </button>
              )}
            </div>
            <div style={{ border: '1px solid #000', borderTop: 'none', padding: '0.35rem 0.6rem', fontSize: '0.7rem', background: '#f8fafc', fontWeight: 'bold' }}>
              OPERACIÓN: 1. CALIBRACION; 2. VERIFICACION/CONTROL; 3. MANTENIMIENTO PREVENTIVO 4. MANTENIMIENTO CORRECTIVO<br />
              TIPO: 1. Interna &nbsp;&nbsp;&nbsp;&nbsp; 2. Externa
            </div>

            {/* TABLA HISTÓRICA CONSOLIDAD UNIFICADA DE EVENTOS */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', borderTop: 'none', fontSize: '0.72rem', textAlign: 'center' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', fontWeight: 'bold' }}>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '14%' }}>Fecha de la última operación (año/mes/día)</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '14%', textAlign: 'center' }}>Operación Realizada</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '10%' }}>Tipo</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '22%' }}>Certificado / Constancia (Autorización de uso, cuando se requiera)</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '13%' }}>Fecha Próxima Operación (año/mes/día)</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '11%' }}>Registrado por:</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '11%' }}>Responsable técnico o Personal Autorizado</th>
                  <th className="no-print" style={{ border: '1px solid #000', padding: '0.4rem', width: '5%' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {consolidatedOpsItem.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ border: '1px solid #000', padding: '0.6rem', color: '#64748b' }}>
                      Sin operaciones registradas. Haz clic en "Agregar Operación" para ingresar un registro manual.
                    </td>
                  </tr>
                ) : (
                  consolidatedOpsItem.map((op) => (
                    <tr key={op.id}>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{op.fecha}</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', textAlign: 'center', fontSize: '0.92rem' }} title={OPERACION_LABELS[getOperacionNumber(op)] || `Operación ${getOperacionNumber(op)}`}>
                        {getOperacionNumber(op)}
                      </td>
                      <td
                        style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', textAlign: 'center', fontSize: '0.92rem' }}
                        title={TIPO_LABELS[getTipoNumber(op)] || `Tipo ${getTipoNumber(op)}`}
                      >
                        {getTipoNumber(op)}
                      </td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', fontWeight: 'bold', fontFamily: 'monospace' }}>
                        <div>{op.certificado}</div>
                        {op.certificateFile?.fileData && (
                          <div className="no-print" style={{ marginTop: '0.25rem' }}>
                            <button
                              type="button"
                              onClick={() => handleOpenCertPreview(op.certificateFile)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                fontSize: '0.68rem',
                                background: '#e0f2fe',
                                color: '#0369a1',
                                border: '1px solid #7dd3fc',
                                padding: '0.15rem 0.45rem',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 700,
                              }}
                              title={`Ver certificado digital adjunto: ${op.certificateFile.fileName || 'PDF'}`}
                            >
                              <FileCheck size={11} /> Ver Certificado
                            </button>
                          </div>
                        )}
                      </td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{op.fechaProxima}</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{op.registradoPor}</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{op.responsable}</td>
                      <td className="no-print" style={{ border: '1px solid #000', padding: '0.2rem' }}>
                        {currentRole.canEdit && isCurrent && (
                          <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                            <button onClick={() => handleStartEditOperation(op)} className="btn btn-secondary" style={{ padding: '0.2rem 0.35rem', color: '#0284c7' }} title="Editar operación">
                              <Edit3 size={12} />
                            </button>
                            <button onClick={() => handleRemoveCustomOperation(op.id)} className="btn btn-secondary" style={{ padding: '0.2rem 0.35rem', color: '#ef4444' }} title="Eliminar operación">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* PIE DE PÁGINA IMPRESO OFICIAL - PÁGINA 3 DE 4 */}
            <div className="print-page-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.2rem', paddingTop: '0.4rem', borderTop: '1px solid #cbd5e1', fontSize: '0.72rem', color: '#475569' }}>
              <span>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — RT-LSMCH-001 (Revisión 01)</span>
              <span className="print-footer-right" style={{ fontWeight: 'bold' }}>Página 3 de 4</span>
            </div>

            {/* SALTO DE PÁGINA PARA IMPRESIÓN PÁGINA 4 */}
            <div style={{ pageBreakBefore: 'always', marginTop: '1.5rem' }} />

            {/* ENCABEZADO OFICIAL DE CUARTA PÁGINA */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: '1px' }}>
              <tbody>
                <tr>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <img src="/utp-logo.png" alt="UTP Logo" style={{ maxHeight: '55px', maxWidth: '100%', objectFit: 'contain' }} />
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', textTransform: 'uppercase' }}>
                      UNIVERSIDAD TECNOLÓGICA DE PANAMÁ
                    </div>
                  </td>
                  <td style={{ width: '56%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '0.1rem' }}>
                      REGISTROS TÉCNICOS
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                      RT-LSMCH-001
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                      Revisión 01
                    </div>
                  </td>
                  <td style={{ width: '22%', border: '1px solid #000', textAlign: 'center', padding: '0.4rem', verticalAlign: 'middle' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#b91c1c' }}>LSMCH</div>
                    <div style={{ fontSize: '0.65rem', color: '#0369a1', fontWeight: 'bold' }}>Laboratorio de Suelos y Materiales</div>
                    <div style={{ fontSize: '0.6rem', color: '#047857', fontWeight: 'bold' }}>Chiriquí</div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 'bold', marginTop: '0.2rem', borderTop: '1px solid #000', paddingTop: '0.2rem' }}>
                      LABORATORIO DE SUELOS Y MATERIALES
                    </div>
                  </td>
                </tr>
                <tr>
                  <td colSpan="3" style={{ border: '1px solid #000', background: '#ffffff', textAlign: 'center', padding: '0.35rem', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'uppercase' }}>
                    HOJA DE VIDA DE LOS EQUIPOS
                  </td>
                </tr>
              </tbody>
            </table>

            {/* SECCIÓN OBSERVACIONES Y REPORTE DE DAÑOS */}
            <div style={{ border: '1px solid #000', padding: '0.6rem', fontSize: '0.78rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <strong style={{ fontSize: '0.85rem' }}>OBSERVACIONES:</strong>
                {currentRole.canEdit && isCurrent && (
                  <div className="no-print" style={{ display: 'flex', gap: '0.4rem', width: '350px' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Agregar nueva observación..."
                      value={newObsInput}
                      onChange={(e) => setNewObsInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleAddObservation(); }}
                      style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                    />
                    <button onClick={handleAddObservation} className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                      <Plus size={12} /> Agregar
                    </button>
                  </div>
                )}
              </div>

              <div style={{ marginTop: '0.4rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {docData.observaciones.map((obs, idx) => {
                  const cleanText = obs.replace(/^\d+\.\s*/, '');
                  const isEditingThis = isCurrent && editingObsIndex === idx;

                  return (
                    <div key={idx} style={{ borderBottom: '1px dotted #cbd5e1', paddingBottom: '0.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                      {isEditingThis ? (
                        <div style={{ display: 'flex', gap: '0.4rem', width: '100%', alignItems: 'center' }}>
                          <span style={{ fontWeight: 'bold' }}>{idx + 1}.</span>
                          <input
                            type="text"
                            className="form-input"
                            value={editingObsText}
                            onChange={(e) => setEditingObsText(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSaveEditObservation(idx); }}
                            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', flex: 1 }}
                            autoFocus
                          />
                          <button onClick={() => handleSaveEditObservation(idx)} className="btn btn-primary" style={{ padding: '0.2rem 0.5rem' }} title="Guardar cambios">
                            <Check size={14} />
                          </button>
                          <button onClick={() => setEditingObsIndex(null)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} title="Cancelar">
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span><strong>{idx + 1}.</strong> {cleanText}</span>
                          {currentRole.canEdit && isCurrent && (
                            <div className="no-print" style={{ display: 'flex', gap: '0.25rem' }}>
                              <button onClick={() => handleStartEditObservation(idx, cleanText)} className="btn btn-secondary" style={{ padding: '0.1rem 0.3rem', color: '#0284c7', border: 'none' }} title="Editar observación">
                                <Edit3 size={12} />
                              </button>
                              <button onClick={() => handleRemoveObservation(idx)} className="btn btn-secondary" style={{ padding: '0.1rem 0.3rem', color: '#ef4444', border: 'none' }} title="Eliminar observación">
                                <Trash2 size={12} />
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
                {docData.observaciones.length === 0 && (
                  <div style={{ padding: '0.4rem 0', color: '#94a3b8', fontStyle: 'italic', fontSize: '0.75rem' }}>
                    Sin observaciones registradas. Utilice la barra superior para agregar una nueva observación.
                  </div>
                )}
              </div>
            </div>

            {/* 4. REPORTE DE DAÑOS (COLOR CELESTE CLARO) */}
            <div style={{ ...headerCelesteStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>4. REPORTE DE DAÑOS</span>
              {currentRole.canEdit && isCurrent && (
                <button onClick={() => setShowAddDamageModal(true)} className="no-print btn btn-secondary" style={{ padding: '0.1rem 0.5rem', fontSize: '0.7rem', color: '#0f172a', borderColor: '#0f172a', background: 'rgba(255,255,255,0.7)' }}>
                  <Plus size={12} /> Agregar Reporte de Daño
                </button>
              )}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000', borderTop: 'none', fontSize: '0.72rem', textAlign: 'center' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', fontWeight: 'bold' }}>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '14%' }}>Fecha (año/mes/día)</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '30%' }}>Descripción del daño</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '18%' }}>Revisado por:</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '18%' }}>Comentarios</th>
                  <th style={{ border: '1px solid #000', padding: '0.4rem', width: '15%' }}>Responsable técnico o Personal Autorizado</th>
                  <th className="no-print" style={{ border: '1px solid #000', padding: '0.4rem', width: '5%' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {docData.reporteDanos && docData.reporteDanos.length > 0 ? (
                  docData.reporteDanos.map((rd, i) => (
                    <tr key={rd.id || i}>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{rd.fecha}</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'left' }}>{rd.descripcion}</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{rd.revisadoPor}</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'left' }}>{rd.comentarios}</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{rd.responsable}</td>
                      <td className="no-print" style={{ border: '1px solid #000', padding: '0.2rem' }}>
                        {currentRole.canEdit && isCurrent && (
                          <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                            <button onClick={() => handleStartEditDamage(rd, i)} className="btn btn-secondary" style={{ padding: '0.2rem 0.35rem', color: '#0284c7' }} title="Editar reporte de daño">
                              <Edit3 size={12} />
                            </button>
                            <button onClick={() => handleRemoveDamageReport(rd.id || i)} className="btn btn-secondary" style={{ padding: '0.2rem 0.35rem', color: '#ef4444' }} title="Eliminar reporte de daño">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.5rem', color: '#64748b' }} colSpan="6">
                      Sin reportes de daños registrados. Haz clic en "Agregar Reporte de Daño" para registrar una novedad.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* SECCIÓN DE FIRMAS Y RESPONSABLES OFICIALES */}
            <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', textAlign: 'center', fontSize: '0.78rem' }}>
              <div>
                <div style={{ borderBottom: '1px solid #000', marginBottom: '0.3rem', height: '40px' }} />
                <div><strong>LICDO. JUAN QUIEL</strong></div>
                <div style={{ color: '#475569' }}>Responsable Técnico (Metrología)</div>
                <div style={{ color: '#64748b', fontSize: '0.68rem' }}>UTP - LSMCH Chiriquí</div>
              </div>

              <div>
                <div style={{ borderBottom: '1px solid #000', marginBottom: '0.3rem', height: '40px' }} />
                <div><strong>ING. AMIR ATENCIO</strong></div>
                <div style={{ color: '#475569' }}>Jefe de Laboratorio / Representante SG</div>
                <div style={{ color: '#64748b', fontSize: '0.68rem' }}>UTP - LSMCH Chiriquí</div>
              </div>
            </div>

            {/* PIE DE PÁGINA IMPRESO OFICIAL - PÁGINA 4 DE 4 */}
            <div className="print-page-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem', paddingTop: '0.4rem', borderTop: '1px solid #cbd5e1', fontSize: '0.72rem', color: '#475569' }}>
              <span>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ — RT-LSMCH-001 (Revisión 01)</span>
              <span className="print-footer-right" style={{ fontWeight: 'bold' }}>Página 4 de 4</span>
            </div>
          </div>
        );
      })}

      {/* MODAL DE EDICIÓN GENERAL SECCIÓN 1 Y 2 */}
      {showGeneralEditModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '850px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Edit3 color="var(--primary)" size={20} /> Editar Ficha RT-LSMCH-001 [{editFormData.code}]
              </h3>
              <button onClick={() => setShowGeneralEditModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Sección 1 Form Parameters */}
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '8px' }}>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>1. Información General del Equipo</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Nombre del Equipo</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.name}
                      onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">No. Activo UTP</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.noActivoUtp}
                      onChange={(e) => setEditFormData({ ...editFormData, noActivoUtp: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Código ID Interno</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.code}
                      onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Marca</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.fabricante}
                      onChange={(e) => setEditFormData({ ...editFormData, fabricante: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Modelo</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.model}
                      onChange={(e) => setEditFormData({ ...editFormData, model: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">No. de Serie</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.serial}
                      onChange={(e) => setEditFormData({ ...editFormData, serial: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Fecha Inicio Servicio</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.serviceStartDate}
                      onChange={(e) => setEditFormData({ ...editFormData, serviceStartDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">¿Existe Manual?</label>
                    <select
                      className="form-select"
                      value={editFormData.manualExiste}
                      onChange={(e) => setEditFormData({ ...editFormData, manualExiste: e.target.value })}
                    >
                      <option value="SI">SI</option>
                      <option value="NO">NO</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Idioma Manual</label>
                    <select
                      className="form-select"
                      value={editFormData.manualIdioma}
                      onChange={(e) => setEditFormData({ ...editFormData, manualIdioma: e.target.value })}
                    >
                      <option value="ESPAÑOL">ESPAÑOL</option>
                      <option value="INGLÉS">INGLÉS</option>
                      <option value="OTRO">OTRO</option>
                    </select>
                  </div>

                  <div style={{ gridColumn: 'span 3' }}>
                    <label className="form-label">Fotografía del Equipo (Subir PNG/JPG o ingresar URL)</label>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="https://... o sube una imagen PNG/JPG"
                        value={editFormData.photo}
                        onChange={(e) => setEditFormData({ ...editFormData, photo: e.target.value })}
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current && fileInputRef.current.click()}
                        className="btn btn-secondary"
                        style={{ whiteSpace: 'nowrap' }}
                      >
                        <Upload size={14} /> Subir PNG/JPG
                      </button>
                    </div>
                  </div>

                  <div style={{ gridColumn: 'span 3' }}>
                    <label className="form-label">Aplicaciones del Equipo</label>
                    <textarea
                      className="form-input"
                      rows={2}
                      value={editFormData.aplicaciones}
                      onChange={(e) => setEditFormData({ ...editFormData, aplicaciones: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: 'span 3' }}>
                    <label className="form-label">Guía de Uso y Operación</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.guiaUsoOperacion}
                      onChange={(e) => setEditFormData({ ...editFormData, guiaUsoOperacion: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Sección 2 Form Parameters */}
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '8px' }}>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>2. Especificaciones Metrológicas y Frecuencias</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Unidad de Medida</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.unidad}
                      onChange={(e) => setEditFormData({ ...editFormData, unidad: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Valor Mínimo</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.valorMinimo}
                      onChange={(e) => setEditFormData({ ...editFormData, valorMinimo: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Valor Máximo</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.valorMaximo}
                      onChange={(e) => setEditFormData({ ...editFormData, valorMaximo: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Resolución</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.resolucion}
                      onChange={(e) => setEditFormData({ ...editFormData, resolucion: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Tolerancia</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.tolerancia}
                      onChange={(e) => setEditFormData({ ...editFormData, tolerancia: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Frecuencia Calibración</label>
                    <select
                      className="form-select"
                      value={editFormData.calibracionFrecuencia}
                      onChange={(e) => setEditFormData({ ...editFormData, calibracionFrecuencia: e.target.value })}
                    >
                      <option value="Años">Años</option>
                      <option value="Meses">Meses</option>
                      <option value="Semanas">Semanas</option>
                      <option value="Días">Días</option>
                      <option value="Uso">Uso</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Guardar */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
                <button onClick={() => setShowGeneralEditModal(false)} className="btn btn-secondary">Cancelar</button>
                <button onClick={handleSaveGeneralForm} className="btn btn-primary">
                  <Save size={16} /> Guardar Cambios en Ficha
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA AGREGAR OPERACIÓN (SECCIÓN 3) */}
      {showAddOpModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus color="var(--primary)" size={20} /> Agregar Operación a Sección 3 [{editFormData.code}]
              </h3>
              <button onClick={() => setShowAddOpModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Fecha (año/mes/día)</label>
                <input
                  type="date"
                  className="form-input"
                  value={newOpFormData.fecha}
                  onChange={(e) => setNewOpFormData({ ...newOpFormData, fecha: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700 }}>
                  Operación Realizada (Solo Número)
                </label>
                <select
                  className="form-select"
                  value={newOpFormData.operacionNum}
                  onChange={(e) => setNewOpFormData({ ...newOpFormData, operacionNum: e.target.value, operacionText: e.target.value })}
                >
                  <option value="1">1 — CALIBRACION</option>
                  <option value="2">2 — VERIFICACION / CONTROL</option>
                  <option value="3">3 — MANTENIMIENTO PREVENTIVO</option>
                  <option value="4">4 — MANTENIMIENTO CORRECTIVO</option>
                </select>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  * En la tabla de la Hoja de Vida se registrará y mostrará únicamente el número (1, 2, 3 ó 4).
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700 }}>
                  Tipo (Solo Número)
                </label>
                <select
                  className="form-select"
                  value={getTipoNumber(newOpFormData.tipo)}
                  onChange={(e) => setNewOpFormData({ ...newOpFormData, tipo: e.target.value, tipoNum: e.target.value })}
                >
                  <option value="1">1 — Interna</option>
                  <option value="2">2 — Externa</option>
                </select>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  * En la tabla de la Hoja de Vida se registrará y mostrará únicamente el número (1 ó 2).
                </div>
              </div>

              <div>
                <label className="form-label">Certificado / Constancia / OC</label>
                <input
                  type="text"
                  className="form-input"
                  value={newOpFormData.certificado}
                  onChange={(e) => setNewOpFormData({ ...newOpFormData, certificado: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Fecha Próxima Operación</label>
                <input
                  type="date"
                  className="form-input"
                  value={newOpFormData.fechaProxima}
                  onChange={(e) => setNewOpFormData({ ...newOpFormData, fechaProxima: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Registrado por:</label>
                <input
                  type="text"
                  className="form-input"
                  value={newOpFormData.registradoPor}
                  onChange={(e) => setNewOpFormData({ ...newOpFormData, registradoPor: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Responsable Técnico o Personal Autorizado</label>
                <input
                  type="text"
                  className="form-input"
                  value={newOpFormData.responsable}
                  onChange={(e) => setNewOpFormData({ ...newOpFormData, responsable: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowAddOpModal(false)} className="btn btn-secondary">Cancelar</button>
              <button onClick={handleAddCustomOperation} className="btn btn-primary">
                <Save size={16} /> Guardar Operación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA AGREGAR REPORTE DE DAÑO (SECCIÓN 4) */}
      {showAddDamageModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle color="#ef4444" size={20} /> Registrar Reporte de Daño (Sección 4)
              </h3>
              <button onClick={() => setShowAddDamageModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Fecha del Incidente/Daño</label>
                <input
                  type="date"
                  className="form-input"
                  value={newDamageFormData.fecha}
                  onChange={(e) => setNewDamageFormData({ ...newDamageFormData, fecha: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Revisado por:</label>
                <input
                  type="text"
                  className="form-input"
                  value={newDamageFormData.revisadoPor}
                  onChange={(e) => setNewDamageFormData({ ...newDamageFormData, revisadoPor: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Descripción del Daño</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Describa la falla, avería o daño observado..."
                  value={newDamageFormData.descripcion}
                  onChange={(e) => setNewDamageFormData({ ...newDamageFormData, descripcion: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Comentarios / Acción Tomada</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Acción correctiva o estado del reporte..."
                  value={newDamageFormData.comentarios}
                  onChange={(e) => setNewDamageFormData({ ...newDamageFormData, comentarios: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Responsable Técnico Autorizado</label>
                <input
                  type="text"
                  className="form-input"
                  value={newDamageFormData.responsable}
                  onChange={(e) => setNewDamageFormData({ ...newDamageFormData, responsable: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowAddDamageModal(false)} className="btn btn-secondary">Cancelar</button>
              <button onClick={handleAddDamageReport} className="btn btn-primary" style={{ background: '#ef4444', borderColor: '#ef4444' }}>
                <Save size={16} /> Guardar Reporte de Daño
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA EDITAR OPERACIÓN (SECCIÓN 3) */}
      {showEditOpModal && editingOpData && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Edit3 color="var(--primary)" size={20} /> Editar Operación (Sección 3) [{editFormData.code}]
              </h3>
              <button onClick={() => setShowEditOpModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Fecha (año/mes/día)</label>
                <input
                  type="date"
                  className="form-input"
                  value={editingOpData.fecha}
                  onChange={(e) => setEditingOpData({ ...editingOpData, fecha: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700 }}>
                  Operación Realizada (Solo Número)
                </label>
                <select
                  className="form-select"
                  value={editingOpData.operacionNum}
                  onChange={(e) => setEditingOpData({ ...editingOpData, operacionNum: e.target.value, operacionText: e.target.value })}
                >
                  <option value="1">1 — CALIBRACION</option>
                  <option value="2">2 — VERIFICACION / CONTROL</option>
                  <option value="3">3 — MANTENIMIENTO PREVENTIVO</option>
                  <option value="4">4 — MANTENIMIENTO CORRECTIVO</option>
                </select>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  * En la tabla de la Hoja de Vida se registrará y mostrará únicamente el número (1, 2, 3 ó 4).
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 700 }}>
                  Tipo (Solo Número)
                </label>
                <select
                  className="form-select"
                  value={getTipoNumber(editingOpData.tipo)}
                  onChange={(e) => setEditingOpData({ ...editingOpData, tipo: e.target.value, tipoNum: e.target.value })}
                >
                  <option value="1">1 — Interna</option>
                  <option value="2">2 — Externa</option>
                </select>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  * En la tabla de la Hoja de Vida se registrará y mostrará únicamente el número (1 ó 2).
                </div>
              </div>

              <div>
                <label className="form-label">Certificado / Constancia / OC</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingOpData.certificado}
                  onChange={(e) => setEditingOpData({ ...editingOpData, certificado: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Fecha Próxima Operación</label>
                <input
                  type="date"
                  className="form-input"
                  value={editingOpData.fechaProxima}
                  onChange={(e) => setEditingOpData({ ...editingOpData, fechaProxima: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Registrado por:</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingOpData.registradoPor}
                  onChange={(e) => setEditingOpData({ ...editingOpData, registradoPor: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Responsable Técnico o Personal Autorizado</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingOpData.responsable}
                  onChange={(e) => setEditingOpData({ ...editingOpData, responsable: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowEditOpModal(false)} className="btn btn-secondary">Cancelar</button>
              <button onClick={handleSaveEditOperation} className="btn btn-primary">
                <Save size={16} /> Guardar Cambios en Operación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA EDITAR REPORTE DE DAÑO (SECCIÓN 4) */}
      {showEditDamageModal && editingDamageData && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Edit3 color="var(--primary)" size={20} /> Editar Reporte de Daño (Sección 4)
              </h3>
              <button onClick={() => setShowEditDamageModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Fecha del Incidente/Daño</label>
                <input
                  type="date"
                  className="form-input"
                  value={editingDamageData.fecha}
                  onChange={(e) => setEditingDamageData({ ...editingDamageData, fecha: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Revisado por:</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingDamageData.revisadoPor}
                  onChange={(e) => setEditingDamageData({ ...editingDamageData, revisadoPor: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Descripción del Daño</label>
                <textarea
                  className="form-input"
                  rows={2}
                  value={editingDamageData.descripcion}
                  onChange={(e) => setEditingDamageData({ ...editingDamageData, descripcion: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Comentarios / Acción Tomada</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingDamageData.comentarios}
                  onChange={(e) => setEditingDamageData({ ...editingDamageData, comentarios: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Responsable Técnico Autorizado</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingDamageData.responsable}
                  onChange={(e) => setEditingDamageData({ ...editingDamageData, responsable: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowEditDamageModal(false)} className="btn btn-secondary">Cancelar</button>
              <button onClick={handleSaveEditDamage} className="btn btn-primary">
                <Save size={16} /> Guardar Cambios en Reporte
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA VER EL CERTIFICADO DIGITAL ADJUNTO (PDF / IMAGEN) EN HOJA DE VIDA */}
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
                    Vinculado a Hoja de Vida: {currentEquipment?.code} — {currentEquipment?.name}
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
                Documento respaldado &bull; Vinculado a Hoja de Vida <strong>RT-LSMCH-001</strong>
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
