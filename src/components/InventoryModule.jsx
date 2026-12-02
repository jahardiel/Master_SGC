import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_PREFIXES, EQUIPMENT_STATUS } from '../data/initialData';
import * as XLSX from 'xlsx';
import {
  Boxes,
  Plus,
  Search,
  Filter,
  FileSpreadsheet,
  Edit,
  Trash2,
  FileText,
  GraduationCap,
  Upload,
  CheckCircle2,
  Download,
  AlertOctagon,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Award,
  Calendar,
} from 'lucide-react';

const normalizeHeader = (str) => {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
};

export const InventoryModule = () => {
  const {
    equipments,
    currentRole,
    addEquipment,
    addMultipleEquipments,
    updateEquipment,
    deleteEquipment,
    deleteMultipleEquipments,
    linkEquipmentsToCalibrationProgram,
    setActiveModule,
    setSelectedEquipmentForResume,
    logAction,
  } = useApp();

  const [activeTab, setActiveTab] = useState(CATEGORIES.CRISTALERIA);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);

  // Selección Múltiple y Borrado por Casilla
  const [selectedIds, setSelectedIds] = useState([]);

  // Importador & Conversor de Excel con Prefijos Oficiales EM / EA / CR / HE
  const [showImportModal, setShowImportModal] = useState(false);
  const [importPreview, setImportPreview] = useState([]);
  const [rawExcelHeaders, setRawExcelHeaders] = useState([]);
  const [importFileName, setImportFileName] = useState('');
  const [importCategory, setImportCategory] = useState(CATEGORIES.MEDICION);
  const [autoLinkImportCalib, setAutoLinkImportCalib] = useState(true);
  const [autoLinkCreateCalib, setAutoLinkCreateCalib] = useState(true);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    code: '',
    noActivoUtp: 'No Aplica',
    name: '',
    softwareVersion: '',
    category: CATEGORIES.CRISTALERIA,
    fabricante: '',
    brand: '',
    model: '',
    serial: '',
    capacidad: '',
    rangos: '',
    location: 'AREA-1',
    responsible: 'Licdo. Juan Quiel (Responsable Técnico)',
    metodoMantenimiento: '',
    metodoCalibracion: '',
    periodoCalibracion: '24 meses',
    lastCalibrationDate: '',
    nextCalibrationDate: '',
    calibradoPor: '',
    materialReferencia: '',
    status: EQUIPMENT_STATUS.OPERATIVO,
    photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80',
    specifications: {},
  });

  // Paginación (10, 25, 50, 100 o Todos)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const filteredEquipments = equipments.filter((eq) => {
    const matchesTab = activeTab === 'ALL' || eq.category === activeTab;
    const matchesStatus = statusFilter === 'ALL' || eq.status === statusFilter;
    const matchesSearch =
      eq.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.noActivoUtp && eq.noActivoUtp.toLowerCase().includes(searchTerm.toLowerCase())) ||
      eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.fabricante && eq.fabricante.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesTab && matchesStatus && matchesSearch;
  });

  const totalItems = filteredEquipments.length;
  const totalPages = itemsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = itemsPerPage === 'ALL' ? 0 : (validCurrentPage - 1) * itemsPerPage;
  const endIndex = itemsPerPage === 'ALL' ? totalItems : Math.min(startIndex + (typeof itemsPerPage === 'number' ? itemsPerPage : totalItems), totalItems);
  const paginatedEquipments = itemsPerPage === 'ALL' ? filteredEquipments : filteredEquipments.slice(startIndex, endIndex);

  const isAllSelected =
    filteredEquipments.length > 0 &&
    filteredEquipments.every((eq) => selectedIds.includes(eq.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredEquipments.map((eq) => eq.id));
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
        ? '¿Seguro que desea eliminar el equipo seleccionado?'
        : `¿Seguro que desea eliminar los ${selectedIds.length} equipos seleccionados del inventario?`;

    if (window.confirm(confirmMessage)) {
      deleteMultipleEquipments(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleLinkSelectedToCalibration = () => {
    if (selectedIds.length === 0) return;
    const count = linkEquipmentsToCalibrationProgram(selectedIds);
    setSelectedIds([]);
    alert(`¡Éxito! ${count} equipos seleccionados han sido vinculados al Programa de Verificación y Calibración DT-LSMCH-008.`);
    setActiveModule('calibration');
  };

  const handleSingleLinkToCalibration = (eq) => {
    const count = linkEquipmentsToCalibrationProgram([eq]);
    alert(`¡Éxito! El equipo ${eq.code} (${eq.name}) ha sido asignado al Programa de Verificación y Calibración DT-LSMCH-008.`);
  };

  const exportToExcel = () => {
    const dataToExport = filteredEquipments.map((eq, idx) => ({
      'No.': idx + 1,
      'Código de identificación o número de inventario': eq.code,
      'No. De Activo': eq.noActivoUtp || 'No Aplica',
      'Equipo (Incluye la versión del software y del firmware si aplica)': eq.softwareVersion && eq.softwareVersion !== 'N/A' ? `${eq.name} (${eq.softwareVersion})` : eq.name,
      Fabricante: eq.fabricante || eq.brand || '',
      'No. de serie': eq.serial || '',
      Capacidad: eq.capacidad || eq.rangos || '',
      'Ubicación actual': eq.location || '',
      'Método o procedimiento de mantenimiento': eq.metodoMantenimiento || '',
      'Método o procedimiento de calibración': eq.metodoCalibracion || '',
      'Periodo de calibración': eq.periodoCalibracion || '',
      'Última calibración': eq.lastCalibrationDate || '',
      'Calibrado por:': eq.calibradoPor || '',
      'Material de referencia': eq.materialReferencia || '',
      ...eq.specifications,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Inventario_${activeTab}`);
    XLSX.writeFile(workbook, `LSMCH_${activeTab.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportToCsv = () => {
    const dataToExport = filteredEquipments.map((eq, idx) => ({
      'No.': idx + 1,
      'Código de identificación o número de inventario': eq.code,
      'No. De Activo': eq.noActivoUtp || 'No Aplica',
      'Equipo (Incluye la versión del software y del firmware si aplica)': eq.softwareVersion && eq.softwareVersion !== 'N/A' ? `${eq.name} (${eq.softwareVersion})` : eq.name,
      Fabricante: eq.fabricante || eq.brand || '',
      'No. de serie': eq.serial || '',
      Capacidad: eq.capacidad || eq.rangos || '',
      'Ubicación actual': eq.location || '',
      'Método o procedimiento de mantenimiento': eq.metodoMantenimiento || '',
      'Método o procedimiento de calibración': eq.metodoCalibracion || '',
      'Periodo de calibración': eq.periodoCalibracion || '',
      'Última calibración': eq.lastCalibrationDate || '',
      'Calibrado por:': eq.calibradoPor || '',
      'Material de referencia': eq.materialReferencia || '',
      ...eq.specifications,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `LSMCH_${activeTab.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadCsvTemplate = () => {
    const templateData = [
      {
        'Código de identificación o número de inventario': 'LSMCH-CR-010',
        'No. De Activo': 'UTP-CR-9910',
        'Equipo (Incluye la versión del software y del firmware si aplica)': 'Matraz Volumétrico Graduado',
        Fabricante: 'POBEL inc.',
        'No. de serie': '1007',
        Capacidad: '500ml',
        'Ubicación actual': 'AREA-1',
        'Método o procedimiento de mantenimiento': 'Limpieza desionizada',
        'Método o procedimiento de calibración': 'ASTM E542-01',
        'Periodo de calibración': '24 meses',
        'Última calibración': '2024-01-15',
        'Calibrado por:': 'LABM',
        'Material de referencia': 'Patrón Volumétrico Gravimétrico',
      },
      {
        'Código de identificación o número de inventario': 'LSMCH-EA-010',
        'No. De Activo': 'UTP-ACT-2022-099',
        'Equipo (Incluye la versión del software y del firmware si aplica)': 'Agitador Magnético con Calentamiento',
        Fabricante: 'Fisher Scientific',
        'No. de serie': 'FSH-8841',
        Capacidad: '50 - 1500 RPM / 300°C',
        'Ubicación actual': 'AREA-2',
        'Método o procedimiento de mantenimiento': 'Inspección de placa y motor',
        'Método o procedimiento de calibración': 'Verificación termométrica',
        'Periodo de calibración': '12 meses',
        'Última calibración': '2024-03-10',
        'Calibrado por:': 'METROLOGÍA UTP',
        'Material de referencia': 'Termopar Patrón',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Plantilla_Modelo_Inventario_UTP_LSMCH.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadExcelTemplate = () => {
    const templateData = [
      {
        'Código de identificación o número de inventario': 'LSMCH-CR-010',
        'No. De Activo': 'UTP-CR-9910',
        'Equipo (Incluye la versión del software y del firmware si aplica)': 'Matraz Volumétrico Graduado',
        Fabricante: 'POBEL inc.',
        'No. de serie': '1007',
        Capacidad: '500ml',
        'Ubicación actual': 'AREA-1',
        'Método o procedimiento de mantenimiento': 'Limpieza desionizada',
        'Método o procedimiento de calibración': 'ASTM E542-01',
        'Periodo de calibración': '24 meses',
        'Última calibración': '2024-01-15',
        'Calibrado por:': 'LABM',
        'Material de referencia': 'Patrón Volumétrico Gravimétrico',
      },
      {
        'Código de identificación o número de inventario': 'LSMCH-EA-010',
        'No. De Activo': 'UTP-ACT-2022-099',
        'Equipo (Incluye la versión del software y del firmware si aplica)': 'Agitador Magnético con Calentamiento',
        Fabricante: 'Fisher Scientific',
        'No. de serie': 'FSH-8841',
        Capacidad: '50 - 1500 RPM / 300°C',
        'Ubicación actual': 'AREA-2',
        'Método o procedimiento de mantenimiento': 'Inspección de placa y motor',
        'Método o procedimiento de calibración': 'Verificación termométrica',
        'Periodo de calibración': '12 meses',
        'Última calibración': '2024-03-10',
        'Calibrado por:': 'METROLOGÍA UTP',
        'Material de referencia': 'Termopar Patrón',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Plantilla_UTP_LSMCH');
    XLSX.writeFile(workbook, 'Plantilla_Modelo_Inventario_UTP_LSMCH.xlsx');
  };

  // Parser de líneas CSV respetando comillas y delimitadores (coma o punto y coma)
  const splitCsvLine = (line, delimiter = ',') => {
    const cells = [];
    let currentCell = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          currentCell += '"';
          i++; // Saltar comilla escapada ("")
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        cells.push(currentCell.trim());
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
    cells.push(currentCell.trim());

    return cells.map((cell) => {
      let cleaned = cell.trim();
      if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
        cleaned = cleaned.slice(1, -1);
      }
      return cleaned.replace(/""/g, '"').trim();
    });
  };

  // Parser seguro de fechas (ISO, DD/MM/YYYY, números de Excel, o texto como #REF! / N/A)
  const parseSafeDate = (dateVal) => {
    if (dateVal === undefined || dateVal === null) return null;

    if (typeof dateVal === 'number' && dateVal > 25000 && dateVal < 60000) {
      const excelEpoch = new Date(1899, 11, 30);
      const d = new Date(excelEpoch.getTime() + dateVal * 86400000);
      return isNaN(d.getTime()) ? null : d;
    }

    const str = String(dateVal).trim();
    if (!str || str === '-' || str.includes('#') || str.toLowerCase().includes('na') || str.toLowerCase().includes('sin') || str.toLowerCase().includes('no')) return null;

    if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/.test(str)) {
      const parts = str.split(/[\/\-]/);
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);
      const d = new Date(year, month - 1, day);
      return isNaN(d.getTime()) ? null : d;
    }

    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
  };

  const formatDateIso = (d) => {
    if (!d || isNaN(d.getTime())) return '';
    try {
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  // LECTURA DE ARCHIVOS CSV / EXCEL CON PREFIJOS OFICIALES EM / EA / CR / HE
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImportFileName(file.name);

    const isCsv = file.name.toLowerCase().endsWith('.csv') || file.type.includes('csv') || file.type.includes('text/plain');
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const fileContent = evt.target.result;
        let rawJson = [];
        let detectedCategory = activeTab !== 'ALL' ? activeTab : CATEGORIES.MEDICION;

        if (isCsv) {
          const rawText = String(fileContent).replace(/^\uFEFF/, '');

          // Detectar categoría desde membrete UTP si existe (ej. DT-LSMCH-009 -> Equipos de Medición)
          const upperText = rawText.toUpperCase();
          if (upperText.includes('DT-LSMCH-009') || upperText.includes('EQUIPOS DE MEDICI') || upperText.includes('LSMCH-EM')) {
            detectedCategory = CATEGORIES.MEDICION;
          } else if (upperText.includes('DT-LSMCH-010') || upperText.includes('EQUIPOS DE CAMPO') || upperText.includes('LSMCH-EA')) {
            detectedCategory = CATEGORIES.AUXILIARES;
          } else if (upperText.includes('DT-LSMCH-011') || upperText.includes('CRISTALERIA') || upperText.includes('CRISTALERÍA') || upperText.includes('LSMCH-CR')) {
            detectedCategory = CATEGORIES.CRISTALERIA;
          }

          const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

          // Buscar la línea de encabezados (que contiene "Codigo", "Equipo", "No. De Activo", "Fabricante", etc.)
          let headerRowIndex = -1;
          for (let i = 0; i < lines.length; i++) {
            const normLine = normalizeHeader(lines[i]);
            if (normLine.includes('codigo') || normLine.includes('equipo') || normLine.includes('nodeactivo') || normLine.includes('fabricante')) {
              headerRowIndex = i;
              break;
            }
          }

          if (headerRowIndex !== -1) {
            const headerLine = lines[headerRowIndex];
            const countSemicolons = (headerLine.match(/;/g) || []).length;
            const countCommas = (headerLine.match(/,/g) || []).length;
            const headerDelimiter = countSemicolons > countCommas && countSemicolons > 0 ? ';' : ',';

            const headers = splitCsvLine(headerLine, headerDelimiter);

            for (let i = headerRowIndex + 1; i < lines.length; i++) {
              const lineStr = lines[i];
              if (!lineStr) continue;

              const cells = splitCsvLine(lineStr, headerDelimiter);

              const rowObj = {};
              headers.forEach((h, colIdx) => {
                if (h) {
                  rowObj[h] = cells[colIdx] || '';
                }
              });

              // Filtrar filas vacías o de puro guión
              const codeVal = rowObj[headers[0]] || cells[0] || '';
              const nameVal = rowObj[headers[2]] || cells[2] || '';
              const hasContent = (codeVal && codeVal !== '-') || (nameVal && nameVal !== '-');

              if (hasContent) {
                rawJson.push(rowObj);
              }
            }
          } else {
            // Fallback lectura estándar con XLSX
            const workbook = XLSX.read(fileContent, { type: 'string', raw: false });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            rawJson = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          }
        } else {
          // Archivo Excel (.xlsx, .xls)
          const workbook = XLSX.read(fileContent, { type: 'binary', raw: false });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          rawJson = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
        }

        setImportCategory(detectedCategory);

        if (rawJson.length === 0) {
          alert('El archivo CSV/Excel está vacío o no contiene filas de datos válidos.');
          return;
        }

        const headersPresent = Object.keys(rawJson[0]);
        setRawExcelHeaders(headersPresent);

        const convertedRows = rawJson.map((row, idx) => {
          let code = '';
          let noActivoUtp = '';
          let name = '';
          let fabricante = '';
          let model = '';
          let serial = '';
          let capacidad = '';
          let location = '';
          let metodoMantenimiento = '';
          let metodoCalibracion = '';
          let periodoCalibracion = '';
          let lastCalibrationDate = '';
          let calibradoPor = '';
          let materialReferencia = '';
          let softwareVersion = '';
          let periodoEnServicio = '';

          const customSpecs = {};

          Object.entries(row).forEach(([rawKey, rawVal]) => {
            const cleanVal = String(rawVal)
              .replace(/\uFFFD/g, 'ó')
              .replace(/AOS/g, 'AÑOS')
              .replace(/aos/g, 'años')
              .replace(/compresin/g, 'compresión')
              .replace(/hidrulico/g, 'hidráulico')
              .replace(/Termmetro/g, 'Termómetro')
              .replace(/Esclermetro/g, 'Esclerómetro')
              .replace(/Medicin/g, 'Medición')
              .replace(/Revisin/g, 'Revisión')
              .replace(/Tecnolgica/g, 'Tecnológica')
              .replace(/PANAM/g, 'PANAMÁ')
              .replace(/Cdigo/g, 'Código')
              .replace(/nmero/g, 'número')
              .replace(/Perodo/g, 'Período')
              .replace(/ltima/g, 'Última')
              .replace(/Ubicacin/g, 'Ubicación')
              .replace(/Mtodo/g, 'Método')
              .replace(/versin/g, 'versión')
              .trim();

            const normKey = normalizeHeader(rawKey);

            if (!cleanVal || cleanVal === '-') return;

            if (!code && (normKey.includes('codigo') || normKey.includes('idlab') || normKey.includes('iddellaboratorio') || normKey.includes('noinventario') || normKey.includes('identificacion'))) {
              code = cleanVal;
            } else if (!noActivoUtp && (normKey.includes('nodeactivo') || normKey.includes('noactivo') || normKey.includes('activoutp') || normKey.includes('activo'))) {
              noActivoUtp = cleanVal;
            } else if (!name && (normKey.includes('equipo') || normKey.includes('instrumento') || normKey.includes('nombredelequipo') || normKey.includes('nombre') || normKey.includes('bien'))) {
              name = cleanVal;
            } else if (!fabricante && (normKey.includes('fabricante') || normKey.includes('nombredelfabricante') || normKey.includes('marca'))) {
              fabricante = cleanVal;
            } else if (!model && normKey.includes('modelo')) {
              model = cleanVal;
            } else if (!serial && (normKey.includes('serie') || normKey.includes('serial') || normKey.includes('noserie'))) {
              serial = cleanVal;
            } else if (!capacidad && (normKey.includes('capacidad') || normKey.includes('rango'))) {
              capacidad = cleanVal;
            } else if (!location && (normKey.includes('ubicacion') || normKey.includes('ubicacionactual') || normKey.includes('area'))) {
              location = cleanVal;
            } else if (!metodoMantenimiento && (normKey.includes('mantenimiento') || normKey.includes('metodomantenimiento'))) {
              metodoMantenimiento = cleanVal;
            } else if (!metodoCalibracion && (normKey.includes('calibracion') || normKey.includes('metodocalibracion'))) {
              metodoCalibracion = cleanVal;
            } else if (!periodoCalibracion && (normKey.includes('periododecalibracion') || normKey.includes('periodocalibracion') || normKey.includes('frecuencia'))) {
              periodoCalibracion = cleanVal;
            } else if (!lastCalibrationDate && (normKey.includes('ultimacalibracion') || normKey.includes('fechaultima'))) {
              lastCalibrationDate = cleanVal.includes('#') ? '' : cleanVal;
            } else if (!calibradoPor && (normKey.includes('calibradopor') || normKey.includes('empresa'))) {
              calibradoPor = cleanVal;
            } else if (!materialReferencia && (normKey.includes('materialdereferencia') || normKey.includes('materialreferencia'))) {
              materialReferencia = cleanVal;
            } else if (!softwareVersion && (normKey.includes('software') || normKey.includes('firmware'))) {
              softwareVersion = cleanVal;
            } else if (!periodoEnServicio && normKey.includes('periodoenservicio')) {
              periodoEnServicio = cleanVal;
            } else {
              if (rawKey !== 'No.' && rawKey !== 'No') {
                customSpecs[rawKey] = cleanVal;
              }
            }
          });

          if (periodoEnServicio) {
            customSpecs['PERIODO EN SERVICIO'] = periodoEnServicio;
          }

          const prefix = CATEGORY_PREFIXES[detectedCategory] || 'LSMCH-EM';

          return {
            id: `EQ-IMP-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
            code: code || `${prefix}-${(idx + 1).toString().padStart(3, '0')}`,
            noActivoUtp: noActivoUtp || 'No Aplica',
            name: name || 'Equipo UTP LSMCH',
            softwareVersion: softwareVersion || '',
            fabricante: fabricante || '',
            brand: fabricante || '',
            model: model || '',
            serial: serial || '',
            capacidad: capacidad || '',
            rangos: capacidad || '',
            location: location || 'Área No. 1',
            responsible: 'Licdo. Juan Quiel (Responsable Técnico)',
            metodoMantenimiento: metodoMantenimiento || '-',
            metodoCalibracion: metodoCalibracion || '-',
            periodoCalibracion: periodoCalibracion || 'Anual',
            lastCalibrationDate: formatDateIso(parseSafeDate(lastCalibrationDate)),
            nextCalibrationDate: (() => {
              const parsed = parseSafeDate(lastCalibrationDate);
              if (!parsed) return '';
              const nextD = new Date(parsed);
              nextD.setFullYear(nextD.getFullYear() + 1);
              return formatDateIso(nextD);
            })(),
            calibradoPor: calibradoPor || 'LABM',
            materialReferencia: materialReferencia || 'NA',
            status: EQUIPMENT_STATUS.OPERATIVO,
            photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80',
            specifications: {
              ...customSpecs,
            },
          };
        });

        setImportPreview(convertedRows);
        setShowImportModal(true);
      } catch (err) {
        alert('Error procesando el archivo CSV/Excel.');
        console.error(err);
      }
    };

    if (isCsv) {
      reader.readAsText(file, 'ISO-8859-1');
    } else {
      reader.readAsBinaryString(file);
    }
  };

  const handleConfirmImport = () => {
    const prefix = CATEGORY_PREFIXES[importCategory] || 'LSMCH-EQU';

    const itemsToImport = importPreview.map((item, idx) => {
      let finalCode = item.code;
      if (item.code.startsWith('LSMCH-IMP') || item.code.startsWith('LSMCH-EQU')) {
        finalCode = `${prefix}-${(idx + 1).toString().padStart(3, '0')}`;
      }

      return {
        ...item,
        id: `EQ-IMP-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
        code: finalCode,
        category: importCategory,
      };
    });

    addMultipleEquipments(itemsToImport);

    let linkedMsg = '';
    if (autoLinkImportCalib) {
      const count = linkEquipmentsToCalibrationProgram(itemsToImport);
      linkedMsg = ` Y se asignaron ${count} equipos al Programa de Calibración DT-LSMCH-008.`;
    }

    logAction('IMPORTAR_EXCEL', `Importados ${itemsToImport.length} registros con prefijo ${prefix} a "${importCategory}".${linkedMsg}`);
    setActiveTab(importCategory);

    setShowImportModal(false);
    setImportPreview([]);
    setImportFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';

    alert(`¡Éxito! Importados ${itemsToImport.length} equipos a "${importCategory}" respetando el orden exacto del archivo CSV (${prefix}).${linkedMsg}`);
  };

  const handleOpenModalForCreate = () => {
    setEditingEquipment(null);
    const prefix = CATEGORY_PREFIXES[activeTab] || 'LSMCH-EQU';
    setFormData({
      code: `${prefix}-${Date.now().toString().slice(-3)}`,
      noActivoUtp: 'No Aplica',
      name: '',
      softwareVersion: '',
      category: activeTab !== 'ALL' ? activeTab : CATEGORIES.CRISTALERIA,
      fabricante: '',
      brand: '',
      model: '',
      serial: '',
      capacidad: '',
      rangos: '',
      location: 'AREA-1',
      responsible: 'Licdo. Juan Quiel (Responsable Técnico)',
      metodoMantenimiento: 'Limpieza e inspección de rutina',
      metodoCalibracion: 'ASTM E542-01',
      periodoCalibracion: '24 meses',
      lastCalibrationDate: '',
      nextCalibrationDate: '',
      calibradoPor: 'LABM',
      materialReferencia: '',
      status: EQUIPMENT_STATUS.OPERATIVO,
      photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80',
      specifications: {},
    });
    setShowModal(true);
  };

  const handleOpenModalForEdit = (eq) => {
    setEditingEquipment(eq);
    setFormData({ ...eq });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingEquipment) {
      updateEquipment(editingEquipment.id, formData);
    } else {
      const created = addEquipment(formData);
      if (autoLinkCreateCalib) {
        linkEquipmentsToCalibrationProgram([created]);
      }
    }
    setShowModal(false);
  };

  const handleGoToResume = (eq) => {
    setSelectedEquipmentForResume(eq);
    setActiveModule('resume');
  };

  const currentDocCode = activeTab === CATEGORIES.CRISTALERIA ? 'DT-LSMCH-011' : activeTab === CATEGORIES.AUXILIARES ? 'DT-LSMCH-010' : 'DT-LSMCH-008';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Membrete Oficial UTP DT-LSMCH */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem 1.5rem',
          background: 'var(--bg-surface)',
          border: '1.5px solid var(--border-color-highlight)',
          display: 'grid',
          gridTemplateColumns: '120px 1fr 180px',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <img src="/utp-logo.png" alt="UTP Logo" style={{ height: '44px', width: 'auto', objectFit: 'contain' }} />
          <div style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '2px', textTransform: 'uppercase' }}>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ</div>
        </div>

        <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border-color)', borderRight: '1px solid var(--border-color)', padding: '0 1rem' }}>
          <h2 style={{ fontSize: '1.1rem', margin: 0, color: 'var(--text-primary)' }}>
            LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
          </h2>
          <div style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 700, marginTop: '2px' }}>
            DOCUMENTOS TÉCNICOS — {currentDocCode} (Revisión 01)
          </div>
          <h1 style={{ fontSize: '1.25rem', margin: '0.4rem 0 0 0', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
            {activeTab === CATEGORIES.CRISTALERIA
              ? 'INVENTARIO DE CRISTALERÍA [CR] (DT-LSMCH-011)'
              : activeTab === CATEGORIES.AUXILIARES
              ? 'INVENTARIO DE EQUIPOS DE CAMPO Y/O AUXILIARES [EA] (DT-LSMCH-010)'
              : activeTab === CATEGORIES.MEDICION
              ? 'INVENTARIO DE EQUIPOS DE MEDICIÓN [EM]'
              : 'INVENTARIO DE HERRAMIENTAS [HE]'}
          </h1>
        </div>

        <div style={{ textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <div><strong>SGC:</strong> LSMCH UTP</div>
          <div><strong>DOC:</strong> {currentDocCode}</div>
          <div><strong>PREFIJO:</strong> {CATEGORY_PREFIXES[activeTab] || 'LSMCH'}</div>
        </div>
      </div>

      {/* Pestañas y Herramientas */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto' }}>
          {Object.values(CATEGORIES).map((cat) => {
            const prefixCode = CATEGORY_PREFIXES[cat] ? CATEGORY_PREFIXES[cat].split('-')[1] : '';
            return (
              <button
                key={cat}
                onClick={() => {
                  setActiveTab(cat);
                  setSelectedIds([]);
                }}
                className={`btn ${activeTab === cat ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '50px', fontSize: '0.85rem', fontWeight: 600 }}
              >
                {cat} <span style={{ opacity: 0.85, fontWeight: 700 }}>[{prefixCode}]</span> ({equipments.filter((e) => e.category === cat).length})
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv, .xlsx, .xls, .txt"
            style={{ display: 'none' }}
          />

          <button onClick={() => fileInputRef.current?.click()} className="btn btn-primary" title="Subir Archivo CSV o Excel">
            <Upload size={18} /> Subir Archivo CSV / Excel
          </button>

          <button onClick={downloadCsvTemplate} className="btn btn-secondary" title="Descargar Plantilla en Formato CSV">
            <Download size={18} /> Plantilla CSV
          </button>

          <button onClick={exportToCsv} className="btn btn-secondary" title="Exportar Vista en CSV">
            <FileText size={18} /> Exportar CSV
          </button>

          <button onClick={exportToExcel} className="btn btn-secondary" title="Exportar Vista en Excel">
            <FileSpreadsheet size={18} /> Exportar Excel
          </button>

          {currentRole.canEdit && (
            <button onClick={handleOpenModalForCreate} className="btn btn-primary">
              <Plus size={18} /> Nuevo Registro
            </button>
          )}
        </div>
      </div>

      {/* Buscador & Filtro & Paginación */}
      <div
        className="glass-card"
        style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}
      >
        <div style={{ display: 'flex', gap: '1rem', flex: 1, minWidth: '280px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative', minWidth: '220px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '2.5rem' }}
              placeholder="Buscar por ID. Lab (LSMCH-EM/EA/CR/HE), No. Activo UTP, Nombre..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: '180px' }}
          >
            <option value="ALL">Todos los Estados</option>
            <option value={EQUIPMENT_STATUS.OPERATIVO}>Operativos</option>
            <option value={EQUIPMENT_STATUS.EN_CALIBRACION}>En Calibración</option>
            <option value={EQUIPMENT_STATUS.EN_MANTENIMIENTO}>En Mantenimiento</option>
          </select>
        </div>

        {/* SELECTOR DE ÍTEMS POR PÁGINA (10, 25, 50, 100, Todos) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-input)', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            Filas por página:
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
            <option value={10}>10 registros</option>
            <option value={25}>25 registros</option>
            <option value={50}>50 registros</option>
            <option value={100}>100 registros</option>
            <option value="ALL">Mostrar Todos ({totalItems})</option>
          </select>
        </div>
      </div>

      {/* BARRA FLOTANTE DE ACCIÓN EN LOTE */}
      {selectedIds.length > 0 && (
        <div
          className="glass-card"
          style={{
            padding: '0.85rem 1.5rem',
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(185, 28, 28, 0.25) 100%)',
            borderColor: 'var(--status-vencido)',
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            borderRadius: 'var(--radius-md)',
            animation: 'modalPop 0.2s ease-out',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertOctagon style={{ color: 'var(--status-vencido)' }} size={22} />
            <div>
              <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                {selectedIds.length} {selectedIds.length === 1 ? 'equipo seleccionado' : 'equipos seleccionados'}
              </strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Puedes eliminar la selección actual o desmarcar la casilla.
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

            {currentRole.canEdit && (
              <button
                onClick={handleLinkSelectedToCalibration}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '0.45rem 0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                title="Pasar equipos seleccionados al Programa de Calibración DT-LSMCH-008"
              >
                <Award size={16} /> Vincular a Programa de Calibración ({selectedIds.length})
              </button>
            )}

            {currentRole.canAdmin ? (
              <button
                onClick={handleDeleteSelected}
                className="btn btn-danger"
                style={{ fontSize: '0.88rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Trash2 size={16} /> Eliminar Seleccionados ({selectedIds.length})
              </button>
            ) : (
              <span style={{ fontSize: '0.78rem', color: 'var(--status-proximo)', background: 'var(--bg-input)', padding: '0.4rem 0.6rem', borderRadius: '4px' }}>
                🔒 Requiere Rol de Administrador para eliminar
              </span>
            )}
          </div>
        </div>
      )}

      {/* TABLA PRINCIPAL DE INVENTARIO CON PREFIJOS EM / EA / CR / HE */}
      <div className="table-responsive glass-card">
        <table className="custom-table" style={{ fontSize: '0.82rem' }}>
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
              <th>No.</th>
              <th style={{ minWidth: '140px' }}>Código de identificación o número de inventario</th>
              <th style={{ minWidth: '120px' }}>No. De Activo</th>
              <th style={{ minWidth: '200px' }}>Equipo (Incluye la versión del software y del firmware si aplica)</th>
              <th>Fabricante</th>
              <th>No. de serie</th>
              <th>Capacidad / Rango</th>
              <th>Ubicación actual</th>
              <th>Método mantenimiento</th>
              <th>Método calibración</th>
              <th>Periodo</th>
              <th>Última calibración</th>
              <th>Calibrado por:</th>
              <th>Material de referencia</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginatedEquipments.length === 0 ? (
              <tr>
                <td colSpan="16" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  Sin registros en esta categoría de inventario.
                </td>
              </tr>
            ) : (
              paginatedEquipments.map((eq, idx) => {
                const isSelected = selectedIds.includes(eq.id);
                const isFueraDeUso =
                  (eq.metodoMantenimiento && eq.metodoMantenimiento.toLowerCase().includes('fuera de uso')) ||
                  eq.status === EQUIPMENT_STATUS.FUERA_DE_SERVICIO ||
                  eq.status === EQUIPMENT_STATUS.EN_MANTENIMIENTO ||
                  eq.status === EQUIPMENT_STATUS.DE_BAJA;

                const rowBg = isSelected
                  ? 'rgba(2, 132, 199, 0.18)'
                  : isFueraDeUso
                  ? 'rgba(234, 179, 8, 0.28)'
                  : 'transparent';

                return (
                  <tr key={eq.id} style={{ background: rowBg }}>
                    <td style={{ textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectOne(eq.id)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                    </td>
                    <td style={{ fontWeight: 600 }}>{startIndex + idx + 1}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace' }}>{eq.code}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{eq.noActivoUtp || 'No Aplica'}</td>
                    <td style={{ fontWeight: 600 }}>
                      {eq.name}
                      {eq.softwareVersion && eq.softwareVersion !== 'N/A' && (
                        <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 'normal' }}>
                          [{eq.softwareVersion}]
                        </span>
                      )}
                      {isFueraDeUso && (
                        <span style={{ display: 'inline-block', marginTop: '2px', background: '#eab308', color: '#000', fontWeight: 800, fontSize: '0.68rem', padding: '1px 6px', borderRadius: '4px' }}>
                          ⚠️ FUERA DE USO
                        </span>
                      )}
                      {eq.specifications && Object.keys(eq.specifications).length > 0 && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {Object.entries(eq.specifications).map(([k, v]) => (
                            <span key={k} style={{ marginRight: '6px', background: 'var(--bg-input)', padding: '1px 4px', borderRadius: '3px' }}>
                              <strong>{k}:</strong> {v}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>{eq.fabricante || eq.brand || ''}</td>
                    <td style={{ fontFamily: 'monospace' }}>{eq.serial || ''}</td>
                    <td style={{ fontWeight: 700 }}>{eq.capacidad || eq.rangos || ''}</td>
                    <td>{eq.location || ''}</td>
                    <td>
                      {isFueraDeUso ? (
                        <span style={{ background: '#eab308', color: '#000', fontWeight: 700, fontSize: '0.75rem', padding: '2px 6px', borderRadius: '4px' }}>
                          {eq.metodoMantenimiento || 'fuera de uso'}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{eq.metodoMantenimiento || ''}</span>
                      )}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{eq.metodoCalibracion || ''}</td>
                    <td>{eq.periodoCalibracion || ''}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{eq.lastCalibrationDate || '-'}</div>
                      {eq.certificateNo && (
                        <div style={{ fontSize: '0.72rem', color: '#38bdf8', fontFamily: 'monospace', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '3px' }} title={`Certificado: ${eq.certificateNo}`}>
                          <span>Cert:</span> <strong>{eq.certificateNo}</strong>
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 600 }}>{eq.calibradoPor || ''}</td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{eq.materialReferencia || ''}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'flex-end' }}>
                        {currentRole.canEdit && (
                          <button onClick={() => handleSingleLinkToCalibration(eq)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem', color: 'var(--accent)' }} title="Pasar al Programa de Calibración DT-LSMCH-008">
                            <Award size={14} />
                          </button>
                        )}
                        <button onClick={() => handleGoToResume(eq)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Hoja de Vida">
                          <FileText size={14} />
                        </button>
                        {currentRole.canEdit && (
                          <button onClick={() => handleOpenModalForEdit(eq)} className="btn btn-secondary" style={{ padding: '0.35rem 0.5rem' }} title="Editar">
                            <Edit size={14} />
                          </button>
                        )}
                        {currentRole.canAdmin && (
                          <button onClick={() => deleteEquipment(eq.id)} className="btn btn-danger" style={{ padding: '0.35rem 0.5rem' }} title="Eliminar">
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
          justify: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {totalItems > 0 ? (
            <>
              Mostrando <strong>{startIndex + 1}</strong> a <strong>{endIndex}</strong> de <strong>{totalItems}</strong> registros
              {activeTab !== 'ALL' && <span> en <strong>{activeTab}</strong></span>}
            </>
          ) : (
            'Sin registros que mostrar'
          )}
        </div>

        {itemsPerPage !== 'ALL' && totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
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

            <span style={{ fontSize: '0.88rem', fontWeight: 700, margin: '0 0.75rem', color: 'var(--accent)', background: 'var(--bg-input)', padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              Página {validCurrentPage} de {totalPages}
            </span>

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

      {/* MODAL CONVERSOR DE EXCEL CON PREFIJOS OFICIALES EM / EA / CR / HE */}
      {showImportModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '1000px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileSpreadsheet /> Importador Integral con Prefijos Oficiales UTP LSMCH
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Archivo: <strong>{importFileName}</strong> ({importPreview.length} registros)
                </p>
              </div>

              {/* SELECTOR DE UBICACIÓN EN CATEGORÍA */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-input)', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--accent)' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)' }}>
                  📍 Ubicar en Categoría:
                </label>
                <select
                  className="form-select"
                  value={importCategory}
                  onChange={(e) => setImportCategory(e.target.value)}
                  style={{ width: '220px', fontWeight: 600 }}
                >
                  {Object.values(CATEGORIES).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} [{CATEGORY_PREFIXES[cat] || 'LSMCH'}]
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ background: 'var(--bg-input)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', borderLeft: '4px solid var(--status-vigente)', fontSize: '0.82rem' }}>
              ℹ️ <strong>Prefijo Asignado:</strong> Los equipos importados se asignarán a la categoría <strong>"{importCategory}"</strong> usando el prefijo oficial <strong>"{CATEGORY_PREFIXES[importCategory] || 'LSMCH'}"</strong>.
            </div>

            <div className="table-responsive" style={{ maxHeight: '380px', overflowY: 'auto', marginBottom: '1.5rem' }}>
              <table className="custom-table" style={{ fontSize: '0.75rem' }}>
                <thead>
                  <tr>
                    <th>Código ID. Lab</th>
                    <th>No. De Activo</th>
                    <th>Equipo</th>
                    <th>Fabricante</th>
                    <th>Serie</th>
                    <th>Capacidad / Rango</th>
                    <th>Ubicación Actual</th>
                    <th>Método Calibración</th>
                    <th>Material Referencia</th>
                  </tr>
                </thead>
                <tbody>
                  {importPreview.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 700, color: 'var(--accent)' }}>
                        {item.code.startsWith('LSMCH-IMP') || item.code.startsWith('LSMCH-EQU') ? `${CATEGORY_PREFIXES[importCategory] || 'LSMCH'}-${(idx + 1).toString().padStart(3, '0')}` : item.code}
                      </td>
                      <td>{item.noActivoUtp}</td>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td>{item.fabricante}</td>
                      <td>{item.serial}</td>
                      <td>{item.capacidad}</td>
                      <td>{item.location}</td>
                      <td>{item.metodoCalibracion}</td>
                      <td>{item.materialReferencia}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem', background: 'var(--bg-input)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <input
                type="checkbox"
                id="chkAutoLinkImport"
                checked={autoLinkImportCalib}
                onChange={(e) => setAutoLinkImportCalib(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <label htmlFor="chkAutoLinkImport" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Award size={16} /> Vincular e ingresar automáticamente los equipos al Programa de Verificación y Calibración (DT-LSMCH-008)
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  setShowImportModal(false);
                  setImportPreview([]);
                }}
                className="btn btn-secondary"
              >
                Cancelar
              </button>

              <button type="button" onClick={handleConfirmImport} className="btn btn-primary">
                <CheckCircle2 size={18} /> Confirmar e Importar con Prefijo [{CATEGORY_PREFIXES[importCategory] || 'LSMCH'}]
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Formulario Registro Manual con Auto-Prefijo */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '850px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
              {editingEquipment ? `Editar Registro: ${editingEquipment.code}` : `Alta en Formato Oficial UTP (${currentDocCode})`}
            </h3>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Categoría *</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      const prefix = CATEGORY_PREFIXES[newCat] || 'LSMCH-EQU';
                      setFormData({
                        ...formData,
                        category: newCat,
                        code: `${prefix}-${Date.now().toString().slice(-3)}`,
                      });
                    }}
                  >
                    {Object.values(CATEGORIES).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat} [{CATEGORY_PREFIXES[cat]}]
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Código de Identificación / ID. Lab *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: LSMCH-EM-001"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">No. De Activo *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: UTP-ACT-2022-001 o No Aplica"
                    value={formData.noActivoUtp}
                    onChange={(e) => setFormData({ ...formData, noActivoUtp: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Equipo (Nombre Completo) *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: Prensa Digital de Compresión 2000 kN"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Versión de Software / Firmware</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej: v4.2 / ADR-Win 2.1"
                    value={formData.softwareVersion}
                    onChange={(e) => setFormData({ ...formData, softwareVersion: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Fabricante</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej: POBEL inc. / Mettler Toledo"
                    value={formData.fabricante}
                    onChange={(e) => setFormData({ ...formData, fabricante: e.target.value, brand: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Modelo</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">No. de Serie</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.serial}
                    onChange={(e) => setFormData({ ...formData, serial: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Capacidad / Rango</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej: 500ml / 0 - 2000 kN"
                    value={formData.capacidad}
                    onChange={(e) => setFormData({ ...formData, capacidad: e.target.value, rangos: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ubicación Actual *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ej: AREA-1 / AREA-3"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Estado *</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    {Object.values(EQUIPMENT_STATUS).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-sm)', margin: '0.8rem 0' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', marginBottom: '0.6rem' }}>
                  🧪 Métodos y Materiales de Referencia UTP LSMCH
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Método o Procedimiento Mantenimiento</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.metodoMantenimiento}
                      onChange={(e) => setFormData({ ...formData, metodoMantenimiento: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Método o Procedimiento Calibración</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: ASTM E542-01"
                      value={formData.metodoCalibracion}
                      onChange={(e) => setFormData({ ...formData, metodoCalibracion: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Material de Referencia</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: Patrón Volumétrico / Pesas Clase F1"
                      value={formData.materialReferencia}
                      onChange={(e) => setFormData({ ...formData, materialReferencia: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {!editingEquipment && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', margin: '0.8rem 0', background: 'var(--bg-input)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <input
                    type="checkbox"
                    id="chkAutoLinkCreate"
                    checked={autoLinkCreateCalib}
                    onChange={(e) => setAutoLinkCreateCalib(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="chkAutoLinkCreate" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Award size={16} /> Vincular e ingresar automáticamente al Programa de Verificación y Calibración (DT-LSMCH-008)
                  </label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEquipment ? 'Guardar Cambios' : 'Registrar en Inventario UTP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
