import { LabNumberInput } from './LabNumberInput';
import { formatLabNumber, formatFixedNumber, parseLabNumber } from '../data/labNumbers';
import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useApp, fixGarbledAccents, sanitizeClientData, formatServiceCode } from '../context/AppContext';
import { MOVILIZACION_ZONAS_CATALOG } from '../data/initialData';
import { OfficialPrintHeader } from './OfficialPrintHeader';
import {
  Users,
  FileSpreadsheet,
  Receipt,
  FileText,
  Plus,
  Search,
  Edit3,
  Trash2,
  Printer,
  CheckCircle2,
  Clock,
  Building2,
  DollarSign,
  Send,
  ArrowLeft,
  Briefcase,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  Check,
  X,
  Layers,
  Upload,
  Clipboard,
  RotateCcw,
  ShoppingBag,
  BarChart3,
  PieChart,
  TrendingUp,
  Download,
  Calendar,
  Filter,
  ArrowUpRight,
  Percent,
  FileCheck,
  Award,
} from 'lucide-react';

export { fixGarbledAccents, sanitizeClientData, formatServiceCode };

export const normalizeStr = (str) =>
  (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// --- HELPER CONSECUTIVO FLATTENER DE INFORMES ---
export const getFlatReportsRegistry = (serviceOrders = []) => {
  const list = [];
  const currentYear = new Date().getFullYear();
  serviceOrders.forEach((o) => {
    if (o.sinInforme || o.cantidadInformes === '0' || o.cantidadInformes === 0) {
      return;
    }
    const qty = parseInt(o.cantidadInformes || 1, 10);
    if (qty === 0) return;

    let infs = o.informesList;
    
    if (!infs || infs.length === 0) {
      if (o.informeLsmch) {
        if (o.informeLsmch.includes(' al ')) {
          const parts = o.informeLsmch.split(' al ');
          const matchStart = parts[0].match(/INF-LSMCH-(\d+)-(\d{4})/i) || parts[0].match(/INF-LSMCH-(\d{4})-(\d+)/i);
          const matchEnd = parts[1].match(/INF-LSMCH-(\d+)-(\d{4})/i) || parts[1].match(/INF-LSMCH-(\d{4})-(\d+)/i);
          
          if (matchStart && matchEnd) {
            const startNum = parseInt(matchStart[1], 10);
            const endNum = parseInt(matchEnd[1], 10);
            const yr = matchStart[2] && matchStart[2].length === 4 ? matchStart[2] : currentYear;
            infs = [];
            for (let i = startNum; i <= endNum; i++) {
              infs.push(`INF-LSMCH-${String(i).padStart(3, '0')}-${yr}`);
            }
          } else {
            infs = [o.informeLsmch];
          }
        } else {
          infs = [o.informeLsmch];
        }
      } else {
        return;
      }
    }

    infs.forEach((numInf, idx) => {
      list.push({
        id: `REP-${o.id}-${idx}-${numInf}`,
        numeroInforme: numInf,
        numeroOrden: o.numeroOrden || 'N/A',
        numeroCotizacion: o.numeroCotizacion || 'Directa',
        clientNombre: o.clientNombre || 'N/A',
        clientRuc: o.clientRuc || o.ruc || 'N/A',
        proyecto: o.proyecto || 'Ensayos de Laboratorio',
        fechaOrden: o.fechaOrden || 'N/A',
        atendidoPor: o.atendidoPor || o.realizadoPor || 'Carmen Jurado',
        responsableSolicitud: o.responsableProyecto || o.responsableSolicitud || 'Licdo. Juan Quiel',
        estado: o.estado || 'En Proceso',
        subindice: qty > 1 ? `Informe ${idx + 1} de ${qty}` : 'Informe Único',
        orderObj: o,
      });
    });
  });

  // Ordenar el registro de informes ascendentemente (de menor a mayor consecutivo)
  list.sort((a, b) => {
    const parseKey = (str = '') => {
      const m1 = str.match(/INF-LSMCH-(\d+)-(\d{4})/i);
      if (m1) return { num: parseInt(m1[1], 10), yr: parseInt(m1[2], 10) };
      const m2 = str.match(/INF-LSMCH-(\d{4})-(\d+)/i);
      if (m2) return { num: parseInt(m2[2], 10), yr: parseInt(m2[1], 10) };
      const digits = str.match(/\d+/g);
      if (digits && digits.length > 0) return { num: parseInt(digits[digits.length - 1], 10), yr: 0 };
      return { num: 0, yr: 0 };
    };

    const keyA = parseKey(a.numeroInforme);
    const keyB = parseKey(b.numeroInforme);

    if (keyA.yr !== keyB.yr) {
      return keyA.yr - keyB.yr; // Año menor primero
    }
    if (keyA.num !== keyB.num) {
      return keyA.num - keyB.num; // Número de informe menor primero (ej. 001, 002, 003)
    }
    return a.numeroInforme.localeCompare(b.numeroInforme);
  });

  return list;
};

// --- HELPER INTELIGENTE PARA DETECTAR TIPO DE CLIENTE (PERSONA PARTICULAR vs EMPRESA / GOBIERNO) ---
export const detectClientType = (nombre = '', ruc = '', specifiedTipo = '') => {
  if (specifiedTipo && (specifiedTipo.includes('Particular') || specifiedTipo.includes('Independiente'))) {
    return 'Particular / Independiente';
  }

  const nameUpper = fixGarbledAccents(nombre).toUpperCase().trim();
  const rucUpper = (ruc || '').toUpperCase().trim();

  // 1. Detectar Entidad Gubernamental
  const govKeywords = [
    'MINISTERIO', 'MOP', 'GOBIERNO', 'ALCALDIA', 'ALCALDÍA', 'MUNICIPIO', 'UNIVERSIDAD',
    'IDAAN', 'CSS', 'CAJA DE SEGURO', 'CONTRALORIA', 'CONTRALORÍA', 'ANTAI', 'MITRADEL',
    'MIDA', 'MIAMBIENTE', 'MIVIOT', 'INSTITUTO', 'GUBERNAMENTAL', 'ASAMBLEA', 'PROCURADURIA',
    'PROCURADURÍA', 'SENAN', 'SENAFRONT', 'UTP', 'GOB.PA'
  ];
  if (govKeywords.some((kw) => nameUpper.includes(kw))) {
    return 'Gubernamental';
  }

  // 2. Detectar Empresa Privada / Persona Jurídica
  const corpKeywords = [
    'S.A.', ' S.A', ' INC', ' CORP', ' R.L.', ' R.L', ' LTD', ' LTDA',
    'S. DE R.L.', 'CONSTRUCTORA', 'CONSTRUCTORES', 'COMPAÑIA', 'COMPAÑÍA',
    ' CIA', 'SOCIEDAD', 'INGENIERIA', 'INGENIERÍA', 'AGREGADOS', 'PAVIMENTOS',
    'EDIFICIO', 'GRUPO', 'SERVICIOS', 'EMPRESA', 'INMOBILIARIA', 'INVERSIONES',
    'CONSULTORES', 'CONSULTORIA', 'CONSULTORÍA', 'ASOCIADOS', 'CANTERA',
    'INDUSTRIAS', 'INDUSTRIAL', 'DESARROLLOS', 'SOLUTIONS', 'LOGISTICS',
    'TRANSPORTES', 'PROYECTO'
  ];
  if (corpKeywords.some((kw) => nameUpper.includes(kw))) {
    return 'Empresa Privada';
  }

  // 3. Títulos / Tratamientos Personales
  const personTitles = ['SR.', 'SRA.', 'DON', 'DOÑA', 'LIC.', 'LICDO.', 'LICDA.', 'ING.', 'ARQ.', 'DR.', 'DRA.'];
  if (personTitles.some((t) => nameUpper.startsWith(t))) {
    return 'Particular / Independiente';
  }

  // 4. Formato de Cédula de Identidad Personal (Ej: 8-123-456, 4-789-1011, PE-4-123)
  const isPersonalCedulaRuc = /^\d{1,2}-\d{1,5}-\d{1,6}$/.test(rucUpper) || /^(PE|E|N|PI)-\d{1,5}-\d{1,6}$/.test(rucUpper);
  if (isPersonalCedulaRuc) {
    return 'Particular / Independiente';
  }

  // 5. Si el nombre tiene de 2 a 4 palabras y no contiene sufijos corporativos -> Es Nombre de Persona (Particular)
  const words = nameUpper.split(/\s+/).filter((w) => w.length > 0);
  if (words.length >= 2 && words.length <= 4) {
    return 'Particular / Independiente';
  }

  return specifiedTipo || 'Empresa Privada';
};

export const ClientsServicesModule = () => {
  const {
    clients,
    addClient,
    addMultipleClients,
    updateClient,
    deleteClient,
    deleteMultipleClients,
    servicesCatalog,
    addService,
    addMultipleServices,
    updateService,
    deleteService,
    deleteMultipleServices,
    clientOrders = [],
    addClientOrder,
    updateClientOrder,
    deleteClientOrder,
    deleteMultipleClientOrders,
    getNextClientOrderNumber,
    quotations,
    addQuotation,
    updateQuotation,
    deleteQuotation,
    quotersList = [],
    addQuoter,
    deleteQuoter,
    deliveryTimesList = [],
    addDeliveryTime,
    deleteDeliveryTime,
    serviceOrders,
    addServiceOrder,
    updateServiceOrder,
    deleteServiceOrder,
    convertQuotationToServiceOrder,
    convertQuotationToClientOrder,
    convertClientOrderToQuotation,
    getNextReportNumber,
    mobilizationZones = [],
    addMobilizationZone,
    updateMobilizationZone,
    deleteMobilizationZone,
    currentRole,
    setActiveSystemModule,
    activeClientsTab,
    setActiveClientsTab,
    LAB_INFO,
  } = useApp();

  const activeTab = activeClientsTab || 'clients';
  const setActiveTab = setActiveClientsTab || (() => {});

  // --- ESTADOS DE CLIENTES ---
  const [clientSearch, setClientSearch] = useState('');
  const [clientTypeFilter, setClientTypeFilter] = useState('ALL');
  
  // --- ESTADOS DE PAGINACIÓN POR PESTAÑA ---
  const [clientRowsPerPage, setClientRowsPerPage] = useState('10');
  const [clientCurrentPage, setClientCurrentPage] = useState(1);

  const [catalogRowsPerPage, setCatalogRowsPerPage] = useState('10');
  const [catalogCurrentPage, setCatalogCurrentPage] = useState(1);

  const [quoteRowsPerPage, setQuoteRowsPerPage] = useState('10');
  const [quoteCurrentPage, setQuoteCurrentPage] = useState(1);

  const [orderRowsPerPage, setOrderRowsPerPage] = useState('10');
  const [orderCurrentPage, setOrderCurrentPage] = useState(1);

  const [reportSearch, setReportSearch] = useState('');
  const [reportRowsPerPage, setReportRowsPerPage] = useState('10');
  const [reportCurrentPage, setReportCurrentPage] = useState(1);
  const [showReportControlPrintModal, setShowReportControlPrintModal] = useState(false);
  const [selectedReportIds, setSelectedReportIds] = useState([]);

  // --- ESTADOS DE INFORMES & FINANZAS (ANALYTICS / KPIS) ---
  const [analyticsReportType, setAnalyticsReportType] = useState('financial'); // 'financial' | 'tests' | 'quotations' | 'orders'
  const [analyticsDateRange, setAnalyticsDateRange] = useState('ALL'); // 'ALL' | 'THIS_YEAR' | 'LAST_YEAR' | 'THIS_MONTH' | 'THIS_QUARTER' | 'CUSTOM'
  const [analyticsStartDate, setAnalyticsStartDate] = useState('');
  const [analyticsEndDate, setAnalyticsEndDate] = useState('');
  const [analyticsClientFilter, setAnalyticsClientFilter] = useState('ALL');
  const [analyticsSearchQuery, setAnalyticsSearchQuery] = useState('');
  const [showAnalyticsPrintModal, setShowAnalyticsPrintModal] = useState(false);
  const [testsGroupingMode, setTestsGroupingMode] = useState('grouped'); // 'grouped' | 'flat'
  const [testsAreaFilter, setTestsAreaFilter] = useState('ALL');

  // --- ESTADOS PARA GRÁFICO DE BARRAS FINANCIERO ---
  const [financialChartMode, setFinancialChartMode] = useState('clients'); // 'clients' | 'monthly' | 'areas' | 'status'
  const [financialChartMetric, setFinancialChartMetric] = useState('total'); // 'total' | 'subtotal' | 'pagado'
  const [financialChartShowValues, setFinancialChartShowValues] = useState(true);
  const [financialChartLayout, setFinancialChartLayout] = useState('vertical'); // 'vertical' | 'horizontal'
  const [financialChartHovered, setFinancialChartHovered] = useState(null);

  // --- ESTADOS DE PEDIDOS DE CLIENTES (RA-LSMCH-037) ---
  const [pedidoSearch, setPedidoSearch] = useState('');
  const [pedidoRowsPerPage, setPedidoRowsPerPage] = useState('10');
  const [pedidoCurrentPage, setPedidoCurrentPage] = useState(1);
  const [selectedPedidoIds, setSelectedPedidoIds] = useState([]);
  const [showPedidoModal, setShowPedidoModal] = useState(false);
  const [editingPedido, setEditingPedido] = useState(null);
  const [selectedPedidoForPrint, setSelectedPedidoForPrint] = useState(null);
  const [pedidoFormData, setPedidoFormData] = useState({
    numeroPedido: '',
    fechaPedido: new Date().toISOString().split('T')[0],
    clientNombre: '',
    clientDireccion: '',
    clientRuc: '',
    clientDv: '',
    proyecto: '',
    ubicacionProyecto: '',
    clientTelefono: '',
    clientContacto: '',
    clientCelular: '',
    clientEmail: '',
    observaciones: '',
    atendidoPor: 'Carmen Jurado',
    pasaACotizacion: 'Sí',
    numeroCotizacion: '',
    items: [],
  });

  // Selección Múltiple y Borrado en Lote de Clientes
  const [selectedClientIds, setSelectedClientIds] = useState([]);
  const [showClientModal, setShowClientModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [selectedClientForView, setSelectedClientForView] = useState(null); // Ficha del Cliente
  const [clientFormData, setClientFormData] = useState({
    nombreEmpresa: '',
    ruc: '',
    dv: '',
    contactoNombre: '',
    responsableProyecto: '',
    cargo: '',
    telefono: '',
    celular: '',
    email: '',
    direccion: '',
    tipoCliente: 'Empresa Privada',
    categoria: 'Frecuente',
    notas: '',
  });

  // --- ESTADO Y PARSER DE IMPORTACIÓN DE CLIENTES EN LOTE ---
  const [showImportClientsModal, setShowImportClientsModal] = useState(false);
  const [clientPasteText, setClientPasteText] = useState('');
  const [parsedImportClients, setParsedImportClients] = useState([]);

  const parseClientText = (text) => {
    const cleanInput = fixGarbledAccents(text);
    setClientPasteText(cleanInput);
    if (!cleanInput.trim()) {
      setParsedImportClients([]);
      return;
    }
    const lines = cleanInput.trim().split(/\r?\n/);
    const result = [];
    lines.forEach((line, idx) => {
      if (!line.trim()) return;
      // Detect separator: Tab, Semicolon, or Comma
      let cols = [];
      if (line.includes('\t')) cols = line.split('\t');
      else if (line.includes(';')) cols = line.split(';');
      else cols = line.split(',');

      // Ignore header row if detected
      if (idx === 0 && (line.toLowerCase().includes('empresa') || line.toLowerCase().includes('nombre') || line.toLowerCase().includes('razon social'))) {
        return;
      }

      const nombre = fixGarbledAccents(cols[0] ? cols[0].trim() : '');
      if (!nombre) return;

      const ruc = fixGarbledAccents(cols[1] ? cols[1].trim() : '');
      const dv = fixGarbledAccents(cols[2] ? cols[2].trim() : '');
      const contacto = fixGarbledAccents(cols[3] ? cols[3].trim() : '');
      const telefono = fixGarbledAccents(cols[4] ? cols[4].trim() : '');
      const email = fixGarbledAccents(cols[5] ? cols[5].trim() : '');
      const direccion = fixGarbledAccents(cols[6] ? cols[6].trim() : '');
      const rawTipo = fixGarbledAccents(cols[7] ? cols[7].trim() : '');
      const tipo = detectClientType(nombre, ruc, rawTipo);

      result.push({
        nombreEmpresa: nombre,
        ruc,
        dv,
        contactoNombre: contacto,
        responsableProyecto: contacto,
        cargo: 'Contacto Principal',
        telefono,
        celular: telefono,
        email,
        direccion,
        tipoCliente: tipo,
        categoria: 'Frecuente',
        fechaRegistro: new Date().toISOString().split('T')[0],
      });
    });
    setParsedImportClients(result);
  };

  const handleConfirmBatchImport = () => {
    if (parsedImportClients.length === 0) {
      alert('No hay clientes válidos para importar. Verifique el texto o archivo ingresado.');
      return;
    }
    const count = addMultipleClients(parsedImportClients);
    alert(`¡Éxito! Se han añadido ${count} cliente(s) a la base de datos de LSMCH.`);
    setShowImportClientsModal(false);
    setClientPasteText('');
    setParsedImportClients([]);
  };

  // --- ESTADOS DE CATÁLOGO DE ENSAYOS ---
  const [serviceSearch, setServiceSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState('ALL');
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceFormData, setServiceFormData] = useState({
    codigoEnsayo: '',
    nombre: '',
    area: 'Suelos',
    norma: 'ASTM D422',
    normaEquivalente: '',
    precioUnitario: 50.00,
    precio2a4: '',
    precio5oMas: '',
    tiempoEntregaDias: 3,
    muestraRequerida: '',
    descripcion: '',
  });

  // --- ESTADOS Y PARSER DE IMPORTACIÓN DE ENSAYOS / TARIFARIO EN LOTE ---
  const [showImportServicesModal, setShowImportServicesModal] = useState(false);
  const [servicePasteText, setServicePasteText] = useState('');
  const [parsedImportServices, setParsedImportServices] = useState([]);

  const parseServiceText = (text) => {
    const cleanInput = fixGarbledAccents(text);
    setServicePasteText(cleanInput);
    if (!cleanInput.trim()) {
      setParsedImportServices([]);
      return;
    }

    const lines = cleanInput.trim().split(/\r?\n/);
    const result = [];

    let codeCol = -1, nameCol = -1, areaCol = -1, normaCol = -1, priceCol = -1, daysCol = -1, sampleCol = -1, descCol = -1;

    lines.forEach((line, idx) => {
      if (!line.trim()) return;
      let cols = [];
      if (line.includes('\t')) cols = line.split('\t');
      else if (line.includes(';')) cols = line.split(';');
      else cols = line.split(',');

      // Si la primera fila es encabezado, detectar índices dinámicamente
      if (idx === 0 && (line.toLowerCase().includes('codigo') || line.toLowerCase().includes('código') || line.toLowerCase().includes('nombre') || line.toLowerCase().includes('ensayo') || line.toLowerCase().includes('precio'))) {
        cols.forEach((col, cIdx) => {
          const colLower = col.toLowerCase().trim();
          if (colLower.includes('codigo') || colLower.includes('código') || colLower.includes('cod')) codeCol = cIdx;
          else if (colLower.includes('nombre') || colLower.includes('ensayo') || colLower.includes('servicio')) nameCol = cIdx;
          else if (colLower.includes('area') || colLower.includes('área') || colLower.includes('categoria')) areaCol = cIdx;
          else if (colLower.includes('norma')) normaCol = cIdx;
          else if (colLower.includes('precio') || colLower.includes('costo') || colLower.includes('monto') || colLower.includes('tarifa') || colLower.includes('$')) priceCol = cIdx;
          else if (colLower.includes('tiempo') || colLower.includes('dias') || colLower.includes('días') || colLower.includes('entrega')) daysCol = cIdx;
          else if (colLower.includes('muestra')) sampleCol = cIdx;
          else if (colLower.includes('descripcion') || colLower.includes('descripción') || colLower.includes('nota')) descCol = cIdx;
        });
        return;
      }

      const getCol = (idxVar, fallbackIdx) => {
        const targetIdx = idxVar >= 0 ? idxVar : fallbackIdx;
        return cols[targetIdx] ? cols[targetIdx].trim() : '';
      };

      const rawCode = fixGarbledAccents(getCol(codeCol, 0));
      const nombre = fixGarbledAccents(getCol(nameCol, 1));
      if (!nombre && !rawCode) return;
      const codigoEnsayo = formatServiceCode(rawCode, servicesCatalog.length + result.length + 1);

      const areaRaw = fixGarbledAccents(getCol(areaCol, 2));
      let area = 'Suelos';
      if (areaRaw) {
        const lower = areaRaw.toLowerCase();
        if (lower.includes('agregado')) area = 'Agregados';
        else if (lower.includes('concreto') || lower.includes('hormigon')) area = 'Concreto';
        else if (lower.includes('asfalto') || lower.includes('mezcla')) area = 'Asfalto';
        else if (lower.includes('suelo')) area = 'Suelos';
        else area = areaRaw;
      }

      const norma = fixGarbledAccents(getCol(normaCol, 3)) || 'ASTM / AASHTO';
      const priceRaw = getCol(priceCol, 4).replace(/^\s*(?:B\s*\/\s*\.?|\$)\s*/i, '');
      const price = /^-?\d{1,3}(?:,\d{3})+\.\d+$/.test(priceRaw.trim())
        ? Number(priceRaw.replaceAll(',', ''))
        : parseLabNumber(priceRaw);
      const precioUnitario = price ?? 50;

      const daysRaw = getCol(daysCol, 5).replace(/[^0-9]/g, '');
      const tiempoEntregaDias = parseInt(daysRaw, 10) || 3;

      const muestraRequerida = fixGarbledAccents(getCol(sampleCol, 6));
      const descripcion = fixGarbledAccents(getCol(descCol, 7));

      result.push({
        codigoEnsayo,
        nombre: nombre || rawCode || 'Ensayo de Laboratorio',
        area,
        norma,
        precioUnitario,
        tiempoEntregaDias,
        muestraRequerida,
        descripcion,
      });
    });

    setParsedImportServices(result);
  };

  const handleConfirmBatchServiceImport = () => {
    if (parsedImportServices.length === 0) {
      alert('No hay ensayos válidos para importar. Verifique el archivo o texto ingresado.');
      return;
    }
    const count = addMultipleServices(parsedImportServices);
    alert(`¡Éxito! Se han añadido ${count} ensayo(s) al catálogo tarifario de LSMCH.`);
    setShowImportServicesModal(false);
    setServicePasteText('');
    setParsedImportServices([]);
  };

  // --- ESTADOS DE COTIZACIONES ---
  const [quoteSearch, setQuoteSearch] = useState('');
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState(null);
  const [clientSearchInput, setClientSearchInput] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);

  const handleOpenQuoteModal = (quotation = null) => {
    if (quotation) {
      setEditingQuotation(quotation);
      setNewQuoteData({
        clientId: quotation.clientId || '',
        clientNombre: quotation.clientNombre || '',
        clientRuc: quotation.clientRuc || '',
        clientDv: quotation.clientDv || '',
        clientContacto: quotation.clientContacto || '',
        clientResponsable: quotation.clientResponsable || '',
        clientEmail: quotation.clientEmail || '',
        clientTelefono: quotation.clientTelefono || '',
        clientDireccion: quotation.clientDireccion || '',
        proyecto: quotation.proyecto || '',
        ubicacion: quotation.ubicacion || '',
        movilizacionLugar: quotation.movilizacionLugar || 'Boquete',
        movilizacionMonto: quotation.movilizacionMonto !== undefined ? quotation.movilizacionMonto : 15,
        viaticosMonto: quotation.viaticosMonto || 0,
        cotizadoPor: quotation.cotizadoPor || 'Licdo. Ricardo Montero',
        validezDias: quotation.validezDias || 30,
        itbmsAplica: false,
        tiempoEntregaInforme: quotation.tiempoEntregaInforme || '5 a 7 días hábiles',
        observaciones: quotation.observaciones || '',
        items: Array.isArray(quotation.items) ? quotation.items.map(it => ({ ...it })) : [],
      });
      setClientSearchInput(quotation.clientNombre || '');
    } else {
      setEditingQuotation(null);
      setNewQuoteData({
        clientId: '',
        proyecto: '',
        ubicacion: '',
        movilizacionLugar: 'Boquete',
        movilizacionMonto: 15,
        viaticosMonto: 0,
        cotizadoPor: 'Licdo. Ricardo Montero',
        validezDias: 30,
        itbmsAplica: false,
        tiempoEntregaInforme: '5 a 7 días hábiles',
        observaciones: 'El área donde se realizaran los estudios debe estar libre de escombros y limpio de malezas. De igual forma el cliente de ubicar de ser posible los dos puntos donde sea las percolaciones, o bien indicarnos el recorrido del sistema sanitario de acuerdo a los planos.',
        items: [],
      });
      setClientSearchInput('');
    }
    setShowClientDropdown(false);
    setShowQuoteModal(true);
  };

  const filteredClientsForSelect = (clients || []).filter((c) => {
    if (!clientSearchInput.trim()) return true;
    const q = clientSearchInput.toLowerCase();
    return (
      (c.nombreEmpresa || '').toLowerCase().includes(q) ||
      (c.ruc || '').toLowerCase().includes(q) ||
      (c.contactoNombre || '').toLowerCase().includes(q) ||
      (c.responsableProyecto || '').toLowerCase().includes(q)
    );
  });

  const [showMobilizationModal, setShowMobilizationModal] = useState(false);
  const [mobSearch, setMobSearch] = useState('');
  const [showMobZoneForm, setShowMobZoneForm] = useState(false);
  const [editingMobZone, setEditingMobZone] = useState(null);
  const [mobZoneFormData, setMobZoneFormData] = useState({
    zona: 'Zona No. 1',
    lugar: '',
    precio: 0.0,
  });

  const handleOpenAddMobZone = () => {
    setEditingMobZone(null);
    setMobZoneFormData({ zona: 'Zona No. 1', lugar: '', precio: 0.0 });
    setShowMobZoneForm(true);
  };

  const handleOpenEditMobZone = (item) => {
    setEditingMobZone(item);
    setMobZoneFormData({
      zona: item.zona || 'Zona No. 1',
      lugar: item.lugar || '',
      precio: item.precio || 0.0,
    });
    setShowMobZoneForm(true);
  };

  const handleSaveMobZone = (e) => {
    e.preventDefault();
    if (!mobZoneFormData.lugar.trim()) {
      alert('Por favor ingrese el nombre del lugar o corregimiento.');
      return;
    }
    if (editingMobZone) {
      updateMobilizationZone(editingMobZone.id, mobZoneFormData);
    } else {
      addMobilizationZone(mobZoneFormData);
    }
    setShowMobZoneForm(false);
    setEditingMobZone(null);
    setMobZoneFormData({ zona: 'Zona No. 1', lugar: '', precio: 0.0 });
  };

  const handleDeleteMobZone = (item, e) => {
    e.stopPropagation();
    if (confirm(`¿Está seguro de eliminar "${item.lugar}" (${item.zona}) del tarifario?`)) {
      deleteMobilizationZone(item.id);
    }
  };

  const filteredMobZones = (mobilizationZones || []).filter((m) => {
    if (!mobSearch.trim()) return true;
    const query = mobSearch.toLowerCase();
    return (m.zona || '').toLowerCase().includes(query) || (m.lugar || '').toLowerCase().includes(query);
  });

  const [selectedQuoteForPrint, setSelectedQuoteForPrint] = useState(null);
  const [showQuoteControlPrintModal, setShowQuoteControlPrintModal] = useState(false);
  const [newQuoteData, setNewQuoteData] = useState({
    clientId: '',
    proyecto: '',
    ubicacion: '',
    movilizacionLugar: 'Boquete',
    movilizacionMonto: 15,
    viaticosMonto: 0,
    cotizadoPor: 'Licdo. Ricardo Montero',
    validezDias: 30,
    itbmsAplica: false,
    tiempoEntregaInforme: '5 a 7 días hábiles',
    observaciones: 'El área donde se realizaran los estudios debe estar libre de escombros y limpio de malezas. De igual forma el cliente de ubicar de ser posible los dos puntos donde sea las percolaciones, o bien indicarnos el recorrido del sistema sanitario de acuerdo a los planos.',
    items: [],
  });
  const [selectedServiceToAdd, setSelectedServiceToAdd] = useState('');
  const [selectedNormToAdd, setSelectedNormToAdd] = useState('');
  const [itemQuantityInput, setItemQuantityInput] = useState(1);

  // Helpers para normas múltiples (ASTM / AASHTO) y tarifas escalonadas por cantidad
  const getServiceNormOptions = (service) => {
    if (!service) return [];
    if (Array.isArray(service.normas) && service.normas.length > 0) {
      return service.normas.filter(Boolean);
    }
    return service.norma ? [service.norma] : ['No normada'];
  };

  const resolveServicePricing = (service, quantity) => {
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const tiers = Array.isArray(service?.preciosEscala) ? service.preciosEscala : [];
    if (tiers.length > 0) {
      const matched =
        tiers.find((t) => qty >= (t.min || 1) && (t.max === null || t.max === undefined || qty <= t.max)) ||
        tiers[tiers.length - 1];
      return {
        unitPrice: parseFloat(matched.precio) || 0,
        tierLabel: matched.etiqueta || (tiers.length > 1 ? `${matched.min}+ ensayos` : 'Tarifa única'),
        hasTiers: tiers.length > 1,
      };
    }
    return {
      unitPrice: parseFloat(service?.precioUnitario) || 0,
      tierLabel: 'Tarifa única',
      hasTiers: false,
    };
  };

  const availableCatalogAreas = Array.from(
    new Set(['Suelos', 'Agregados', 'Concreto', 'Suelos / Agregados', 'Suelos / Agregados / Roca', 'Asfalto', ...servicesCatalog.map((s) => s.area).filter(Boolean)])
  );
  const [customItemMode, setCustomItemMode] = useState(false);
  const [customItemData, setCustomItemData] = useState({
    norma: 'No normada',
    muestra: 'Suelo',
    cantidad: 1,
    descripcion: 'Prueba de percolación ( 2 hoyos)',
    precioUnitario: 100.00
  });

  // --- ESTADOS DE ÓRDENES DE SERVICIO Y EDICIÓN COMPLETA ---
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState(null);
  const [showOrderControlPrintModal, setShowOrderControlPrintModal] = useState(false);
  const [showAddResponsibleModal, setShowAddResponsibleModal] = useState(false);
  const [newResponsibleInput, setNewResponsibleInput] = useState('');
  const [showManageQuotersModal, setShowManageQuotersModal] = useState(false);
  const [newQuoterInput, setNewQuoterInput] = useState('');
  const [showManageDeliveryTimesModal, setShowManageDeliveryTimesModal] = useState(false);
  const [newDeliveryTimeInput, setNewDeliveryTimeInput] = useState('');
  const [requestResponsiblesList, setRequestResponsiblesList] = useState(() => {
    try {
      const saved = localStorage.getItem('lsmch_request_responsibles');
      return saved ? JSON.parse(saved) : [
        'Licdo. Juan Quiel',
        'Ing. Amir Atencio',
        'Ing. Carlos Mendoza',
        'Ing. Elena Morales',
        'Carmen Jurado',
        'Licdo. Ricardo Montero'
      ];
    } catch (e) {
      return [
        'Licdo. Juan Quiel',
        'Ing. Amir Atencio',
        'Ing. Carlos Mendoza',
        'Ing. Elena Morales',
        'Carmen Jurado',
        'Licdo. Ricardo Montero'
      ];
    }
  });

  const handleAddRequestResponsible = (name) => {
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    if (!requestResponsiblesList.includes(trimmed)) {
      const updated = [...requestResponsiblesList, trimmed];
      setRequestResponsiblesList(updated);
      try {
        localStorage.setItem('lsmch_request_responsibles', JSON.stringify(updated));
      } catch (e) {}
    }
  };

  const [showOrderEditModal, setShowOrderEditModal] = useState(false);
  const [editingOrderData, setEditingOrderData] = useState(null);

  const handleOpenOrderEditModal = (order) => {
    setEditingOrderData({
      id: order.id,
      numeroOrden: order.numeroOrden || '',
      numeroCotizacion: order.numeroCotizacion || '',
      fechaOrden: order.fechaOrden || new Date().toISOString().split('T')[0],
      fechaEntregaEstimada: order.fechaEntregaEstimada || '',
      estado: order.estado || 'En Proceso',
      aprobadoPor: order.aprobadoPor || currentRole.name,
      responsableTecnico: order.responsableTecnico || 'Licdo. Juan Quiel',
      atendidoPor: order.atendidoPor || 'Carmen Jurado',

      clientNombre: order.clientNombre || '',
      clientRuc: order.clientRuc || order.ruc || '',
      clientDv: order.clientDv || order.dv || '',
      clientTelefono: order.clientTelefono || order.telefono || '',
      clientEmail: order.clientEmail || order.email || '',
      clientDireccion: order.clientDireccion || order.direccion || '',
      clientContacto: order.clientContacto || order.contactoNombre || '',

      proyecto: order.proyecto || order.nombreProyecto || '',
      ubicacionProyecto: order.ubicacionProyecto || order.ubicacion || '',
      responsableProyecto: order.responsableProyecto || order.contacto || '',
      celular: order.celular || order.clientTelefono || '',

      tipoServicio: order.tipoServicio || 'Ensayos',
      efectuadoPor: order.efectuadoPor || 'Laboratorio / Inspección',

      metodologia: order.metodologia || '',
      subcontratacion: order.subcontratacion || 'No',
      subcontratacionDetalle: order.subcontratacionDetalle || '',
      conformidad: order.conformidad || 'No',
      especificacionNorma: order.especificacionNorma || '',
      reglaDecision: order.reglaDecision || 'No Aplica',
      desviacion: order.desviacion || 'No',
      desviacionDetalle: order.desviacionDetalle || '',

      observaciones: order.observaciones || '',

      montoTotal: order.montoTotal || order.costoTotal || '',
      costoTotal: order.costoTotal || order.montoTotal || '',
      cancela: order.cancela || false,
      comprobanteVenta: order.comprobanteVenta || '',
      informeLsmch: order.informeLsmch || '',
      cantidadInformes: order.cantidadInformes || '1',
      apoyoInstitucional: order.apoyoInstitucional || false,
      documentoRelacionado: order.documentoRelacionado || '',

      items: order.items || [],
    });
    setShowOrderEditModal(true);
  };

  const handleSaveOrderEdit = (e) => {
    e.preventDefault();
    if (!editingOrderData) return;
    updateServiceOrder(editingOrderData.id, editingOrderData);
    if (selectedOrderForPrint && selectedOrderForPrint.id === editingOrderData.id) {
      setSelectedOrderForPrint(editingOrderData);
    }
    setShowOrderEditModal(false);
    setEditingOrderData(null);
  };

  // --- FILTRADOS ---
  const filteredClients = clients.map((c) => {
    const clean = sanitizeClientData(c);
    return {
      ...clean,
      tipoCliente: detectClientType(clean.nombreEmpresa, clean.ruc, clean.tipoCliente),
    };
  }).filter((c) => {
    const term = normalizeStr(clientSearch);
    const matchTerm =
      normalizeStr(c.nombreEmpresa).includes(term) ||
      normalizeStr(c.ruc).includes(term) ||
      normalizeStr(c.contactoNombre).includes(term) ||
      normalizeStr(c.responsableProyecto).includes(term) ||
      normalizeStr(c.direccion).includes(term) ||
      normalizeStr(c.email).includes(term);
    const matchType =
      clientTypeFilter === 'ALL' ||
      c.tipoCliente === clientTypeFilter ||
      (clientTypeFilter.includes('Particular') && (c.tipoCliente === 'Particular' || c.tipoCliente === 'Particular / Independiente'));
    return matchTerm && matchType;
  });

  const isAllClientsSelected =
    filteredClients.length > 0 &&
    filteredClients.every((c) => selectedClientIds.includes(c.id));

  const handleToggleSelectAllClients = () => {
    if (isAllClientsSelected) {
      setSelectedClientIds([]);
    } else {
      setSelectedClientIds(filteredClients.map((c) => c.id));
    }
  };

  const handleToggleSelectOneClient = (id) => {
    if (selectedClientIds.includes(id)) {
      setSelectedClientIds(selectedClientIds.filter((item) => item !== id));
    } else {
      setSelectedClientIds([...selectedClientIds, id]);
    }
  };

  const handleDeleteSelectedClients = () => {
    if (selectedClientIds.length === 0) return;
    if (confirm(`¿Está seguro de eliminar ${selectedClientIds.length} cliente(s) seleccionado(s) de la base de datos de LSMCH?`)) {
      deleteMultipleClients(selectedClientIds);
      setSelectedClientIds([]);
    }
  };

  const filteredServices = servicesCatalog.filter((s) => {
    const term = serviceSearch.toLowerCase();
    const matchTerm =
      (s.nombre || '').toLowerCase().includes(term) ||
      (s.codigoEnsayo || '').toLowerCase().includes(term) ||
      (s.norma || '').toLowerCase().includes(term);
    const matchArea = areaFilter === 'ALL' || s.area === areaFilter;
    return matchTerm && matchArea;
  });

  const isAllServicesSelected =
    filteredServices.length > 0 &&
    filteredServices.every((s) => selectedServiceIds.includes(s.id));

  const handleToggleSelectAllServices = () => {
    if (isAllServicesSelected) {
      setSelectedServiceIds([]);
    } else {
      setSelectedServiceIds(filteredServices.map((s) => s.id));
    }
  };

  const handleToggleSelectOneService = (id) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelectedServices = () => {
    if (selectedServiceIds.length === 0) return;
    if (confirm(`¿Está seguro de eliminar ${selectedServiceIds.length} ensayo(s) seleccionado(s) del catálogo de LSMCH?`)) {
      if (deleteMultipleServices) {
        deleteMultipleServices(selectedServiceIds);
      } else {
        selectedServiceIds.forEach((id) => deleteService(id));
      }
      setSelectedServiceIds([]);
    }
  };

  const filteredQuotations = quotations.filter((q) => {
    const term = quoteSearch.toLowerCase();
    return (
      (q.numeroCotizacion || '').toLowerCase().includes(term) ||
      (q.clientNombre || '').toLowerCase().includes(term) ||
      (q.proyecto || '').toLowerCase().includes(term)
    );
  });

  const filteredOrders = serviceOrders.filter((o) => {
    const term = orderSearch.toLowerCase();
    return (
      (o.numeroOrden || '').toLowerCase().includes(term) ||
      (o.clientNombre || '').toLowerCase().includes(term) ||
      (o.proyecto || '').toLowerCase().includes(term) ||
      (o.numeroCotizacion || '').toLowerCase().includes(term)
    );
  });

  // --- CÁLCULOS DE PAGINACIÓN POR PESTAÑA ---
  const clientPageSize = clientRowsPerPage === 'ALL' ? filteredClients.length || 1 : parseInt(clientRowsPerPage, 10) || 10;
  const totalClientPages = clientRowsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(filteredClients.length / clientPageSize));
  const safeClientPage = Math.min(Math.max(1, clientCurrentPage), totalClientPages);
  const paginatedClients = clientRowsPerPage === 'ALL'
    ? filteredClients
    : filteredClients.slice((safeClientPage - 1) * clientPageSize, safeClientPage * clientPageSize);

  const catalogPageSize = catalogRowsPerPage === 'ALL' ? filteredServices.length || 1 : parseInt(catalogRowsPerPage, 10) || 10;
  const totalCatalogPages = catalogRowsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(filteredServices.length / catalogPageSize));
  const safeCatalogPage = Math.min(Math.max(1, catalogCurrentPage), totalCatalogPages);
  const paginatedServices = catalogRowsPerPage === 'ALL'
    ? filteredServices
    : filteredServices.slice((safeCatalogPage - 1) * catalogPageSize, safeCatalogPage * catalogPageSize);

  const quotePageSize = quoteRowsPerPage === 'ALL' ? filteredQuotations.length || 1 : parseInt(quoteRowsPerPage, 10) || 10;
  const totalQuotePages = quoteRowsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(filteredQuotations.length / quotePageSize));
  const safeQuotePage = Math.min(Math.max(1, quoteCurrentPage), totalQuotePages);
  const paginatedQuotations = quoteRowsPerPage === 'ALL'
    ? filteredQuotations
    : filteredQuotations.slice((safeQuotePage - 1) * quotePageSize, safeQuotePage * quotePageSize);

  const orderPageSize = orderRowsPerPage === 'ALL' ? filteredOrders.length || 1 : parseInt(orderRowsPerPage, 10) || 10;
  const totalOrderPages = orderRowsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(filteredOrders.length / orderPageSize));
  const safeOrderPage = Math.min(Math.max(1, orderCurrentPage), totalOrderPages);
  const paginatedOrders = orderRowsPerPage === 'ALL'
    ? filteredOrders
    : filteredOrders.slice((safeOrderPage - 1) * orderPageSize, safeOrderPage * orderPageSize);

  // --- CÁLCULOS DE PAGINACIÓN PEDIDOS DE CLIENTES ---
  const filteredPedidos = (clientOrders || []).filter((p) => {
    const term = pedidoSearch.toLowerCase();
    return (
      (p.numeroPedido || '').toLowerCase().includes(term) ||
      (p.clientNombre || '').toLowerCase().includes(term) ||
      (p.proyecto || '').toLowerCase().includes(term) ||
      (p.numeroCotizacion || '').toLowerCase().includes(term)
    );
  });

  const pedidoPageSize = pedidoRowsPerPage === 'ALL' ? filteredPedidos.length || 1 : parseInt(pedidoRowsPerPage, 10) || 10;
  const totalPedidoPages = pedidoRowsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(filteredPedidos.length / pedidoPageSize));
  const safePedidoPage = Math.min(Math.max(1, pedidoCurrentPage), totalPedidoPages);
  const paginatedPedidos = pedidoRowsPerPage === 'ALL'
    ? filteredPedidos
    : filteredPedidos.slice((safePedidoPage - 1) * pedidoPageSize, safePedidoPage * pedidoPageSize);

  const isAllPedidosSelected =
    paginatedPedidos.length > 0 &&
    paginatedPedidos.every((p) => selectedPedidoIds.includes(p.id));

  const handleToggleSelectAllPedidos = () => {
    if (isAllPedidosSelected) {
      const pageIds = paginatedPedidos.map((p) => p.id);
      setSelectedPedidoIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      const pageIds = paginatedPedidos.map((p) => p.id);
      setSelectedPedidoIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleToggleSelectOnePedido = (id) => {
    setSelectedPedidoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenPedidoModal = (pedido = null) => {
    if (pedido) {
      setEditingPedido(pedido);
      setPedidoFormData({
        numeroPedido: pedido.numeroPedido || '',
        fechaPedido: pedido.fechaPedido || new Date().toISOString().split('T')[0],
        clientNombre: pedido.clientNombre || '',
        clientDireccion: pedido.clientDireccion || '',
        clientRuc: pedido.clientRuc || '',
        clientDv: pedido.clientDv || '',
        proyecto: pedido.proyecto || '',
        ubicacionProyecto: pedido.ubicacionProyecto || '',
        clientTelefono: pedido.clientTelefono || '',
        clientContacto: pedido.clientContacto || '',
        clientCelular: pedido.clientCelular || '',
        clientEmail: pedido.clientEmail || '',
        observaciones: pedido.observaciones || '',
        atendidoPor: pedido.atendidoPor || 'Carmen Jurado',
        pasaACotizacion: pedido.pasaACotizacion || 'Sí',
        numeroCotizacion: pedido.numeroCotizacion || '',
        items: pedido.items ? JSON.parse(JSON.stringify(pedido.items)) : [],
      });
    } else {
      setEditingPedido(null);
      const generatedNum = getNextClientOrderNumber ? getNextClientOrderNumber() : '';
      setPedidoFormData({
        numeroPedido: generatedNum,
        fechaPedido: new Date().toISOString().split('T')[0],
        clientNombre: '',
        clientDireccion: '',
        clientRuc: '',
        clientDv: '',
        proyecto: '',
        ubicacionProyecto: '',
        clientTelefono: '',
        clientContacto: '',
        clientCelular: '',
        clientEmail: '',
        observaciones: '',
        atendidoPor: 'Carmen Jurado',
        pasaACotizacion: 'Sí',
        numeroCotizacion: '',
        items: [
          { id: 'ITEM-1', ensayoNombre: 'Prueba de percolación (2 hoyos)', tipoMuestra: 'Suelo', cantidad: 2, normaMetodo: 'No normada' }
        ],
      });
    }
    setShowPedidoModal(true);
  };

  const handleSavePedido = () => {
    if (!pedidoFormData.clientNombre.trim()) {
      alert('Por favor ingrese el Nombre del Cliente.');
      return;
    }
    if (editingPedido) {
      updateClientOrder(editingPedido.id, pedidoFormData);
    } else {
      addClientOrder(pedidoFormData);
    }
    setShowPedidoModal(false);
  };

  const handleDeleteSinglePedido = (pedido) => {
    if (confirm(`¿Está seguro de eliminar el Pedido ${pedido.numeroPedido} de ${pedido.clientNombre}?`)) {
      deleteClientOrder(pedido.id);
    }
  };

  const handleDeleteSelectedPedidos = () => {
    if (selectedPedidoIds.length === 0) return;
    if (confirm(`¿Está seguro de eliminar los ${selectedPedidoIds.length} pedidos seleccionados?`)) {
      deleteMultipleClientOrders(selectedPedidoIds);
      setSelectedPedidoIds([]);
    }
  };

  // --- CÁLCULOS DE PAGINACIÓN REGISTRO DE INFORMES ---
  const flatReportsRegistry = getFlatReportsRegistry(serviceOrders);
  const filteredReports = flatReportsRegistry.filter((r) => {
    const term = reportSearch.toLowerCase();
    return (
      (r.numeroInforme || '').toLowerCase().includes(term) ||
      (r.numeroOrden || '').toLowerCase().includes(term) ||
      (r.clientNombre || '').toLowerCase().includes(term) ||
      (r.proyecto || '').toLowerCase().includes(term)
    );
  });

  const reportPageSize = reportRowsPerPage === 'ALL' ? filteredReports.length || 1 : parseInt(reportRowsPerPage, 10) || 10;
  const totalReportPages = reportRowsPerPage === 'ALL' ? 1 : Math.max(1, Math.ceil(filteredReports.length / reportPageSize));
  const safeReportPage = Math.min(Math.max(1, reportCurrentPage), totalReportPages);
  const paginatedReports = reportRowsPerPage === 'ALL'
    ? filteredReports
    : filteredReports.slice((safeReportPage - 1) * reportPageSize, safeReportPage * reportPageSize);

  // --- SELECCIÓN Y ELIMINACIÓN DE INFORMES ---
  const isAllReportsSelected =
    paginatedReports.length > 0 &&
    paginatedReports.every((r) => selectedReportIds.includes(r.id));

  const handleToggleSelectAllReports = () => {
    if (isAllReportsSelected) {
      const pageIds = paginatedReports.map((r) => r.id);
      setSelectedReportIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      const pageIds = paginatedReports.map((r) => r.id);
      setSelectedReportIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleToggleSelectOneReport = (id) => {
    setSelectedReportIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSingleReport = (rep) => {
    if (!rep || !rep.orderObj) return;
    if (confirm(`¿Está seguro de eliminar el informe "${rep.numeroInforme}" de la orden ${rep.numeroOrden}?`)) {
      const order = rep.orderObj;
      let currentInfs = order.informesList;
      if (!currentInfs || currentInfs.length === 0) {
        if (order.informeLsmch && order.informeLsmch.includes(' al ')) {
          const parts = order.informeLsmch.split(' al ');
          const matchStart = parts[0].match(/INF-LSMCH-(\d+)-(\d{4})/i) || parts[0].match(/INF-LSMCH-(\d{4})-(\d+)/i);
          const matchEnd = parts[1].match(/INF-LSMCH-(\d+)-(\d{4})/i) || parts[1].match(/INF-LSMCH-(\d{4})-(\d+)/i);
          if (matchStart && matchEnd) {
            const startNum = parseInt(matchStart[1], 10);
            const endNum = parseInt(matchEnd[1], 10);
            const yr = matchStart[2] && matchStart[2].length === 4 ? matchStart[2] : new Date().getFullYear();
            currentInfs = [];
            for (let i = startNum; i <= endNum; i++) {
              currentInfs.push(`INF-LSMCH-${String(i).padStart(3, '0')}-${yr}`);
            }
          } else {
            currentInfs = [order.informeLsmch];
          }
        } else if (order.informeLsmch) {
          currentInfs = [order.informeLsmch];
        } else {
          currentInfs = [];
        }
      }

      const updatedInfs = currentInfs.filter((num) => num !== rep.numeroInforme);

      let patch = {};
      if (updatedInfs.length === 0) {
        patch = {
          informesList: [],
          informeLsmch: '',
          cantidadInformes: '0',
          sinInforme: true,
        };
      } else {
        const newQty = updatedInfs.length;
        const firstInf = updatedInfs[0];
        const lastInf = updatedInfs[updatedInfs.length - 1];
        const newLsmchString = newQty > 1 ? `${firstInf} al ${lastInf}` : firstInf;
        patch = {
          informesList: updatedInfs,
          informeLsmch: newLsmchString,
          cantidadInformes: String(newQty),
          sinInforme: false,
        };
      }

      updateServiceOrder(order.id, patch);
      setSelectedReportIds((prev) => prev.filter((id) => id !== rep.id));
    }
  };

  const handleDeleteSelectedReports = () => {
    if (selectedReportIds.length === 0) return;
    if (confirm(`¿Está seguro de eliminar ${selectedReportIds.length} informe(s) seleccionado(s) del registro?`)) {
      const reportsToDelete = flatReportsRegistry.filter((r) => selectedReportIds.includes(r.id));
      const ordersMap = {};

      reportsToDelete.forEach((rep) => {
        const orderId = rep.orderObj.id;
        if (!ordersMap[orderId]) {
          ordersMap[orderId] = {
            order: rep.orderObj,
            deleteNums: new Set(),
          };
        }
        ordersMap[orderId].deleteNums.add(rep.numeroInforme);
      });

      Object.keys(ordersMap).forEach((orderId) => {
        const { order, deleteNums } = ordersMap[orderId];
        let currentInfs = order.informesList;
        if (!currentInfs || currentInfs.length === 0) {
          if (order.informeLsmch && order.informeLsmch.includes(' al ')) {
            const parts = order.informeLsmch.split(' al ');
            const matchStart = parts[0].match(/INF-LSMCH-(\d+)-(\d{4})/i) || parts[0].match(/INF-LSMCH-(\d{4})-(\d+)/i);
            const matchEnd = parts[1].match(/INF-LSMCH-(\d+)-(\d{4})/i) || parts[1].match(/INF-LSMCH-(\d{4})-(\d+)/i);
            if (matchStart && matchEnd) {
              const startNum = parseInt(matchStart[1], 10);
              const endNum = parseInt(matchEnd[1], 10);
              const yr = matchStart[2] && matchStart[2].length === 4 ? matchStart[2] : new Date().getFullYear();
              currentInfs = [];
              for (let i = startNum; i <= endNum; i++) {
                currentInfs.push(`INF-LSMCH-${String(i).padStart(3, '0')}-${yr}`);
              }
            } else {
              currentInfs = [order.informeLsmch];
            }
          } else if (order.informeLsmch) {
            currentInfs = [order.informeLsmch];
          } else {
            currentInfs = [];
          }
        }

        const updatedInfs = currentInfs.filter((num) => !deleteNums.has(num));

        let patch = {};
        if (updatedInfs.length === 0) {
          patch = {
            informesList: [],
            informeLsmch: '',
            cantidadInformes: '0',
            sinInforme: true,
          };
        } else {
          const newQty = updatedInfs.length;
          const firstInf = updatedInfs[0];
          const lastInf = updatedInfs[updatedInfs.length - 1];
          const newLsmchString = newQty > 1 ? `${firstInf} al ${lastInf}` : firstInf;
          patch = {
            informesList: updatedInfs,
            informeLsmch: newLsmchString,
            cantidadInformes: String(newQty),
            sinInforme: false,
          };
        }

        updateServiceOrder(orderId, patch);
      });

      setSelectedReportIds([]);
    }
  };

  // =========================================================================
  // --- LÓGICA DE PROCESAMIENTO: INFORMES FINANCIEROS Y OPERATIVOS (ANALYTICS) ---
  // =========================================================================

  // 1. Helper de filtro de fechas
  const isDateInRange = (dateStr) => {
    if (!dateStr) return true;
    if (analyticsDateRange === 'ALL') return true;

    const cleanStr = String(dateStr).trim().slice(0, 10);
    const parts = cleanStr.split('-');
    if (parts.length < 3) return true;

    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // 0-indexed
    const day = parseInt(parts[2], 10);
    const d = new Date(year, month, day);
    if (isNaN(d.getTime())) return true;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    if (analyticsDateRange === 'THIS_YEAR') {
      return year === currentYear;
    }
    if (analyticsDateRange === 'LAST_YEAR') {
      return year === currentYear - 1;
    }
    if (analyticsDateRange === 'THIS_MONTH') {
      return year === currentYear && month === currentMonth;
    }
    if (analyticsDateRange === 'THIS_QUARTER') {
      const currentQ = Math.floor(currentMonth / 3);
      const dateQ = Math.floor(month / 3);
      return year === currentYear && currentQ === dateQ;
    }
    if (analyticsDateRange === 'CUSTOM') {
      if (analyticsStartDate && cleanStr < analyticsStartDate) return false;
      if (analyticsEndDate && cleanStr > analyticsEndDate) return false;
      return true;
    }
    return true;
  };

  // 2. Órdenes filtradas para analytics
  const filteredAnalyticsOrders = useMemo(() => {
    return (serviceOrders || []).filter((o) => {
      const orderDate = o.fechaOrden || o.fechaSolicitud || o.fecha || '';
      if (!isDateInRange(orderDate)) return false;

      if (analyticsClientFilter !== 'ALL') {
        const matchesClient =
          o.clientId === analyticsClientFilter ||
          (o.clientNombre && o.clientNombre.toLowerCase() === analyticsClientFilter.toLowerCase());
        if (!matchesClient) return false;
      }

      if (analyticsSearchQuery.trim()) {
        const q = analyticsSearchQuery.toLowerCase();
        const matchesQuery =
          (o.numeroOrden || '').toLowerCase().includes(q) ||
          (o.clientNombre || '').toLowerCase().includes(q) ||
          (o.proyecto || '').toLowerCase().includes(q) ||
          (o.responsableTecnico || '').toLowerCase().includes(q) ||
          (o.comprobanteVenta || '').toLowerCase().includes(q) ||
          (o.estado || '').toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      return true;
    });
  }, [serviceOrders, analyticsDateRange, analyticsStartDate, analyticsEndDate, analyticsClientFilter, analyticsSearchQuery]);

  // 3. Cotizaciones filtradas para analytics
  const filteredAnalyticsQuotations = useMemo(() => {
    return (quotations || []).filter((q) => {
      const quoteDate = q.fechaCotizacion || q.fecha || '';
      if (!isDateInRange(quoteDate)) return false;

      if (analyticsClientFilter !== 'ALL') {
        const matchesClient =
          q.clientId === analyticsClientFilter ||
          (q.clientNombre && q.clientNombre.toLowerCase() === analyticsClientFilter.toLowerCase());
        if (!matchesClient) return false;
      }

      if (analyticsSearchQuery.trim()) {
        const term = analyticsSearchQuery.toLowerCase();
        const matchesQuery =
          (q.numeroCotizacion || '').toLowerCase().includes(term) ||
          (q.clientNombre || '').toLowerCase().includes(term) ||
          (q.proyecto || '').toLowerCase().includes(term) ||
          (q.cotizadoPor || '').toLowerCase().includes(term) ||
          (q.status || '').toLowerCase().includes(term);
        if (!matchesQuery) return false;
      }

      return true;
    });
  }, [quotations, analyticsDateRange, analyticsStartDate, analyticsEndDate, analyticsClientFilter, analyticsSearchQuery]);

  // 4. Estadísticas Financieras (Financial Report)
  const financialStats = useMemo(() => {
    let totalFacturado = 0;
    let totalSubtotalFacturado = 0;
    let totalITBMSFacturado = 0;
    let totalPagado = 0;
    let totalPendiente = 0;

    const clientRevenueMap = {};
    const monthlyMap = {};
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    filteredAnalyticsOrders.forEach((o) => {
      const monto = parseFloat(o.montoTotal || o.costoTotal || 0) || 0;
      const subtotal = parseFloat(o.subtotal || monto / (o.itbmsAplica ? 1.07 : 1)) || monto;
      const itbms = parseFloat(o.itbmsMonto || (monto - subtotal)) || 0;

      totalFacturado += monto;
      totalSubtotalFacturado += subtotal;
      totalITBMSFacturado += itbms;

      const isPaid =
        o.estado === 'Completada' ||
        o.estado === 'Facturada' ||
        o.cancela === true ||
        Boolean(o.comprobanteVenta);

      if (isPaid) {
        totalPagado += monto;
      } else {
        totalPendiente += monto;
      }

      // Por Cliente
      const clientKey = o.clientNombre || 'Cliente Sin Nombre';
      if (!clientRevenueMap[clientKey]) {
        clientRevenueMap[clientKey] = {
          clientNombre: clientKey,
          ruc: o.clientRuc || o.ruc || 'N/D',
          totalOrdenes: 0,
          montoTotal: 0,
          totalSubtotal: 0,
          totalITBMS: 0,
          pagado: 0,
          pendiente: 0,
        };
      }
      clientRevenueMap[clientKey].totalOrdenes += 1;
      clientRevenueMap[clientKey].montoTotal += monto;
      clientRevenueMap[clientKey].totalSubtotal += subtotal;
      clientRevenueMap[clientKey].totalITBMS += itbms;
      if (isPaid) {
        clientRevenueMap[clientKey].pagado += monto;
      } else {
        clientRevenueMap[clientKey].pendiente += monto;
      }

      // Por Mes
      const dateStr = o.fechaOrden || o.fechaSolicitud || o.fecha || '';
      let mKey = 'S/F';
      let mLabel = 'Sin Fecha';
      if (dateStr && dateStr.length >= 7) {
        const parts = String(dateStr).slice(0, 10).split('-');
        if (parts.length >= 2) {
          const yr = parts[0];
          const moIdx = parseInt(parts[1], 10) - 1;
          if (moIdx >= 0 && moIdx < 12) {
            mKey = `${yr}-${parts[1]}`;
            mLabel = `${monthNames[moIdx]} ${yr}`;
          }
        }
      }
      if (!monthlyMap[mKey]) {
        monthlyMap[mKey] = {
          key: mKey,
          label: mLabel,
          total: 0,
          subtotal: 0,
          itbms: 0,
          pagado: 0,
          pendiente: 0,
          count: 0,
        };
      }
      monthlyMap[mKey].total += monto;
      monthlyMap[mKey].subtotal += subtotal;
      monthlyMap[mKey].itbms += itbms;
      if (isPaid) {
        monthlyMap[mKey].pagado += monto;
      } else {
        monthlyMap[mKey].pendiente += monto;
      }
      monthlyMap[mKey].count += 1;
    });

    const clientRanking = Object.values(clientRevenueMap).sort(
      (a, b) => b.montoTotal - a.montoTotal
    );

    const monthlyRanking = Object.values(monthlyMap).sort((a, b) => a.key.localeCompare(b.key));

    // Desglose por Área Técnica
    const areaRevenueMap = {
      Suelos: { key: 'Suelos', label: 'Ensayos de Suelos', total: 0, subtotal: 0, count: 0, color: '#f59e0b' },
      Concreto: { key: 'Concreto', label: 'Concreto / Hormigón', total: 0, subtotal: 0, count: 0, color: '#3b82f6' },
      Agregados: { key: 'Agregados', label: 'Agregados', total: 0, subtotal: 0, count: 0, color: '#10b981' },
      Asfalto: { key: 'Asfalto', label: 'Asfalto y Mezclas', total: 0, subtotal: 0, count: 0, color: '#8b5cf6' },
      Movilizacion: { key: 'Movilización', label: 'Movilización / Campo', total: 0, subtotal: 0, count: 0, color: '#ec4899' },
      Otros: { key: 'Otros', label: 'Otros Ensayos', total: 0, subtotal: 0, count: 0, color: '#64748b' },
    };

    filteredAnalyticsOrders.forEach((o) => {
      if (Array.isArray(o.items) && o.items.length > 0) {
        o.items.forEach((it) => {
          const qty = parseInt(it.cantidad || 1, 10) || 1;
          const code = it.codigoEnsayo || it.codigo || 'S/C';
          const name = it.nombre || it.ensayoNombre || it.descripcion || 'Ensayo';
          const catalogItem = (servicesCatalog || []).find(
            (s) => s.id === it.serviceId || s.codigoEnsayo === code || s.nombre === name
          );
          const unitPrice = parseFloat(it.precioUnitario || (catalogItem ? catalogItem.precioUnitario : 0)) || 0;
          const subtotal = parseFloat(it.subtotal || qty * unitPrice) || qty * unitPrice;
          const totalWithTax = o.itbmsAplica ? subtotal * 1.07 : subtotal;

          let rawArea = it.area || (catalogItem ? catalogItem.area : 'Suelos');
          let cleanArea = 'Otros';
          const lowerArea = (rawArea || '').toLowerCase();
          if (lowerArea.includes('suelo')) cleanArea = 'Suelos';
          else if (lowerArea.includes('concreto') || lowerArea.includes('hormigon')) cleanArea = 'Concreto';
          else if (lowerArea.includes('agregado')) cleanArea = 'Agregados';
          else if (lowerArea.includes('asfalto')) cleanArea = 'Asfalto';
          else if (lowerArea.includes('movilizacion') || lowerArea.includes('transporte')) cleanArea = 'Movilizacion';

          if (!areaRevenueMap[cleanArea]) {
            areaRevenueMap[cleanArea] = { key: cleanArea, label: cleanArea, total: 0, subtotal: 0, count: 0, color: '#0ea5e9' };
          }
          areaRevenueMap[cleanArea].total += totalWithTax;
          areaRevenueMap[cleanArea].subtotal += subtotal;
          areaRevenueMap[cleanArea].count += qty;
        });
      }
    });

    const areaRanking = Object.values(areaRevenueMap).filter((a) => a.total > 0).sort((a, b) => b.total - a.total);

    // Desglose por Estado Financiero
    const statusRanking = [
      { key: 'total', label: 'Total Facturado', total: totalFacturado, count: filteredAnalyticsOrders.length, color: '#0ea5e9' },
      { key: 'pagado', label: 'Cobrado / Cancelado', total: totalPagado, count: filteredAnalyticsOrders.filter((o) => o.estado === 'Completada' || o.estado === 'Facturada' || o.cancela || Boolean(o.comprobanteVenta)).length, color: '#10b981' },
      { key: 'pendiente', label: 'Saldo Pendiente', total: totalPendiente, count: filteredAnalyticsOrders.filter((o) => !(o.estado === 'Completada' || o.estado === 'Facturada' || o.cancela || Boolean(o.comprobanteVenta))).length, color: '#f59e0b' },
      { key: 'subtotal', label: 'Subtotal Neto (Sin ITBMS)', total: totalSubtotalFacturado, count: filteredAnalyticsOrders.length, color: '#6366f1' },
      { key: 'itbms', label: 'ITBMS 7%', total: totalITBMSFacturado, count: filteredAnalyticsOrders.length, color: '#ec4899' },
    ];

    let totalCotizado = 0;
    let totalCotizadoAprobado = 0;
    let cotizacionesAprobadasCount = 0;

    filteredAnalyticsQuotations.forEach((q) => {
      const tot = parseFloat(q.total || q.montoTotal || 0) || 0;
      totalCotizado += tot;
      if (q.status === 'Aprobada' || q.status === 'Facturada') {
        totalCotizadoAprobado += tot;
        cotizacionesAprobadasCount += 1;
      }
    });

    const tasaConversion = filteredAnalyticsQuotations.length
      ? (cotizacionesAprobadasCount / filteredAnalyticsQuotations.length) * 100
      : 0;

    return {
      totalFacturado,
      totalSubtotalFacturado,
      totalITBMSFacturado,
      totalPagado,
      totalPendiente,
      clientRanking,
      monthlyRanking,
      areaRanking,
      statusRanking,
      totalCotizado,
      totalCotizadoAprobado,
      cotizacionesAprobadasCount,
      tasaConversion,
    };
  }, [filteredAnalyticsOrders, filteredAnalyticsQuotations, servicesCatalog]);

  // Derivación de Datos para el Gráfico de Barras Financiero
  const chartBars = useMemo(() => {
    let list = [];
    if (financialChartMode === 'clients') {
      list = (financialStats.clientRanking || []).map((c, idx) => {
        let amt = c.montoTotal;
        if (financialChartMetric === 'subtotal') amt = c.totalSubtotal;
        else if (financialChartMetric === 'pagado') amt = c.pagado;
        return {
          id: `client-${idx}`,
          label: c.clientNombre,
          shortLabel: c.clientNombre.length > 15 ? c.clientNombre.slice(0, 14) + '…' : c.clientNombre,
          sublabel: c.ruc,
          amount: amt,
          totalFacturado: c.montoTotal,
          subtotal: c.totalSubtotal,
          itbms: c.totalITBMS,
          pagado: c.pagado,
          pendiente: c.pendiente,
          count: c.totalOrdenes,
          countLabel: 'órdenes',
          color: idx % 2 === 0 ? '#0ea5e9' : '#38bdf8',
        };
      });
    } else if (financialChartMode === 'monthly') {
      list = (financialStats.monthlyRanking || []).map((m, idx) => {
        let amt = m.total;
        if (financialChartMetric === 'subtotal') amt = m.subtotal;
        else if (financialChartMetric === 'pagado') amt = m.pagado;
        return {
          id: `month-${idx}`,
          label: m.label,
          shortLabel: m.label,
          sublabel: `${m.count} órdenes`,
          amount: amt,
          totalFacturado: m.total,
          subtotal: m.subtotal,
          itbms: m.itbms,
          pagado: m.pagado,
          pendiente: m.pendiente,
          count: m.count,
          countLabel: 'órdenes',
          color: idx % 2 === 0 ? '#6366f1' : '#818cf8',
        };
      });
    } else if (financialChartMode === 'areas') {
      list = (financialStats.areaRanking || []).map((a, idx) => {
        let amt = financialChartMetric === 'subtotal' ? a.subtotal : a.total;
        return {
          id: `area-${idx}`,
          label: a.label,
          shortLabel: a.label.length > 15 ? a.label.slice(0, 14) + '…' : a.label,
          sublabel: a.key,
          amount: amt,
          totalFacturado: a.total,
          subtotal: a.subtotal,
          itbms: a.total - a.subtotal,
          pagado: 0,
          pendiente: 0,
          count: a.count,
          countLabel: 'muestras',
          color: a.color || '#10b981',
        };
      });
    } else if (financialChartMode === 'status') {
      list = (financialStats.statusRanking || []).map((s, idx) => {
        return {
          id: `status-${idx}`,
          label: s.label,
          shortLabel: s.label.length > 15 ? s.label.slice(0, 14) + '…' : s.label,
          sublabel: '',
          amount: s.total,
          totalFacturado: s.total,
          subtotal: 0,
          itbms: 0,
          pagado: 0,
          pendiente: 0,
          count: s.count,
          countLabel: 'órdenes',
          color: s.color,
        };
      });
    }
    return list;
  }, [financialStats, financialChartMode, financialChartMetric]);

  const chartMaxAmount = useMemo(() => {
    return Math.max(...chartBars.map((b) => b.amount), 0.01);
  }, [chartBars]);

  const chartTotalAmount = useMemo(() => {
    return chartBars.reduce((acc, b) => acc + b.amount, 0);
  }, [chartBars]);

  const chartAvgAmount = useMemo(() => {
    return chartBars.length > 0 ? chartTotalAmount / chartBars.length : 0;
  }, [chartBars, chartTotalAmount]);

  const chartTopItem = useMemo(() => {
    if (chartBars.length === 0) return null;
    return [...chartBars].sort((a, b) => b.amount - a.amount)[0];
  }, [chartBars]);

  // 5. Estadísticas de Ensayos (Tests Volume Report)
  const testsStats = useMemo(() => {
    const testMap = {};
    const areaMap = {
      Suelos: { area: 'Suelos', cantidad: 0, monto: 0, color: '#f59e0b' },
      Concreto: { area: 'Concreto', cantidad: 0, monto: 0, color: '#3b82f6' },
      Agregados: { area: 'Agregados', cantidad: 0, monto: 0, color: '#10b981' },
      Asfalto: { area: 'Asfalto', cantidad: 0, monto: 0, color: '#8b5cf6' },
      Movilizacion: { area: 'Movilización / Campo', cantidad: 0, monto: 0, color: '#ec4899' },
      Otros: { area: 'Otros Ensayos', cantidad: 0, monto: 0, color: '#64748b' },
    };

    let totalMuestrasEnsayadas = 0;
    let totalRecaudacionEnsayos = 0;

    filteredAnalyticsOrders.forEach((o) => {
      if (Array.isArray(o.items) && o.items.length > 0) {
        o.items.forEach((it) => {
          const qty = parseInt(it.cantidad || 1, 10) || 1;
          const code = it.codigoEnsayo || it.codigo || 'S/C';
          const name = it.nombre || it.ensayoNombre || it.descripcion || 'Ensayo';

          const catalogItem = servicesCatalog.find(
            (s) => s.id === it.serviceId || s.codigoEnsayo === code || s.nombre === name
          );

          const unitPrice =
            parseFloat(it.precioUnitario || (catalogItem ? catalogItem.precioUnitario : 0)) || 0;
          const subtotal = parseFloat(it.subtotal || qty * unitPrice) || qty * unitPrice;

          let rawArea = it.area || (catalogItem ? catalogItem.area : 'Suelos');
          let cleanArea = 'Otros';
          const lowerArea = (rawArea || '').toLowerCase();
          if (lowerArea.includes('suelo')) cleanArea = 'Suelos';
          else if (lowerArea.includes('concreto') || lowerArea.includes('hormigon')) cleanArea = 'Concreto';
          else if (lowerArea.includes('agregado')) cleanArea = 'Agregados';
          else if (lowerArea.includes('asfalto')) cleanArea = 'Asfalto';
          else if (lowerArea.includes('movilizacion') || lowerArea.includes('transporte')) cleanArea = 'Movilizacion';

          totalMuestrasEnsayadas += qty;
          totalRecaudacionEnsayos += subtotal;

          const key = `${code}-${name}`;
          if (!testMap[key]) {
            testMap[key] = {
              codigo: code,
              nombre: name,
              norma: it.norma || (catalogItem ? catalogItem.norma : 'ASTM / AASHTO'),
              area: cleanArea,
              cantidad: 0,
              recaudacion: 0,
              ordenesCount: 0,
            };
          }
          testMap[key].cantidad += qty;
          testMap[key].recaudacion += subtotal;
          testMap[key].ordenesCount += 1;

          if (!areaMap[cleanArea]) {
            areaMap[cleanArea] = { area: cleanArea, cantidad: 0, monto: 0, color: '#0284c7' };
          }
          areaMap[cleanArea].cantidad += qty;
          areaMap[cleanArea].monto += subtotal;
        });
      }
    });

    const testRanking = Object.values(testMap).sort((a, b) => b.cantidad - a.cantidad);
    const areaBreakdown = Object.values(areaMap).filter((a) => a.cantidad > 0);

    // Agrupación de Ensayos por Tipo / Área Técnica
    const testsGroupedByType = {};
    const canonicalAreas = [
      { key: 'Suelos', label: 'Ensayos de Suelos', color: '#f59e0b', icon: '🌱' },
      { key: 'Concreto', label: 'Ensayos de Concreto / Hormigón', color: '#3b82f6', icon: '🧱' },
      { key: 'Agregados', label: 'Ensayos de Agregados', color: '#10b981', icon: '🪨' },
      { key: 'Asfalto', label: 'Ensayos de Asfalto y Mezclas', color: '#8b5cf6', icon: '🛣️' },
      { key: 'Movilizacion', label: 'Movilización y Trabajos de Campo', color: '#ec4899', icon: '🚚' },
      { key: 'Otros', label: 'Otros Ensayos y Servicios Especiales', color: '#64748b', icon: '🧪' },
    ];

    canonicalAreas.forEach((ca) => {
      testsGroupedByType[ca.key] = {
        key: ca.key,
        area: ca.label,
        color: ca.color,
        icon: ca.icon,
        totalCantidad: 0,
        totalRecaudacion: 0,
        totalOrdenes: 0,
        items: [],
      };
    });

    testRanking.forEach((test) => {
      const aKey = test.area || 'Otros';
      if (!testsGroupedByType[aKey]) {
        testsGroupedByType[aKey] = {
          key: aKey,
          area: `Ensayos de ${aKey}`,
          color: '#0ea5e9',
          icon: '🔬',
          totalCantidad: 0,
          totalRecaudacion: 0,
          totalOrdenes: 0,
          items: [],
        };
      }
      testsGroupedByType[aKey].totalCantidad += test.cantidad;
      testsGroupedByType[aKey].totalRecaudacion += test.recaudacion;
      testsGroupedByType[aKey].totalOrdenes += test.ordenesCount;
      testsGroupedByType[aKey].items.push(test);
    });

    const groupedList = Object.values(testsGroupedByType).filter(
      (g) => g.items.length > 0
    );

    return {
      totalMuestrasEnsayadas,
      totalRecaudacionEnsayos,
      totalTiposEnsayos: testRanking.length,
      testRanking,
      areaBreakdown,
      groupedList,
    };
  }, [filteredAnalyticsOrders, servicesCatalog]);

  // 6. Estadísticas de Cotizaciones (Quotations Report)
  const quotationsStats = useMemo(() => {
    let totalCotizaciones = filteredAnalyticsQuotations.length;
    let totalMonto = 0;
    let aprobadas = 0;
    let montoAprobado = 0;
    let pendientes = 0;
    let montoPendiente = 0;
    let rechazadas = 0;
    let montoRechazado = 0;

    filteredAnalyticsQuotations.forEach((q) => {
      const tot = parseFloat(q.total || q.montoTotal || 0) || 0;
      totalMonto += tot;
      const st = (q.status || 'Pendiente').toLowerCase();
      if (st.includes('aprobada') || st.includes('facturada')) {
        aprobadas += 1;
        montoAprobado += tot;
      } else if (st.includes('rechazada') || st.includes('vencida') || st.includes('cancelada')) {
        rechazadas += 1;
        montoRechazado += tot;
      } else {
        pendientes += 1;
        montoPendiente += tot;
      }
    });

    return {
      totalCotizaciones,
      totalMonto,
      aprobadas,
      montoAprobado,
      pendientes,
      montoPendiente,
      rechazadas,
      montoRechazado,
      promedioPorCotizacion: totalCotizaciones > 0 ? totalMonto / totalCotizaciones : 0,
    };
  }, [filteredAnalyticsQuotations]);

  // 7. Estadísticas de Órdenes de Servicio / Trabajo (Work Orders Report)
  const ordersStats = useMemo(() => {
    let totalOrdenes = filteredAnalyticsOrders.length;
    let totalMonto = 0;
    let completadas = 0;
    let enProceso = 0;
    let registradas = 0;
    let totalInformesEmitidos = 0;

    filteredAnalyticsOrders.forEach((o) => {
      const monto = parseFloat(o.montoTotal || o.costoTotal || 0) || 0;
      totalMonto += monto;

      const st = (o.estado || 'En Proceso').toLowerCase();
      if (st.includes('completada') || st.includes('facturada') || st.includes('entregad')) {
        completadas += 1;
      } else if (st.includes('proceso')) {
        enProceso += 1;
      } else {
        registradas += 1;
      }

      if (!o.sinInforme) {
        const infQty = parseInt(o.cantidadInformes || (o.informesList ? o.informesList.length : 1), 10) || 1;
        totalInformesEmitidos += infQty;
      }
    });

    return {
      totalOrdenes,
      totalMonto,
      completadas,
      enProceso,
      registradas,
      totalInformesEmitidos,
    };
  }, [filteredAnalyticsOrders]);

  // 8. Exportador Excel Profesional Multi-hoja
  const exportAnalyticsToExcel = (exportAllSheets = true) => {
    try {
      const wb = XLSX.utils.book_new();
      const timestamp = new Date().toISOString().split('T')[0];

      // Hoja 1: Resumen Financiero y Clientes
      const finData = financialStats.clientRanking.map((c, idx) => ({
        'N°': idx + 1,
        'Cliente / Empresa': c.clientNombre,
        'RUC / Cédula': c.ruc,
        'Cant. Órdenes': c.totalOrdenes,
        'Subtotal Neto ($)': formatFixedNumber(c.totalSubtotal, 2),
        'ITBMS 7% ($)': formatFixedNumber(c.totalITBMS, 2),
        'Total Facturado ($)': formatFixedNumber(c.montoTotal, 2),
        'Cobrado / Cancelado ($)': formatFixedNumber(c.pagado, 2),
        'Saldo Pendiente ($)': formatFixedNumber(c.pendiente, 2),
        '% de Facturación': financialStats.totalFacturado > 0 ? `${formatFixedNumber((c.montoTotal / financialStats.totalFacturado) * 100, 1)}%` : '0%'
      }));

      finData.push({
        'N°': 'TOTALES',
        'Cliente / Empresa': `TOTAL GENERAL (${financialStats.clientRanking.length} Clientes)`,
        'RUC / Cédula': '-',
        'Cant. Órdenes': filteredAnalyticsOrders.length,
        'Subtotal Neto ($)': formatFixedNumber(financialStats.totalSubtotalFacturado, 2),
        'ITBMS 7% ($)': formatFixedNumber(financialStats.totalITBMSFacturado, 2),
        'Total Facturado ($)': formatFixedNumber(financialStats.totalFacturado, 2),
        'Cobrado / Cancelado ($)': formatFixedNumber(financialStats.totalPagado, 2),
        'Saldo Pendiente ($)': formatFixedNumber(financialStats.totalPendiente, 2),
        '% de Facturación': '100%'
      });

      const wsFin = XLSX.utils.json_to_sheet(finData);
      XLSX.utils.book_append_sheet(wb, wsFin, 'Informe Financiero');

      // Hoja 2: Cantidad de Ensayos Realizados (Agrupados por Tipo de Ensayo)
      const testsData = [];
      (testsStats.groupedList || []).forEach((group) => {
        // Encabezado de Tipo de Ensayo
        testsData.push({
          'Tipo de Ensayo': `=== ${group.area.toUpperCase()} ===`,
          'Código': '',
          'Descripción del Ensayo': `SUBTOTAL ${group.area} (${group.items.length} tipos)`,
          'Norma Técnica': '',
          'Cant. Muestras': group.totalCantidad,
          'N° Órdenes': group.totalOrdenes,
          'Recaudación Total ($)': formatFixedNumber(group.totalRecaudacion, 2),
          '% del Total': testsStats.totalMuestrasEnsayadas > 0 ? `${formatFixedNumber((group.totalCantidad / testsStats.totalMuestrasEnsayadas) * 100, 1)}%` : '0%'
        });

        group.items.forEach((t) => {
          testsData.push({
            'Tipo de Ensayo': group.area,
            'Código': t.codigo,
            'Descripción del Ensayo': t.nombre,
            'Norma Técnica': t.norma,
            'Cant. Muestras': t.cantidad,
            'N° Órdenes': t.ordenesCount,
            'Recaudación Total ($)': formatFixedNumber(t.recaudacion, 2),
            '% del Total': testsStats.totalMuestrasEnsayadas > 0 ? `${formatFixedNumber((t.cantidad / testsStats.totalMuestrasEnsayadas) * 100, 1)}%` : '0%'
          });
        });
      });

      testsData.push({
        'Tipo de Ensayo': 'TOTAL GENERAL',
        'Código': '-',
        'Descripción del Ensayo': `TOTAL DE TODOS LOS ENSAYOS (${testsStats.testRanking.length} tipos)`,
        'Norma Técnica': '-',
        'Cant. Muestras': testsStats.totalMuestrasEnsayadas,
        'N° Órdenes': filteredAnalyticsOrders.length,
        'Recaudación Total ($)': formatFixedNumber(testsStats.totalRecaudacionEnsayos, 2),
        '% del Total': '100%'
      });

      const wsTests = XLSX.utils.json_to_sheet(testsData);
      XLSX.utils.book_append_sheet(wb, wsTests, 'Cantidad de Ensayos');

      // Hoja 3: Cotizaciones
      const quotesData = filteredAnalyticsQuotations.map((q, idx) => ({
        'N°': idx + 1,
        'N° Cotización': q.numeroCotizacion,
        'Fecha Emisión': q.fechaCotizacion || q.fecha,
        'Cliente': q.clientNombre,
        'Proyecto': q.proyecto,
        'Cotizado Por': q.cotizadoPor || 'LSMCH UTP',
        'Subtotal ($)': formatFixedNumber(parseFloat(q.subtotal) || 0, 2),
        'Total ($)': formatFixedNumber(parseFloat(q.total || q.montoTotal) || 0, 2),
        'Estado': q.status || 'Pendiente'
      }));

      const wsQuotes = XLSX.utils.json_to_sheet(quotesData);
      XLSX.utils.book_append_sheet(wb, wsQuotes, 'Cotizaciones');

      // Hoja 4: Órdenes de Servicio / Trabajo
      const ordersData = filteredAnalyticsOrders.map((o, idx) => ({
        'N°': idx + 1,
        'N° Orden Servicio': o.numeroOrden,
        'Fecha Orden': o.fechaOrden,
        'Fecha Entrega Estimada': o.fechaEntregaEstimada || '-',
        'Cliente': o.clientNombre,
        'Proyecto': o.proyecto,
        'Responsable Técnico': o.responsableTecnico || '-',
        'N° Informes Técnicos': o.cantidadInformes || (o.informesList ? o.informesList.length : 1),
        'Código Informe': o.informeLsmch || '-',
        'Comprobante Venta': o.comprobanteVenta || 'Pendiente',
        'Monto Total ($)': formatFixedNumber(parseFloat(o.montoTotal || o.costoTotal) || 0, 2),
        'Estado': o.estado || 'En Proceso'
      }));

      const wsOrders = XLSX.utils.json_to_sheet(ordersData);
      XLSX.utils.book_append_sheet(wb, wsOrders, 'Órdenes de Trabajo');

      XLSX.writeFile(wb, `Informe_Ejecutivo_LSMCH_${timestamp}.xlsx`);
    } catch (err) {
      console.error('Error al exportar Excel:', err);
      alert('Ocurrió un error al generar el archivo Excel: ' + err.message);
    }
  };

  // --- MANEJADORES CLIENTES ---
  const handleOpenClientModal = (client = null) => {
    if (client) {
      setEditingClient(client);
      setClientFormData({
        nombreEmpresa: client.nombreEmpresa || '',
        ruc: client.ruc || '',
        dv: client.dv || '',
        contactoNombre: client.contactoNombre || '',
        responsableProyecto: client.responsableProyecto || '',
        cargo: client.cargo || '',
        telefono: client.telefono || '',
        celular: client.celular || '',
        email: client.email || '',
        direccion: client.direccion || '',
        tipoCliente: client.tipoCliente || 'Empresa Privada',
        categoria: client.categoria || 'Frecuente',
        notas: client.notas || '',
      });
    } else {
      setEditingClient(null);
      setClientFormData({
        nombreEmpresa: '',
        ruc: '',
        dv: '',
        contactoNombre: '',
        responsableProyecto: '',
        cargo: '',
        telefono: '',
        celular: '',
        email: '',
        direccion: '',
        tipoCliente: 'Empresa Privada',
        categoria: 'Frecuente',
        notas: '',
      });
    }
    setShowClientModal(true);
  };

  const handleSaveClient = () => {
    if (!clientFormData.nombreEmpresa.trim()) {
      alert('Por favor ingrese el Nombre de la Empresa o Cliente.');
      return;
    }
    if (editingClient) {
      updateClient(editingClient.id, clientFormData);
    } else {
      addClient(clientFormData);
    }
    setShowClientModal(false);
  };

  // --- MANEJADORES CATÁLOGO DE ENSAYOS ---
  const handleOpenServiceModal = (service = null) => {
    if (service) {
      setEditingService(service);
      const normOpts = getServiceNormOptions(service);
      const tiers = Array.isArray(service.preciosEscala) ? service.preciosEscala : [];
      const tier2 = tiers.find((t) => t.min === 2);
      const tier5 = tiers.find((t) => t.min >= 5);
      setServiceFormData({
        codigoEnsayo: service.codigoEnsayo || '',
        nombre: service.nombre || '',
        area: service.area || 'Suelos',
        norma: normOpts[0] || service.norma || '',
        normaEquivalente: normOpts[1] || '',
        precioUnitario: service.precioUnitario ?? 50.0,
        precio2a4: tier2 ? tier2.precio : '',
        precio5oMas: tier5 ? tier5.precio : '',
        tiempoEntregaDias: service.tiempoEntregaDias || 3,
        muestraRequerida: service.muestraRequerida || '',
        descripcion: service.descripcion || '',
      });
    } else {
      setEditingService(null);
      setServiceFormData({
        codigoEnsayo: String(servicesCatalog.length + 1).padStart(4, '0'),
        nombre: '',
        area: 'Suelos',
        norma: '',
        normaEquivalente: '',
        precioUnitario: 50.0,
        precio2a4: '',
        precio5oMas: '',
        tiempoEntregaDias: 3,
        muestraRequerida: '',
        descripcion: '',
      });
    }
    setShowServiceModal(true);
  };

  const handleSaveService = () => {
    if (!serviceFormData.nombre.trim()) {
      alert('Por favor ingrese el Nombre del Ensayo / Servicio.');
      return;
    }
    const basePrice = parseFloat(serviceFormData.precioUnitario) || 0;
    const p2a4 = serviceFormData.precio2a4 !== '' && serviceFormData.precio2a4 !== null && serviceFormData.precio2a4 !== undefined
      ? parseFloat(serviceFormData.precio2a4)
      : NaN;
    const p5Mas = serviceFormData.precio5oMas !== '' && serviceFormData.precio5oMas !== null && serviceFormData.precio5oMas !== undefined
      ? parseFloat(serviceFormData.precio5oMas)
      : NaN;

    const normas = [
      (serviceFormData.norma || '').trim(),
      (serviceFormData.normaEquivalente || '').trim(),
    ].filter(Boolean);
    const finalNormas = normas.length > 0 ? normas : ['No normada'];

    const preciosEscala = [];
    if (!Number.isNaN(p2a4) && !Number.isNaN(p5Mas)) {
      preciosEscala.push(
        { min: 1, max: 1, precio: basePrice, etiqueta: '1 ensayo' },
        { min: 2, max: 4, precio: p2a4, etiqueta: '2 a 4 ensayos' },
        { min: 5, max: null, precio: p5Mas, etiqueta: '5 o más ensayos' }
      );
    } else if (!Number.isNaN(p2a4)) {
      preciosEscala.push(
        { min: 1, max: 1, precio: basePrice, etiqueta: '1 ensayo' },
        { min: 2, max: null, precio: p2a4, etiqueta: '2 o más ensayos' }
      );
    } else if (!Number.isNaN(p5Mas)) {
      preciosEscala.push(
        { min: 1, max: 4, precio: basePrice, etiqueta: '1 a 4 ensayos' },
        { min: 5, max: null, precio: p5Mas, etiqueta: '5 o más ensayos' }
      );
    } else {
      preciosEscala.push({ min: 1, max: null, precio: basePrice, etiqueta: 'Tarifa única' });
    }

    const payload = {
      codigoEnsayo: serviceFormData.codigoEnsayo,
      nombre: serviceFormData.nombre,
      area: serviceFormData.area,
      norma: finalNormas.join(' / '),
      normas: finalNormas,
      precioUnitario: basePrice,
      preciosEscala,
      tiempoEntregaDias: parseInt(serviceFormData.tiempoEntregaDias, 10) || 1,
      muestraRequerida: serviceFormData.muestraRequerida || '',
      descripcion: serviceFormData.descripcion || '',
    };

    if (editingService) {
      updateService(editingService.id, payload);
    } else {
      addService(payload);
    }
    setShowServiceModal(false);
  };

  // --- MANEJADORES COTIZACIONES ---
  const handleSelectServiceToAdd = (serviceId) => {
    setSelectedServiceToAdd(serviceId);
    const srv = servicesCatalog.find((s) => s.id === serviceId);
    if (srv) {
      const normOpts = getServiceNormOptions(srv);
      setSelectedNormToAdd(normOpts[0] || srv.norma || 'No normada');
    } else {
      setSelectedNormToAdd('');
    }
  };

  const handleAddItemToQuote = () => {
    if (!selectedServiceToAdd) return;
    const srv = servicesCatalog.find((s) => s.id === selectedServiceToAdd);
    if (!srv) return;

    const qty = Math.max(1, parseInt(itemQuantityInput, 10) || 1);
    const normOpts = getServiceNormOptions(srv);
    const chosenNorm = selectedNormToAdd || normOpts[0] || srv.norma || 'No normada';

    const existingIdx = newQuoteData.items.findIndex(
      (it) => it.serviceId === srv.id && (it.norma || '') === chosenNorm
    );
    if (existingIdx !== -1) {
      const updatedItems = [...newQuoteData.items];
      const newQty = updatedItems[existingIdx].cantidad + qty;
      const { unitPrice, tierLabel } = resolveServicePricing(srv, newQty);
      updatedItems[existingIdx] = {
        ...updatedItems[existingIdx],
        cantidad: newQty,
        precioUnitario: unitPrice,
        etiquetaTarifa: tierLabel,
        subtotal: newQty * unitPrice,
      };
      setNewQuoteData({ ...newQuoteData, items: updatedItems });
    } else {
      const { unitPrice, tierLabel } = resolveServicePricing(srv, qty);
      const newItem = {
        serviceId: srv.id,
        codigoEnsayo: formatServiceCode(srv.codigoEnsayo),
        nombre: srv.nombre,
        descripcion: srv.nombre,
        norma: chosenNorm,
        normasDisponibles: normOpts,
        preciosEscala: srv.preciosEscala || null,
        etiquetaTarifa: tierLabel,
        muestra: srv.muestraRequerida || srv.area || 'Suelo',
        cantidad: qty,
        precioUnitario: unitPrice,
        subtotal: qty * unitPrice,
      };
      setNewQuoteData({ ...newQuoteData, items: [...newQuoteData.items, newItem] });
    }

    setSelectedServiceToAdd('');
    setSelectedNormToAdd('');
    setItemQuantityInput(1);
  };

  const handleUpdateQuoteItemQuantity = (idx, rawQty) => {
    const newQty = Math.max(1, parseInt(rawQty, 10) || 1);
    const updatedItems = newQuoteData.items.map((it, i) => {
      if (i !== idx) return it;
      const catalogSrv = servicesCatalog.find((s) => s.id === it.serviceId);
      const pricingSource = catalogSrv || (it.preciosEscala ? it : null);
      if (pricingSource) {
        const { unitPrice, tierLabel } = resolveServicePricing(pricingSource, newQty);
        return {
          ...it,
          cantidad: newQty,
          precioUnitario: unitPrice,
          etiquetaTarifa: tierLabel,
          subtotal: newQty * unitPrice,
        };
      }
      const unitPrice = parseFloat(it.precioUnitario) || 0;
      return {
        ...it,
        cantidad: newQty,
        subtotal: newQty * unitPrice,
      };
    });
    setNewQuoteData({ ...newQuoteData, items: updatedItems });
  };

  const handleUpdateQuoteItemNorm = (idx, newNorm) => {
    const updatedItems = newQuoteData.items.map((it, i) =>
      i === idx ? { ...it, norma: newNorm } : it
    );
    setNewQuoteData({ ...newQuoteData, items: updatedItems });
  };

  const handleRemoveQuoteItem = (idx) => {
    const updated = newQuoteData.items.filter((_, i) => i !== idx);
    setNewQuoteData({ ...newQuoteData, items: updated });
  };

  const calculateQuoteTotals = (items, _itbmsAplica = false, movilizacionMonto = 0, viaticosMonto = 0) => {
    const subtotal = items.reduce((acc, it) => acc + (parseFloat(it.subtotal) || 0), 0);
    const mov = parseFloat(movilizacionMonto) || 0;
    const viat = parseFloat(viaticosMonto) || 0;
    const itbmsMonto = 0;
    const total = subtotal + mov + viat;
    return { subtotal, movilizacionMonto: mov, viaticosMonto: viat, itbmsMonto, total };
  };

  const handleAddCustomItemToQuote = () => {
    if (!customItemData.descripcion.trim()) {
      alert('Por favor ingrese la Descripción del Ensayo o Inspección.');
      return;
    }
    const qty = parseInt(customItemData.cantidad, 10) || 1;
    const unitPrice = parseFloat(customItemData.precioUnitario) || 0;
    const subtotal = qty * unitPrice;

    const newItem = {
      serviceId: `CUSTOM-${Date.now()}`,
      codigoEnsayo: 'CUSTOM',
      norma: customItemData.norma || 'No normada',
      muestra: customItemData.muestra || 'Suelo',
      nombre: customItemData.descripcion,
      descripcion: customItemData.descripcion,
      cantidad: qty,
      precioUnitario: unitPrice,
      subtotal,
    };
    setNewQuoteData({ ...newQuoteData, items: [...newQuoteData.items, newItem] });
  };

  const handleSaveNewQuotation = () => {
    if (!newQuoteData.clientId) {
      alert('Por favor seleccione un Cliente para la Cotización.');
      return;
    }
    if (newQuoteData.items.length === 0) {
      alert('Debe agregar al menos un Ensayo o Servicio a la Cotización.');
      return;
    }

    const clientObj = clients.find((c) => c.id === newQuoteData.clientId);
    const { subtotal, movilizacionMonto, viaticosMonto, itbmsMonto, total } = calculateQuoteTotals(
      newQuoteData.items,
      newQuoteData.itbmsAplica,
      newQuoteData.movilizacionMonto,
      newQuoteData.viaticosMonto
    );

    const payload = {
      clientId: newQuoteData.clientId,
      clientNombre: clientObj ? clientObj.nombreEmpresa : (newQuoteData.clientNombre || 'Cliente Sin Nombre'),
      clientRuc: clientObj ? (clientObj.ruc || '#N/D') : (newQuoteData.clientRuc || '#N/D'),
      clientDv: clientObj ? (clientObj.dv || '#N/D') : (newQuoteData.clientDv || '#N/D'),
      clientContacto: clientObj ? clientObj.contactoNombre : (newQuoteData.clientContacto || ''),
      clientResponsable: clientObj ? (clientObj.responsableProyecto || clientObj.contactoNombre) : (newQuoteData.clientResponsable || 'Responsable del proyecto'),
      clientEmail: clientObj ? (clientObj.email || '#N/D') : (newQuoteData.clientEmail || '#N/D'),
      clientTelefono: clientObj ? (clientObj.telefono || clientObj.celular || '#N/D') : (newQuoteData.clientTelefono || '#N/D'),
      clientDireccion: clientObj ? (clientObj.direccion || '#N/D') : (newQuoteData.clientDireccion || '#N/D'),
      proyecto: newQuoteData.proyecto || 'Construcción de Residencia Unifamiliar',
      ubicacion: newQuoteData.ubicacion || (clientObj ? clientObj.direccion : 'Casa 27, Palmira Arriba, Boquete Chiriquí'),
      movilizacionLugar: newQuoteData.movilizacionLugar || 'Boquete',
      movilizacionMonto,
      viaticosMonto,
      cotizadoPor: newQuoteData.cotizadoPor || 'Licdo. Ricardo Montero',
      validezDias: parseInt(newQuoteData.validezDias, 10) || 30,
      tiempoEntregaInforme: newQuoteData.tiempoEntregaInforme || '5 a 7 días hábiles',
      items: newQuoteData.items,
      subtotal,
      itbmsAplica: false,
      itbmsMonto: 0,
      total,
      observaciones: newQuoteData.observaciones,
    };

    if (editingQuotation) {
      updateQuotation(editingQuotation.id, payload);
      alert(`¡Cotización ${editingQuotation.numeroCotizacion} actualizada exitosamente!`);
    } else {
      const created = addQuotation(payload);
      alert(`¡Cotización ${created ? created.numeroCotizacion : ''} emitida exitosamente!`);
    }

    setShowQuoteModal(false);
    setEditingQuotation(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* BARRA SUPERIOR Y NAVEGACIÓN DE PESTAÑAS (NO PRINT) */}
      <div
        className="no-print glass-card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => setActiveSystemModule('hub')}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
              title="Volver al Portal Principal"
            >
              <ArrowLeft size={16} /> Hub
            </button>
            <div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.05em' }}>
                SISTEMA GESTIÓN LSMCH UTP
              </div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
                <Building2 color="var(--primary)" size={24} /> MÓDULO ADMINISTRATIVO
              </h2>
            </div>
          </div>
        </div>

        {/* CONTROLES DE SUB-MÓDULOS ADMINISTRATIVOS */}
        <div style={{ display: 'flex', gap: '0.4rem', background: 'var(--bg-surface)', padding: '0.35rem', borderRadius: '10px', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('clients')}
            className={`btn ${activeTab === 'clients' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', border: 'none', background: activeTab === 'clients' ? 'linear-gradient(135deg, #a855f7, #7e22ce)' : undefined, color: activeTab === 'clients' ? '#fff' : undefined }}
          >
            <Users size={15} /> Directorio de Clientes ({formatLabNumber(clients.length, 0)})
          </button>
          <button
            onClick={() => setActiveTab('catalog')}
            className={`btn ${activeTab === 'catalog' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', border: 'none', background: activeTab === 'catalog' ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : undefined, color: activeTab === 'catalog' ? '#fff' : undefined }}
          >
            <FileSpreadsheet size={15} /> Catálogo de Ensayos ({formatLabNumber(servicesCatalog.length, 0)})
          </button>
          <button
            onClick={() => setActiveTab('pedidos')}
            className={`btn ${activeTab === 'pedidos' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', border: 'none', background: activeTab === 'pedidos' ? 'linear-gradient(135deg, #ec4899, #db2777)' : undefined, color: activeTab === 'pedidos' ? '#fff' : undefined }}
          >
            <ShoppingBag size={15} /> Pedidos de Clientes ({formatLabNumber(clientOrders.length, 0)})
          </button>
          <button
            onClick={() => setActiveTab('quotations')}
            className={`btn ${activeTab === 'quotations' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', border: 'none', background: activeTab === 'quotations' ? 'linear-gradient(135deg, #10b981, #059669)' : undefined, color: activeTab === 'quotations' ? '#fff' : undefined }}
          >
            <Receipt size={15} /> Cotizaciones ({formatLabNumber(quotations.length, 0)})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', border: 'none', background: activeTab === 'orders' ? 'linear-gradient(135deg, #0284c7, #0369a1)' : undefined, color: activeTab === 'orders' ? '#fff' : undefined }}
          >
            <Clipboard size={15} /> Órdenes de Servicio ({formatLabNumber(serviceOrders.length, 0)})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`btn ${activeTab === 'reports' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', border: 'none', background: activeTab === 'reports' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : undefined, color: activeTab === 'reports' ? '#fff' : undefined }}
          >
            <FileText size={15} /> Registro de Informes ({formatLabNumber(flatReportsRegistry.length, 0)})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`btn ${activeTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', border: 'none', background: activeTab === 'analytics' ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : undefined, color: activeTab === 'analytics' ? '#fff' : undefined }}
          >
            <BarChart3 size={15} /> Informes & Finanzas (KPIs)
          </button>
        </div>
      </div>

      {/* ================= PESTAÑA 1: BASE DE DATOS DE CLIENTES ================= */}
      {activeTab === 'clients' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Buscar cliente por empresa, RUC o contacto..."
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
                  />
                </div>
                <select
                  className="form-select"
                  value={clientTypeFilter}
                  onChange={(e) => {
                    setClientTypeFilter(e.target.value);
                    setClientCurrentPage(1);
                  }}
                  style={{ width: '180px', fontSize: '0.85rem' }}
                >
                  <option value="ALL">Todos los Tipos</option>
                  <option value="Empresa Privada">Empresa Privada</option>
                  <option value="Gubernamental">Gubernamental</option>
                  <option value="Particular">Particular</option>
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Mostrar:</span>
                  <select
                    className="form-select"
                    value={clientRowsPerPage}
                    onChange={(e) => {
                      setClientRowsPerPage(e.target.value);
                      setClientCurrentPage(1);
                    }}
                    style={{ width: '110px', fontSize: '0.85rem' }}
                  >
                    <option value="10">10 filas</option>
                    <option value="25">25 filas</option>
                    <option value="50">50 filas</option>
                    <option value="100">100 filas</option>
                    <option value="ALL">Todas</option>
                  </select>
                </div>
              </div>

              {currentRole.canEdit && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setShowImportClientsModal(true)} className="btn btn-secondary" style={{ color: 'var(--accent)' }}>
                    <Upload size={16} /> Importar Lote (CSV / Excel)
                  </button>
                  <button onClick={() => handleOpenClientModal()} className="btn btn-primary">
                    <Plus size={16} /> Registrar Nuevo Cliente
                  </button>
                </div>
              )}
            </div>

            {/* BARRA DE ACCIONES EN LOTE CUANDO HAY CLIENTES SELECCIONADOS */}
            {selectedClientIds.length > 0 && (
              <div
                className="glass-card"
                style={{
                  padding: '0.75rem 1.25rem',
                  marginBottom: '1rem',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  display: 'flex',
                  justify: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  borderRadius: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={18} color="#ef4444" />
                  <span>{formatLabNumber(selectedClientIds.length, 0)} cliente(s) seleccionado(s)</span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setSelectedClientIds([])}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                  >
                    Deseleccionar Todos
                  </button>
                  {currentRole.canEdit && (
                    <button
                      onClick={handleDeleteSelectedClients}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', background: '#ef4444', color: '#ffffff', border: 'none' }}
                    >
                      <Trash2 size={14} /> Eliminar Seleccionados ({formatLabNumber(selectedClientIds.length, 0)})
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TABLA DE CLIENTES */}
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={isAllClientsSelected}
                        onChange={handleToggleSelectAllClients}
                        style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                        title="Seleccionar / Deseleccionar Todos los Clientes"
                      />
                    </th>
                    <th>Código</th>
                    <th>Empresa / Razón Social</th>
                    <th>RUC</th>
                    <th>DV</th>
                    <th>Contacto Principal</th>
                    <th>Dirección</th>
                    <th>Teléfono</th>
                    <th>Email</th>
                    <th>Tipo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.length === 0 ? (
                    <tr>
                      <td colSpan="11" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No se encontraron clientes registrados que coincidan con la búsqueda.
                      </td>
                    </tr>
                  ) : (
                    paginatedClients.map((client) => (
                      <tr
                        key={client.id}
                        style={{
                          background: selectedClientIds.includes(client.id) ? 'rgba(56, 189, 248, 0.08)' : 'transparent',
                        }}
                      >
                        <td style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedClientIds.includes(client.id)}
                            onChange={() => handleToggleSelectOneClient(client.id)}
                            style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                          />
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace' }}>{client.id}</td>
                        <td>
                          <div
                            onClick={() => setSelectedClientForView(client)}
                            style={{ fontWeight: 700, color: 'var(--text-primary)', cursor: 'pointer' }}
                            title="Haz clic para ver Ficha Completa del Cliente"
                          >
                            {client.nombreEmpresa}
                          </div>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>
                          {client.ruc || 'N/A'}
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', textAlign: 'center', fontWeight: 700 }}>
                          {client.dv || 'N/A'}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{client.contactoNombre || 'N/A'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {client.cargo || (client.responsableProyecto ? `Resp: ${client.responsableProyecto}` : '')}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>
                          {client.direccion || 'N/A'}
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>
                          {client.telefono || client.celular || 'N/A'}
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--accent)' }}>
                          {client.email || 'N/A'}
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: client.tipoCliente === 'Gubernamental' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                              color: client.tipoCliente === 'Gubernamental' ? '#38bdf8' : '#10b981',
                              fontSize: '0.72rem',
                            }}
                          >
                            {client.tipoCliente}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            {currentRole.canEdit && (
                              <>
                                <button
                                  onClick={() => handleOpenClientModal(client)}
                                  className="btn btn-secondary"
                                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: 'var(--accent)' }}
                                  title="Editar Cliente"
                                >
                                  <Edit3 size={13} /> Editar
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`¿Eliminar cliente "${client.nombreEmpresa}"?`)) {
                                      deleteClient(client.id);
                                    }
                                  }}
                                  className="btn btn-secondary"
                                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: '#ef4444' }}
                                  title="Eliminar Cliente"
                                >
                                  <Trash2 size={13} /> Borrar
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* CONTROLES DE PAGINACIÓN CLIENTES */}
            <div
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                flexWrap: 'wrap',
                gap: '0.75rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                Mostrando {formatLabNumber(filteredClients.length === 0 ? 0 : (safeClientPage - 1) * clientPageSize + 1, 0)} a{' '}
                {formatLabNumber(Math.min(safeClientPage * clientPageSize, filteredClients.length), 0)} de {formatLabNumber(filteredClients.length, 0)} clientes
              </div>

              {totalClientPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary"
                    disabled={safeClientPage <= 1}
                    onClick={() => setClientCurrentPage((p) => Math.max(1, p - 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeClientPage <= 1 ? 0.5 : 1 }}
                  >
                    Anterior
                  </button>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    Página {formatLabNumber(safeClientPage, 0)} de {formatLabNumber(totalClientPages, 0)}
                  </span>
                  <button
                    className="btn btn-secondary"
                    disabled={safeClientPage >= totalClientPages}
                    onClick={() => setClientCurrentPage((p) => Math.min(totalClientPages, p + 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeClientPage >= totalClientPages ? 0.5 : 1 }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PESTAÑA 2: CATÁLOGO DE ENSAYOS Y PRECIOS ================= */}
      {activeTab === 'catalog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Buscar ensayo por código, nombre o norma..."
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
                  />
                </div>
                <select
                  className="form-select"
                  value={areaFilter}
                  onChange={(e) => {
                    setAreaFilter(e.target.value);
                    setCatalogCurrentPage(1);
                  }}
                  style={{ width: '190px', fontSize: '0.85rem' }}
                >
                  <option value="ALL">Todas las Áreas</option>
                  {availableCatalogAreas.map((areaOpt) => (
                    <option key={areaOpt} value={areaOpt}>{areaOpt}</option>
                  ))}
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Mostrar:</span>
                  <select
                    className="form-select"
                    value={catalogRowsPerPage}
                    onChange={(e) => {
                      setCatalogRowsPerPage(e.target.value);
                      setCatalogCurrentPage(1);
                    }}
                    style={{ width: '110px', fontSize: '0.85rem' }}
                  >
                    <option value="10">10 filas</option>
                    <option value="25">25 filas</option>
                    <option value="50">50 filas</option>
                    <option value="100">100 filas</option>
                    <option value="ALL">Todas</option>
                  </select>
                </div>
              </div>

              {currentRole.canEdit && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setShowImportServicesModal(true)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem' }}
                    title="Cargar archivo CSV o pegar tarifario de precios"
                  >
                    <Upload size={16} /> Importar CSV Ensayos
                  </button>
                  <button onClick={() => handleOpenServiceModal()} className="btn btn-primary">
                    <Plus size={16} /> Añadir Ensayo al Catálogo
                  </button>
                </div>
              )}
            </div>

            {/* BARRA DE ACCIONES EN LOTE PARA ENSAYOS SELECCIONADOS */}
            {selectedServiceIds.length > 0 && (
              <div
                style={{
                  background: 'rgba(56, 189, 248, 0.12)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  padding: '0.65rem 1rem',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)' }}>
                  ✓ {formatLabNumber(selectedServiceIds.length, 0)} ensayo(s) seleccionado(s) del catálogo
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {currentRole.canEdit && (
                    <button
                      onClick={handleDeleteSelectedServices}
                      className="btn btn-secondary"
                      style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem', color: '#ef4444' }}
                    >
                      <Trash2 size={14} /> Eliminar Seleccionados
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedServiceIds([])}
                    className="btn btn-secondary"
                    style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
                  >
                    Deseleccionar
                  </button>
                </div>
              </div>
            )}

            {/* TABLA DE CATÁLOGO */}
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={isAllServicesSelected}
                        onChange={handleToggleSelectAllServices}
                        style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                        title="Seleccionar / Deseleccionar Todos los Ensayos"
                      />
                    </th>
                    <th>Código Ensayo</th>
                    <th>Nombre del Ensayo / Servicio</th>
                    <th>Área</th>
                    <th>Norma(s) Aplicable(s)</th>
                    <th>Tarifas por Cantidad (B/.)</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredServices.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No se encontraron ensayos en el catálogo.
                      </td>
                    </tr>
                  ) : (
                    paginatedServices.map((service, idx) => {
                      const absoluteIndex = (safeCatalogPage - 1) * catalogPageSize + idx + 1;
                      return (
                        <tr
                          key={service.id}
                          style={{
                            background: selectedServiceIds.includes(service.id) ? 'rgba(56, 189, 248, 0.08)' : 'transparent',
                          }}
                        >
                          <td style={{ textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={selectedServiceIds.includes(service.id)}
                              onChange={() => handleToggleSelectOneService(service.id)}
                              style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                            />
                          </td>
                          <td style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace' }}>
                            {formatServiceCode(service.codigoEnsayo, absoluteIndex)}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{service.nombre}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{service.descripcion}</div>
                          </td>
                          <td>
                            <span className="badge badge-vigente" style={{ fontSize: '0.72rem' }}>{service.area}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                              {getServiceNormOptions(service).map((n, nIdx) => {
                                const isAashto = /^AASHTO/i.test(n);
                                return (
                                  <span
                                    key={nIdx}
                                    style={{
                                      fontSize: '0.73rem',
                                      fontWeight: 600,
                                      padding: '0.18rem 0.45rem',
                                      borderRadius: '6px',
                                      background: isAashto ? 'rgba(139, 92, 246, 0.12)' : 'rgba(2, 132, 199, 0.12)',
                                      color: isAashto ? '#6d28d9' : '#0369a1',
                                      border: `1px solid ${isAashto ? 'rgba(139, 92, 246, 0.25)' : 'rgba(2, 132, 199, 0.25)'}`,
                                    }}
                                  >
                                    {n}
                                  </span>
                                );
                              })}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.98rem', fontFamily: 'monospace' }}>
                              B/.{formatFixedNumber(parseFloat(service.precioUnitario) || 0, 2)}
                            </div>
                            {Array.isArray(service.preciosEscala) && service.preciosEscala.length > 1 && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.25rem' }}>
                                {service.preciosEscala.slice(1).map((t, tIdx) => (
                                  <span
                                    key={tIdx}
                                    style={{
                                      fontSize: '0.68rem',
                                      fontFamily: 'monospace',
                                      fontWeight: 600,
                                      padding: '0.1rem 0.38rem',
                                      borderRadius: '4px',
                                      background: 'rgba(16, 185, 129, 0.12)',
                                      color: '#047857',
                                      border: '1px solid rgba(16, 185, 129, 0.25)',
                                    }}
                                  >
                                    {t.max ? `${t.min}–${t.max}` : `${t.min}+`}: B/.{formatFixedNumber(parseFloat(t.precio), 2)}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              {currentRole.canEdit && (
                                <>
                                  <button
                                    onClick={() => handleOpenServiceModal(service)}
                                    className="btn btn-secondary"
                                    style={{ padding: '0.25rem 0.5rem', color: 'var(--accent)' }}
                                    title="Editar Tarifario"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`¿Eliminar el ensayo "${service.nombre}" del catálogo?`)) {
                                        deleteService(service.id);
                                      }
                                    }}
                                    className="btn btn-secondary"
                                    style={{ padding: '0.25rem 0.5rem', color: '#ef4444' }}
                                    title="Eliminar Ensayo"
                                  >
                                    <Trash2 size={14} />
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

            {/* CONTROLES DE PAGINACIÓN CATÁLOGO */}
            <div
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                flexWrap: 'wrap',
                gap: '0.75rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                Mostrando {formatLabNumber(filteredServices.length === 0 ? 0 : (safeCatalogPage - 1) * catalogPageSize + 1, 0)} a{' '}
                {formatLabNumber(Math.min(safeCatalogPage * catalogPageSize, filteredServices.length), 0)} de {formatLabNumber(filteredServices.length, 0)} ensayos
              </div>

              {totalCatalogPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary"
                    disabled={safeCatalogPage <= 1}
                    onClick={() => setCatalogCurrentPage((p) => Math.max(1, p - 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeCatalogPage <= 1 ? 0.5 : 1 }}
                  >
                    Anterior
                  </button>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    Página {formatLabNumber(safeCatalogPage, 0)} de {formatLabNumber(totalCatalogPages, 0)}
                  </span>
                  <button
                    className="btn btn-secondary"
                    disabled={safeCatalogPage >= totalCatalogPages}
                    onClick={() => setCatalogCurrentPage((p) => Math.min(totalCatalogPages, p + 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeCatalogPage >= totalCatalogPages ? 0.5 : 1 }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PESTAÑA 2.5: PEDIDOS DE CLIENTES (RA-LSMCH-037) ================= */}
      {activeTab === 'pedidos' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Buscar pedido por N°, cliente, RUC o proyecto..."
                    value={pedidoSearch}
                    onChange={(e) => {
                      setPedidoSearch(e.target.value);
                      setPedidoCurrentPage(1);
                    }}
                    style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Mostrar:</span>
                  <select
                    className="form-select"
                    value={pedidoRowsPerPage}
                    onChange={(e) => {
                      setPedidoRowsPerPage(e.target.value);
                      setPedidoCurrentPage(1);
                    }}
                    style={{ width: '110px', fontSize: '0.85rem' }}
                  >
                    <option value="10">10 filas</option>
                    <option value="25">25 filas</option>
                    <option value="50">50 filas</option>
                    <option value="100">100 filas</option>
                    <option value="ALL">Todas</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {currentRole.canEdit && (
                  <button onClick={() => handleOpenPedidoModal(null)} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #ec4899, #db2777)', border: 'none' }}>
                    <Plus size={16} /> Registrar Nuevo Pedido (RA-037)
                  </button>
                )}
              </div>
            </div>

            {/* BARRA DE ACCIONES EN LOTE PARA PEDIDOS SELECCIONADOS */}
            {selectedPedidoIds.length > 0 && (
              <div
                style={{
                  background: 'rgba(236, 72, 153, 0.12)',
                  border: '1px solid rgba(236, 72, 153, 0.3)',
                  padding: '0.65rem 1rem',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#db2777' }}>
                  ✓ {formatLabNumber(selectedPedidoIds.length, 0)} pedido(s) seleccionado(s)
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {currentRole.canEdit && (
                    <button
                      onClick={handleDeleteSelectedPedidos}
                      className="btn btn-secondary"
                      style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem', color: '#ef4444' }}
                    >
                      <Trash2 size={14} /> Eliminar Seleccionados
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedPedidoIds([])}
                    className="btn btn-secondary"
                    style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
                  >
                    Deseleccionar
                  </button>
                </div>
              </div>
            )}

            {/* TABLA DE PEDIDOS DE CLIENTES */}
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={isAllPedidosSelected}
                        onChange={handleToggleSelectAllPedidos}
                        style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                        title="Seleccionar / Deseleccionar Todos los Pedidos"
                      />
                    </th>
                    <th>N° Pedido</th>
                    <th>Fecha</th>
                    <th>Cliente / RUC</th>
                    <th>Proyecto / Ubicación</th>
                    <th>Contacto / Teléfono</th>
                    <th>Atendido por</th>
                    <th>Estado / Cotización</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPedidos.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No hay pedidos de clientes registrados. Haga clic en "Registrar Nuevo Pedido".
                      </td>
                    </tr>
                  ) : (
                    paginatedPedidos.map((p) => (
                      <tr
                        key={p.id}
                        style={{
                          background: selectedPedidoIds.includes(p.id) ? 'rgba(236, 72, 153, 0.08)' : 'transparent',
                        }}
                      >
                        <td style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedPedidoIds.includes(p.id)}
                            onChange={() => handleToggleSelectOnePedido(p.id)}
                            style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                          />
                        </td>
                        <td style={{ fontWeight: 700, color: '#db2777', fontFamily: 'monospace' }}>
                          {p.numeroPedido}
                        </td>
                        <td style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{p.fechaPedido}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.clientNombre}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {p.clientRuc ? `RUC: ${p.clientRuc}${p.clientDv ? ` DV: ${p.clientDv}` : ''}` : ''}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{p.proyecto || 'N/A'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.ubicacionProyecto || ''}</div>
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>
                          <div>{p.clientContacto || 'N/A'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {p.clientCelular || p.clientTelefono || p.clientEmail || ''}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {p.atendidoPor || 'Carmen Jurado'}
                        </td>
                        <td>
                          {p.numeroCotizacion ? (
                            <span className="badge badge-vigente" style={{ fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                              Cotización: {p.numeroCotizacion}
                            </span>
                          ) : (
                            <span className="badge badge-vigente" style={{ fontSize: '0.72rem', background: 'rgba(245, 158, 11, 0.15)', color: '#d97706' }}>
                              {p.pasaACotizacion === 'Sí' ? 'Pendiente Cotizar' : 'Sin Cotización'}
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              onClick={() => setSelectedPedidoForPrint(p)}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', color: '#db2777' }}
                              title="Ver / Imprimir Formulario Oficial (RA-LSMCH-037)"
                            >
                              <Printer size={14} /> Imprimir Formulario
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`¿Generar Cotización a partir del Pedido ${p.numeroPedido}?`)) {
                                  const newQuote = convertClientOrderToQuotation(p.id);
                                  if (newQuote) {
                                    setActiveTab('quotations');
                                    handleOpenQuoteModal(newQuote);
                                  } else {
                                    setActiveTab('quotations');
                                  }
                                }
                              }}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', color: '#10b981' }}
                              title="Generar Cotización a partir de este Pedido"
                            >
                              <Receipt size={14} /> Convertir a Cotización
                            </button>
                            {currentRole.canEdit && (
                              <>
                                <button
                                  onClick={() => handleOpenPedidoModal(p)}
                                  className="btn btn-secondary"
                                  style={{ padding: '0.25rem 0.5rem', color: 'var(--accent)' }}
                                  title="Editar Pedido"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteSinglePedido(p)}
                                  className="btn btn-secondary"
                                  style={{ padding: '0.25rem 0.5rem', color: '#ef4444' }}
                                  title="Eliminar Pedido"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* CONTROLES DE PAGINACIÓN PEDIDOS */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                flexWrap: 'wrap',
                gap: '0.75rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                Mostrando {formatLabNumber(filteredPedidos.length === 0 ? 0 : (safePedidoPage - 1) * pedidoPageSize + 1, 0)} a{' '}
                {formatLabNumber(Math.min(safePedidoPage * pedidoPageSize, filteredPedidos.length), 0)} de {formatLabNumber(filteredPedidos.length, 0)} pedidos
              </div>

              {totalPedidoPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary"
                    disabled={safePedidoPage <= 1}
                    onClick={() => setPedidoCurrentPage((p) => Math.max(1, p - 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safePedidoPage <= 1 ? 0.5 : 1 }}
                  >
                    Anterior
                  </button>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    Página {formatLabNumber(safePedidoPage, 0)} de {formatLabNumber(totalPedidoPages, 0)}
                  </span>
                  <button
                    className="btn btn-secondary"
                    disabled={safePedidoPage >= totalPedidoPages}
                    onClick={() => setPedidoCurrentPage((p) => Math.min(totalPedidoPages, p + 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safePedidoPage >= totalPedidoPages ? 0.5 : 1 }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PESTAÑA 3: COTIZACIONES OFICIALES UTP ================= */}
      {activeTab === 'quotations' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Buscar cotización por N°, cliente o proyecto..."
                    value={quoteSearch}
                    onChange={(e) => {
                      setQuoteSearch(e.target.value);
                      setQuoteCurrentPage(1);
                    }}
                    style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Mostrar:</span>
                  <select
                    className="form-select"
                    value={quoteRowsPerPage}
                    onChange={(e) => {
                      setQuoteRowsPerPage(e.target.value);
                      setQuoteCurrentPage(1);
                    }}
                    style={{ width: '110px', fontSize: '0.85rem' }}
                  >
                    <option value="10">10 filas</option>
                    <option value="25">25 filas</option>
                    <option value="50">50 filas</option>
                    <option value="100">100 filas</option>
                    <option value="ALL">Todas</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => setShowQuoteControlPrintModal(true)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem' }}
                  title="Imprimir Registro Consecutivo de Cotizaciones (RA-LSMCH-001 Revisión 03)"
                >
                  <Printer size={16} /> Imprimir Control de Cotizaciones
                </button>
                <button
                  onClick={() => setShowMobilizationModal(true)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem' }}
                  title="Ver Tarifario Oficial de Precios de Movilización por Zona (LSMCH)"
                >
                  <FileSpreadsheet size={16} /> Tarifario Movilización
                </button>
                {currentRole.canEdit && (
                  <button onClick={() => handleOpenQuoteModal(null)} className="btn btn-primary">
                    <Plus size={16} /> Crear Nueva Cotización Oficial
                  </button>
                )}
              </div>
            </div>

            {/* TABLA DE COTIZACIONES */}
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>N° Cotización</th>
                    <th>Cliente</th>
                    <th>Responsable (Cliente)</th>
                    <th>Proyecto</th>
                    <th>Cotizado por</th>
                    <th>Fecha</th>
                    <th>Subtotal ($)</th>
                    <th>Total ($)</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotations.length === 0 ? (
                    <tr>
                      <td colSpan="10" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No hay cotizaciones registradas.
                      </td>
                    </tr>
                  ) : (
                    paginatedQuotations.map((q) => (
                      <tr key={q.id}>
                        <td style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace' }}>{q.numeroCotizacion}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{q.clientNombre}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{q.clientRuc || ''}</div>
                        </td>
                        <td style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {q.clientResponsable || q.clientContacto || q.responsableProyecto || 'N/A'}
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>{q.proyecto}</td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {q.cotizadoPor || q.creadoPor || 'N/A'}
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>{q.fecha}</td>
                        <td style={{ fontFamily: 'monospace' }}>${formatFixedNumber(parseFloat(q.subtotal) || 0, 2)}</td>
                        <td style={{ fontWeight: 800, color: '#10b981', fontFamily: 'monospace', fontSize: '1.05rem' }}>
                          ${formatFixedNumber(parseFloat(q.total) || 0, 2)}
                        </td>
                        <td>
                          <select
                            className="form-select"
                            value={q.status}
                            onChange={(e) => updateQuotation(q.id, { status: e.target.value })}
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.2rem 0.4rem',
                              fontWeight: 700,
                              color:
                                q.status === 'Aprobada'
                                  ? '#10b981'
                                  : q.status === 'Enviada'
                                  ? '#38bdf8'
                                  : q.status === 'Rechazada'
                                  ? '#ef4444'
                                  : '#f59e0b',
                            }}
                          >
                            <option value="Borrador">Borrador</option>
                            <option value="Enviada">Enviada</option>
                            <option value="Aprobada">Aprobada</option>
                            <option value="Rechazada">Rechazada</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              onClick={() => setSelectedQuoteForPrint(q)}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', color: 'var(--primary)' }}
                              title="Ver / Imprimir Cotización Formato Oficial UTP"
                            >
                              <Printer size={14} /> Imprimir
                            </button>

                            {currentRole.canEdit && (
                              <button
                                onClick={() => handleOpenQuoteModal(q)}
                                className="btn btn-secondary"
                                style={{ padding: '0.25rem 0.5rem', color: 'var(--accent)' }}
                                title="Editar Cotización"
                              >
                                <Edit3 size={14} /> Editar
                              </button>
                            )}

                            <button
                              onClick={() => {
                                if (confirm(`¿Generar Orden de Servicio a partir de la Cotización ${q.numeroCotizacion}?`)) {
                                  const newOrder = convertQuotationToServiceOrder(q.id);
                                  if (newOrder) {
                                    setActiveTab('orders');
                                    handleOpenOrderEditModal(newOrder);
                                  } else {
                                    setActiveTab('orders');
                                  }
                                }
                              }}
                              className="btn btn-primary"
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem', background: '#10b981', borderColor: '#10b981' }}
                              title="Generar Orden de Servicio a partir de esta Cotización"
                            >
                              <Check size={14} /> Convertir a OS
                            </button>

                            <button
                              onClick={() => {
                                if (confirm(`¿Generar Pedido de Cliente a partir de la Cotización ${q.numeroCotizacion}?`)) {
                                  const newPedido = convertQuotationToClientOrder(q.id);
                                  if (newPedido) {
                                    setActiveTab('client_orders');
                                    handleOpenPedidoModal(newPedido);
                                  } else {
                                    setActiveTab('client_orders');
                                  }
                                }
                              }}
                              className="btn btn-primary"
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem', background: '#0ea5e9', borderColor: '#0ea5e9' }}
                              title="Generar Pedido de Cliente a partir de esta Cotización"
                            >
                              <CheckCircle2 size={14} /> Convertir a Pedido
                            </button>

                            {currentRole.canEdit && (
                              <button
                                onClick={() => {
                                  if (confirm(`¿Eliminar la cotización ${q.numeroCotizacion}?`)) {
                                    deleteQuotation(q.id);
                                  }
                                }}
                                className="btn btn-secondary"
                                style={{ padding: '0.25rem 0.5rem', color: '#ef4444' }}
                                title="Eliminar Cotización"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* CONTROLES DE PAGINACIÓN COTIZACIONES */}
            <div
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                flexWrap: 'wrap',
                gap: '0.75rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                Mostrando {formatLabNumber(filteredQuotations.length === 0 ? 0 : (safeQuotePage - 1) * quotePageSize + 1, 0)} a{' '}
                {formatLabNumber(Math.min(safeQuotePage * quotePageSize, filteredQuotations.length), 0)} de {formatLabNumber(filteredQuotations.length, 0)} cotizaciones
              </div>

              {totalQuotePages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary"
                    disabled={safeQuotePage <= 1}
                    onClick={() => setQuoteCurrentPage((p) => Math.max(1, p - 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeQuotePage <= 1 ? 0.5 : 1 }}
                  >
                    Anterior
                  </button>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    Página {formatLabNumber(safeQuotePage, 0)} de {formatLabNumber(totalQuotePages, 0)}
                  </span>
                  <button
                    className="btn btn-secondary"
                    disabled={safeQuotePage >= totalQuotePages}
                    onClick={() => setQuoteCurrentPage((p) => Math.min(totalQuotePages, p + 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeQuotePage >= totalQuotePages ? 0.5 : 1 }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PESTAÑA 4: ÓRDENES DE SERVICIO (OS) ================= */}
      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Buscar orden por N°, cliente o cotización..."
                    value={orderSearch}
                    onChange={(e) => {
                      setOrderSearch(e.target.value);
                      setOrderCurrentPage(1);
                    }}
                    style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Mostrar:</span>
                  <select
                    className="form-select"
                    value={orderRowsPerPage}
                    onChange={(e) => {
                      setOrderRowsPerPage(e.target.value);
                      setOrderCurrentPage(1);
                    }}
                    style={{ width: '110px', fontSize: '0.85rem' }}
                  >
                    <option value="10">10 filas</option>
                    <option value="25">25 filas</option>
                    <option value="50">50 filas</option>
                    <option value="100">100 filas</option>
                    <option value="ALL">Todas</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setShowOrderControlPrintModal(true)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem' }}
                  title="Imprimir Registro Consecutivo de Órdenes de Servicio (RA-LSMCH-004 Revisión 03)"
                >
                  <Printer size={16} /> Imprimir Control de Órdenes
                </button>
                <button
                  onClick={() => setShowAddResponsibleModal(true)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem' }}
                  title="Gestionar Listado de Responsables de Solicitudes"
                >
                  <Users size={16} /> Listado de Responsables
                </button>
                <button
                  onClick={() => {
                    const newOrd = addServiceOrder({});
                    handleOpenOrderEditModal(newOrd);
                  }}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'linear-gradient(135deg, #10b981, #059669)', borderColor: '#10b981' }}
                  title="Crear una nueva Orden de Servicio directa"
                >
                  <Plus size={16} /> Crear Orden de Servicio
                </button>
              </div>
            </div>

            {/* TABLA DE ÓRDENES DE SERVICIO */}
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>N° Orden Servicio</th>
                    <th>Fecha Orden</th>
                    <th>OS Realizada por</th>
                    <th>Cotización Origen</th>
                    <th>Cliente</th>
                    <th>Responsable de la Solicitud</th>
                    <th>Comprobante de Venta de Servicio No.:</th>
                    <th>Entrega Est.</th>
                    <th>Monto ($)</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="11" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No hay Órdenes de Servicio registradas.
                      </td>
                    </tr>
                  ) : (
                    paginatedOrders.map((o) => (
                      <tr key={o.id}>
                        <td style={{ fontWeight: 700, color: '#10b981', fontFamily: 'monospace' }}>{o.numeroOrden}</td>
                        <td style={{ fontSize: '0.82rem' }}>{o.fechaOrden}</td>
                        <td>
                          <select
                            className="form-select"
                            value={o.atendidoPor || o.realizadoPor || o.creadoPor || 'Carmen Jurado'}
                            onChange={(e) => updateServiceOrder(o.id, { atendidoPor: e.target.value })}
                            style={{
                              fontSize: '0.78rem',
                              padding: '0.2rem 0.4rem',
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                              minWidth: '130px'
                            }}
                          >
                            <option value="Carmen Jurado">Carmen Jurado</option>
                            <option value="Licdo. Juan Quiel">Licdo. Juan Quiel</option>
                            <option value="Ing. Amir Atencio">Ing. Amir Atencio</option>
                            <option value="Licdo. Ricardo Montero">Licdo. Ricardo Montero</option>
                            {o.atendidoPor && !['Carmen Jurado', 'Licdo. Juan Quiel', 'Ing. Amir Atencio', 'Licdo. Ricardo Montero'].includes(o.atendidoPor) && (
                              <option value={o.atendidoPor}>{o.atendidoPor}</option>
                            )}
                          </select>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--primary)' }}>
                          {o.numeroCotizacion || 'Directa'}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{o.clientNombre}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.clientContacto}</div>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            value={o.responsableProyecto || o.responsableSolicitud || o.responsableTecnico || ''}
                            onChange={(e) => {
                              if (e.target.value === '__ADD_NEW__') {
                                const val = prompt('Ingrese el nombre del nuevo Responsable de la Solicitud:');
                                if (val && val.trim()) {
                                  handleAddRequestResponsible(val.trim());
                                  updateServiceOrder(o.id, { responsableProyecto: val.trim() });
                                }
                              } else {
                                updateServiceOrder(o.id, { responsableProyecto: e.target.value });
                              }
                            }}
                            style={{
                              fontSize: '0.78rem',
                              padding: '0.2rem 0.4rem',
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                              minWidth: '150px'
                            }}
                          >
                            <option value="">-- Seleccionar --</option>
                            {requestResponsiblesList.map((resp, idx) => (
                              <option key={idx} value={resp}>
                                {resp}
                              </option>
                            ))}
                            {o.responsableProyecto && !requestResponsiblesList.includes(o.responsableProyecto) && (
                              <option value={o.responsableProyecto}>
                                {o.responsableProyecto}
                              </option>
                            )}
                            <option value="__ADD_NEW__" style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                              + Añadir Nuevo...
                            </option>
                          </select>
                        </td>
                        <td style={{ fontSize: '0.82rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--accent)' }}>
                          {o.comprobanteVenta || 'Pendiente'}
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600 }}>{o.fechaEntregaEstimada}</td>
                        <td style={{ fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                          ${formatFixedNumber(parseFloat(o.montoTotal || o.costoTotal) || 0, 2)}
                        </td>
                        <td>
                          <select
                            className="form-select"
                            value={o.estado}
                            onChange={(e) => updateServiceOrder(o.id, { estado: e.target.value })}
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.2rem 0.4rem',
                              fontWeight: 700,
                              color:
                                o.estado === 'Completada'
                                  ? '#10b981'
                                  : o.estado === 'En Proceso'
                                  ? '#38bdf8'
                                  : o.estado === 'Facturada'
                                  ? '#a855f7'
                                  : '#f59e0b',
                            }}
                          >
                            <option value="Registrada">Registrada</option>
                            <option value="En Proceso">En Proceso</option>
                            <option value="Completada">Completada</option>
                            <option value="Facturada">Facturada</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              onClick={() => setSelectedOrderForPrint(o)}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', color: '#10b981' }}
                              title="Ver / Imprimir Orden de Trabajo para Laboratorio"
                            >
                              <Printer size={14} /> Hoja de Trabajo
                            </button>

                            <button
                              onClick={() => handleOpenOrderEditModal(o)}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', color: 'var(--accent)' }}
                              title="Editar datos de la Orden de Servicio"
                            >
                              <Edit3 size={14} /> Editar
                            </button>

                            {currentRole.canEdit && (
                              <button
                                onClick={() => {
                                  if (confirm(`¿Eliminar la Orden de Servicio ${o.numeroOrden}?`)) {
                                    deleteServiceOrder(o.id);
                                  }
                                }}
                                className="btn btn-secondary"
                                style={{ padding: '0.25rem 0.5rem', color: '#ef4444' }}
                                title="Eliminar Orden"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* CONTROLES DE PAGINACIÓN ÓRDENES */}
            <div
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                flexWrap: 'wrap',
                gap: '0.75rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                Mostrando {formatLabNumber(filteredOrders.length === 0 ? 0 : (safeOrderPage - 1) * orderPageSize + 1, 0)} a{' '}
                {formatLabNumber(Math.min(safeOrderPage * orderPageSize, filteredOrders.length), 0)} de {formatLabNumber(filteredOrders.length, 0)} órdenes
              </div>

              {totalOrderPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary"
                    disabled={safeOrderPage <= 1}
                    onClick={() => setOrderCurrentPage((p) => Math.max(1, p - 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeOrderPage <= 1 ? 0.5 : 1 }}
                  >
                    Anterior
                  </button>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    Página {formatLabNumber(safeOrderPage, 0)} de {formatLabNumber(totalOrderPages, 0)}
                  </span>
                  <button
                    className="btn btn-secondary"
                    disabled={safeOrderPage >= totalOrderPages}
                    onClick={() => setOrderCurrentPage((p) => Math.min(totalOrderPages, p + 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeOrderPage >= totalOrderPages ? 0.5 : 1 }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PESTAÑA 5: REGISTRO Y CONTROL CONSECUTIVO DE INFORMES ================= */}
      {activeTab === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Buscar por N° informe, orden, cliente o proyecto..."
                    value={reportSearch}
                    onChange={(e) => {
                      setReportSearch(e.target.value);
                      setReportCurrentPage(1);
                    }}
                    style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Mostrar:</span>
                  <select
                    className="form-select"
                    value={reportRowsPerPage}
                    onChange={(e) => {
                      setReportRowsPerPage(e.target.value);
                      setReportCurrentPage(1);
                    }}
                    style={{ width: '110px', fontSize: '0.85rem' }}
                  >
                    <option value="10">10 filas</option>
                    <option value="25">25 filas</option>
                    <option value="50">50 filas</option>
                    <option value="100">100 filas</option>
                    <option value="ALL">Todas</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {selectedReportIds.length > 0 && (
                  <button
                    onClick={handleDeleteSelectedReports}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem', color: '#ef4444', borderColor: '#ef4444', background: 'rgba(239, 68, 68, 0.08)' }}
                    title="Eliminar informes seleccionados"
                  >
                    <Trash2 size={16} /> Eliminar Seleccionados ({formatLabNumber(selectedReportIds.length, 0)})
                  </button>
                )}
                <button
                  onClick={() => setShowReportControlPrintModal(true)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem' }}
                  title="Imprimir Registro Consecutivo de Informes (RA-LSMCH-005 Revisión 03)"
                >
                  <Printer size={16} /> Imprimir Control de Informes
                </button>
              </div>
            </div>

            {/* TABLA DE REGISTRO DE INFORMES */}
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={isAllReportsSelected}
                        onChange={handleToggleSelectAllReports}
                        title="Seleccionar todos en esta página"
                      />
                    </th>
                    <th>N° Consecutivo Informe</th>
                    <th>N° Orden Servicio</th>
                    <th>Cotización Origen</th>
                    <th>Cliente</th>
                    <th>Proyecto</th>
                    <th>OS Realizada por</th>
                    <th>Responsable de Solicitud</th>
                    <th>Fecha Orden</th>
                    <th>Estado Orden</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan="11" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        No hay informes registrados que coincidan con la búsqueda.
                      </td>
                    </tr>
                  ) : (
                    paginatedReports.map((rep) => (
                      <tr key={rep.id}>
                        <td style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedReportIds.includes(rep.id)}
                            onChange={() => handleToggleSelectOneReport(rep.id)}
                          />
                        </td>
                        <td style={{ fontWeight: 800, color: 'var(--accent)', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                          {rep.numeroInforme}
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 400 }}>{rep.subindice}</div>
                        </td>
                        <td style={{ fontWeight: 700, color: '#10b981', fontFamily: 'monospace' }}>
                          {rep.numeroOrden}
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--primary)' }}>
                          {rep.numeroCotizacion}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{rep.clientNombre}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rep.clientRuc}</div>
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>{rep.proyecto}</td>
                        <td style={{ fontSize: '0.82rem', fontWeight: 600 }}>{rep.atendidoPor}</td>
                        <td style={{ fontSize: '0.82rem' }}>{rep.responsableSolicitud}</td>
                        <td style={{ fontSize: '0.82rem' }}>{rep.fechaOrden}</td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: rep.estado === 'Completada' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                              color: rep.estado === 'Completada' ? '#10b981' : '#38bdf8',
                              fontSize: '0.72rem',
                            }}
                          >
                            {rep.estado}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              onClick={() => handleOpenOrderEditModal(rep.orderObj)}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: 'var(--accent)' }}
                              title="Editar Orden o Cambiar Informe"
                            >
                              <Edit3 size={13} /> Editar OS
                            </button>
                            <button
                              onClick={() => setSelectedOrderForPrint(rep.orderObj)}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: '#10b981' }}
                              title="Imprimir Hoja de Trabajo / Orden de Servicio"
                            >
                              <Printer size={13} /> OS
                            </button>
                            <button
                              onClick={() => handleDeleteSingleReport(rep)}
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: '#ef4444' }}
                              title="Eliminar este Informe del Registro"
                            >
                              <Trash2 size={13} /> Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* CONTROLES DE PAGINACIÓN INFORMES */}
            <div
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                flexWrap: 'wrap',
                gap: '0.75rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                Mostrando {formatLabNumber(filteredReports.length === 0 ? 0 : (safeReportPage - 1) * reportPageSize + 1, 0)} a{' '}
                {formatLabNumber(Math.min(safeReportPage * reportPageSize, filteredReports.length), 0)} de {formatLabNumber(filteredReports.length, 0)} informes
              </div>

              {totalReportPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary"
                    disabled={safeReportPage <= 1}
                    onClick={() => setReportCurrentPage((p) => Math.max(1, p - 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeReportPage <= 1 ? 0.5 : 1 }}
                  >
                    Anterior
                  </button>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    Página {formatLabNumber(safeReportPage, 0)} de {formatLabNumber(totalReportPages, 0)}
                  </span>
                  <button
                    className="btn btn-secondary"
                    disabled={safeReportPage >= totalReportPages}
                    onClick={() => setReportCurrentPage((p) => Math.min(totalReportPages, p + 1))}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', opacity: safeReportPage >= totalReportPages ? 0.5 : 1 }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= PESTAÑA 7: INFORMES & FINANZAS (KPIS) ================= */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* BARRA SUPERIOR DE ACCIONES Y CONTROLES */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
                  <BarChart3 color="#0ea5e9" size={24} /> INFORMES Y ANÁLISIS FINANCIERO / OPERATIVO
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Generación de balances financieros, métricas de volumen de ensayos, control de cotizaciones y órdenes de trabajo (LSMCH).
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => exportAnalyticsToExcel(true)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: '#10b981', color: '#10b981', background: 'rgba(16, 185, 129, 0.08)' }}
                  title="Exportar informe completo con todas las hojas a Microsoft Excel (.xlsx)"
                >
                  <Download size={16} /> Exportar Libro Excel (.xlsx)
                </button>
                <button
                  onClick={() => setShowAnalyticsPrintModal(true)}
                  className="btn btn-primary"
                  style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'linear-gradient(135deg, #0284c7, #0369a1)', borderColor: '#0284c7' }}
                  title="Generar vista imprimible o descargar en PDF oficial con membrete UTP"
                >
                  <Printer size={16} /> Vista Imprimible / Generar PDF
                </button>
              </div>
            </div>

            {/* SELECTOR DE TIPO DE INFORME */}
            <div style={{ display: 'flex', gap: '0.4rem', background: 'rgba(2, 132, 199, 0.08)', padding: '0.35rem', borderRadius: '10px', border: '1px solid rgba(2, 132, 199, 0.25)', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <button
                onClick={() => setAnalyticsReportType('financial')}
                className={`btn ${analyticsReportType === 'financial' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.82rem', padding: '0.45rem 0.85rem', border: 'none', background: analyticsReportType === 'financial' ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : 'transparent', color: analyticsReportType === 'financial' ? '#fff' : 'var(--text-primary)' }}
              >
                <DollarSign size={15} /> 1. Informe Financiero
              </button>
              <button
                onClick={() => setAnalyticsReportType('tests')}
                className={`btn ${analyticsReportType === 'tests' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.82rem', padding: '0.45rem 0.85rem', border: 'none', background: analyticsReportType === 'tests' ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'transparent', color: analyticsReportType === 'tests' ? '#fff' : 'var(--text-primary)' }}
              >
                <Layers size={15} /> 2. Cantidad de Ensayos
              </button>
              <button
                onClick={() => setAnalyticsReportType('quotations')}
                className={`btn ${analyticsReportType === 'quotations' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.82rem', padding: '0.45rem 0.85rem', border: 'none', background: analyticsReportType === 'quotations' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent', color: analyticsReportType === 'quotations' ? '#fff' : 'var(--text-primary)' }}
              >
                <Receipt size={15} /> 3. Cotizaciones
              </button>
              <button
                onClick={() => setAnalyticsReportType('orders')}
                className={`btn ${analyticsReportType === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.82rem', padding: '0.45rem 0.85rem', border: 'none', background: analyticsReportType === 'orders' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent', color: analyticsReportType === 'orders' ? '#fff' : 'var(--text-primary)' }}
              >
                <Clipboard size={15} /> 4. Órdenes de Trabajo
              </button>
            </div>

            {/* BARRA DE FILTROS GLOBALES */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', alignItems: 'end', background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Calendar size={13} /> Período / Rango:
                </label>
                <select
                  className="form-select"
                  value={analyticsDateRange}
                  onChange={(e) => setAnalyticsDateRange(e.target.value)}
                  style={{ fontSize: '0.82rem', padding: '0.4rem 0.6rem' }}
                >
                  <option value="ALL">Todo el Historial</option>
                  <option value="THIS_YEAR">Año Actual (2026)</option>
                  <option value="LAST_YEAR">Año Anterior (2025)</option>
                  <option value="THIS_MONTH">Mes Actual</option>
                  <option value="THIS_QUARTER">Trimestre Actual</option>
                  <option value="CUSTOM">Personalizado...</option>
                </select>
              </div>

              {analyticsDateRange === 'CUSTOM' && (
                <>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.2rem' }}>Desde:</label>
                    <input
                      type="date"
                      className="form-input"
                      value={analyticsStartDate}
                      onChange={(e) => setAnalyticsStartDate(e.target.value)}
                      style={{ fontSize: '0.82rem', padding: '0.35rem 0.5rem' }}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.2rem' }}>Hasta:</label>
                    <input
                      type="date"
                      className="form-input"
                      value={analyticsEndDate}
                      onChange={(e) => setAnalyticsEndDate(e.target.value)}
                      style={{ fontSize: '0.82rem', padding: '0.35rem 0.5rem' }}
                    />
                  </div>
                </>
              )}

              <div>
                <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Users size={13} /> Filtrar por Cliente:
                </label>
                <select
                  className="form-select"
                  value={analyticsClientFilter}
                  onChange={(e) => setAnalyticsClientFilter(e.target.value)}
                  style={{ fontSize: '0.82rem', padding: '0.4rem 0.6rem' }}
                >
                  <option value="ALL">Todos los Clientes</option>
                  {(clients || []).map((c) => (
                    <option key={c.id} value={c.nombreEmpresa}>
                      {c.nombreEmpresa}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ position: 'relative' }}>
                <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Search size={13} /> Búsqueda rápida:
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Buscar cliente, orden, proyecto..."
                  value={analyticsSearchQuery}
                  onChange={(e) => setAnalyticsSearchQuery(e.target.value)}
                  style={{ fontSize: '0.82rem', padding: '0.4rem 0.6rem' }}
                />
              </div>
            </div>
          </div>

          {/* ================= SUB-VISTA 1: INFORME FINANCIERO ================= */}
          {analyticsReportType === 'financial' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* TARJETAS KPI FINANCIERAS */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #0ea5e9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Total Facturado</span>
                    <DollarSign size={20} color="#0ea5e9" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    ${formatFixedNumber(financialStats.totalFacturado, 2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    {formatLabNumber(filteredAnalyticsOrders.length, 0)} Órdenes de Servicio contabilizadas
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #6366f1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Subtotal Neto / ITBMS</span>
                    <Percent size={20} color="#6366f1" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    ${formatFixedNumber(financialStats.totalSubtotalFacturado, 2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.3rem' }}>
                    ITBMS 7%: <strong>${formatFixedNumber(financialStats.totalITBMSFacturado, 2)}</strong>
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #10b981' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Cobrado vs Saldo</span>
                    <CheckCircle2 size={20} color="#10b981" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', fontFamily: 'monospace' }}>
                    ${formatFixedNumber(financialStats.totalPagado, 2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#f59e0b', marginTop: '0.3rem' }}>
                    Saldo Pendiente: <strong>${formatFixedNumber(financialStats.totalPendiente, 2)}</strong>
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #ec4899' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Cotizado vs Aprobado</span>
                    <TrendingUp size={20} color="#ec4899" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    {formatFixedNumber(financialStats.tasaConversion, 1)}%
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    ${formatFixedNumber(financialStats.totalCotizadoAprobado, 2)} de ${formatFixedNumber(financialStats.totalCotizado, 2)} cotizados
                  </div>
                </div>
              </div>

              {/* ================= SECCIÓN: GRÁFICO DE BARRAS DE MONTOS FINANCIEROS ================= */}
              <div className="glass-card" style={{ padding: '1.25rem', border: '1px solid rgba(14, 165, 233, 0.25)', position: 'relative' }}>
                {/* CABECERA DEL GRÁFICO Y CONTROLES */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <BarChart3 size={20} color="#0ea5e9" /> Gráfico de Barras: Montos Facturados ($)
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Visualización gráfica comparativa del monto total facturado y recaudación por dimensión
                    </span>
                  </div>

                  {/* SELECTORES DE DIMENSIÓN */}
                  <div style={{ display: 'flex', gap: '0.35rem', background: 'var(--bg-surface)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setFinancialChartMode('clients')}
                      className="btn"
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.35rem 0.65rem',
                        border: 'none',
                        borderRadius: '6px',
                        background: financialChartMode === 'clients' ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : 'transparent',
                        color: financialChartMode === 'clients' ? '#fff' : 'var(--text-primary)',
                        fontWeight: financialChartMode === 'clients' ? 700 : 500,
                        cursor: 'pointer'
                      }}
                    >
                      <Users size={13} style={{ marginRight: '3px' }} /> Por Cliente
                    </button>
                    <button
                      type="button"
                      onClick={() => setFinancialChartMode('monthly')}
                      className="btn"
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.35rem 0.65rem',
                        border: 'none',
                        borderRadius: '6px',
                        background: financialChartMode === 'monthly' ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'transparent',
                        color: financialChartMode === 'monthly' ? '#fff' : 'var(--text-primary)',
                        fontWeight: financialChartMode === 'monthly' ? 700 : 500,
                        cursor: 'pointer'
                      }}
                    >
                      <Calendar size={13} style={{ marginRight: '3px' }} /> Por Mes
                    </button>
                    <button
                      type="button"
                      onClick={() => setFinancialChartMode('areas')}
                      className="btn"
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.35rem 0.65rem',
                        border: 'none',
                        borderRadius: '6px',
                        background: financialChartMode === 'areas' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                        color: financialChartMode === 'areas' ? '#fff' : 'var(--text-primary)',
                        fontWeight: financialChartMode === 'areas' ? 700 : 500,
                        cursor: 'pointer'
                      }}
                    >
                      <Layers size={13} style={{ marginRight: '3px' }} /> Por Área Técnica
                    </button>
                    <button
                      type="button"
                      onClick={() => setFinancialChartMode('status')}
                      className="btn"
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.35rem 0.65rem',
                        border: 'none',
                        borderRadius: '6px',
                        background: financialChartMode === 'status' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
                        color: financialChartMode === 'status' ? '#fff' : 'var(--text-primary)',
                        fontWeight: financialChartMode === 'status' ? 700 : 500,
                        cursor: 'pointer'
                      }}
                    >
                      <CheckCircle2 size={13} style={{ marginRight: '3px' }} /> Cobrado vs Saldo
                    </button>
                  </div>
                </div>

                {/* FILTROS SECUNDARIOS: MÉTRICA Y FORMATO DE BARRAS */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  {/* Selector de Métrica */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Métrica de Monto:</span>
                    {financialChartMode !== 'status' ? (
                      <div style={{ display: 'flex', gap: '0.3rem' }}>
                        <button
                          type="button"
                          onClick={() => setFinancialChartMetric('total')}
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            border: '1px solid var(--border-color)',
                            background: financialChartMetric === 'total' ? '#0ea5e9' : 'transparent',
                            color: financialChartMetric === 'total' ? '#fff' : 'var(--text-primary)',
                            cursor: 'pointer',
                            fontWeight: financialChartMetric === 'total' ? 700 : 400
                          }}
                        >
                          Total Facturado ($)
                        </button>
                        <button
                          type="button"
                          onClick={() => setFinancialChartMetric('subtotal')}
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            border: '1px solid var(--border-color)',
                            background: financialChartMetric === 'subtotal' ? '#6366f1' : 'transparent',
                            color: financialChartMetric === 'subtotal' ? '#fff' : 'var(--text-primary)',
                            cursor: 'pointer',
                            fontWeight: financialChartMetric === 'subtotal' ? 700 : 400
                          }}
                        >
                          Subtotal Neto ($)
                        </button>
                        {financialChartMode !== 'areas' && (
                          <button
                            type="button"
                            onClick={() => setFinancialChartMetric('pagado')}
                            style={{
                              fontSize: '0.72rem',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '4px',
                              border: '1px solid var(--border-color)',
                              background: financialChartMetric === 'pagado' ? '#10b981' : 'transparent',
                              color: financialChartMetric === 'pagado' ? '#fff' : 'var(--text-primary)',
                              cursor: 'pointer',
                              fontWeight: financialChartMetric === 'pagado' ? 700 : 400
                            }}
                          >
                            Cobrado ($)
                          </button>
                        )}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Desglose por Concepto Contable</span>
                    )}
                  </div>

                  {/* Switchers de Visualización y Etiquetas */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <button
                      type="button"
                      onClick={() => setFinancialChartShowValues(!financialChartShowValues)}
                      style={{
                        fontSize: '0.72rem',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        border: '1px solid var(--border-color)',
                        background: financialChartShowValues ? 'rgba(14, 165, 233, 0.15)' : 'transparent',
                        color: financialChartShowValues ? '#0ea5e9' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      {financialChartShowValues ? '✓ Montos Visibles' : 'Montos Ocultos'}
                    </button>

                    <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
                      <button
                        type="button"
                        onClick={() => setFinancialChartLayout('vertical')}
                        title="Columnas Verticales"
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.25rem 0.55rem',
                          border: 'none',
                          background: financialChartLayout === 'vertical' ? 'var(--primary)' : 'transparent',
                          color: financialChartLayout === 'vertical' ? '#fff' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: financialChartLayout === 'vertical' ? 700 : 400
                        }}
                      >
                        Columnas
                      </button>
                      <button
                        type="button"
                        onClick={() => setFinancialChartLayout('horizontal')}
                        title="Barras Horizontales"
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.25rem 0.55rem',
                          border: 'none',
                          background: financialChartLayout === 'horizontal' ? 'var(--primary)' : 'transparent',
                          color: financialChartLayout === 'horizontal' ? '#fff' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: financialChartLayout === 'horizontal' ? 700 : 400
                        }}
                      >
                        Barras
                      </button>
                    </div>
                  </div>
                </div>

                {/* KPI HIGHLIGHT STRIP */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ background: 'rgba(14, 165, 233, 0.06)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid rgba(14, 165, 233, 0.2)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>Mayor Monto Graficado</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0ea5e9', fontFamily: 'monospace', marginTop: '0.1rem' }}>
                      ${formatFixedNumber(chartMaxAmount, 2)}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {chartTopItem ? chartTopItem.label : 'Sin registros'}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(99, 102, 241, 0.06)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>Promedio por Barra</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#6366f1', fontFamily: 'monospace', marginTop: '0.1rem' }}>
                      ${formatFixedNumber(chartAvgAmount, 2)}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      En base a {formatLabNumber(chartBars.length, 0)} registros
                    </div>
                  </div>

                  <div style={{ background: 'rgba(16, 185, 129, 0.06)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>Total Representado</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#10b981', fontFamily: 'monospace', marginTop: '0.1rem' }}>
                      ${formatFixedNumber(chartTotalAmount, 2)}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {chartBars.reduce((acc, b) => acc + b.count, 0)} items contabilizados
                    </div>
                  </div>
                </div>

                {/* CUERPO DEL GRÁFICO */}
                {chartBars.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
                    <BarChart3 size={36} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                    <div style={{ fontWeight: 600 }}>No hay montos facturados registrados para los filtros actuales.</div>
                    <div style={{ fontSize: '0.78rem' }}>Ajuste el rango de fechas o los filtros superiores para visualizar datos en el gráfico.</div>
                  </div>
                ) : financialChartLayout === 'vertical' ? (
                  /* --- VISTA COLUMNAS VERTICALES (SVG INTERACTIVO) --- */
                  <div style={{ position: 'relative', width: '100%', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                    <div style={{ minWidth: chartBars.length > 8 ? `${chartBars.length * 75}px` : '100%' }}>
                      <svg viewBox="0 0 800 270" style={{ width: '100%', height: 'auto', maxHeight: '330px', overflow: 'visible' }}>
                        <defs>
                          <linearGradient id="chartBarBlue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#38bdf8" />
                            <stop offset="100%" stopColor="#0284c7" />
                          </linearGradient>
                          <linearGradient id="chartBarIndigo" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#818cf8" />
                            <stop offset="100%" stopColor="#4f46e5" />
                          </linearGradient>
                          <linearGradient id="chartBarGreen" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#34d399" />
                            <stop offset="100%" stopColor="#059669" />
                          </linearGradient>
                          <linearGradient id="chartBarAmber" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#fbbf24" />
                            <stop offset="100%" stopColor="#d97706" />
                          </linearGradient>
                          <linearGradient id="chartBarPink" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f472b6" />
                            <stop offset="100%" stopColor="#db2777" />
                          </linearGradient>
                        </defs>

                        {/* LÍNEAS DE GUÍA Y VALORES EN EJE Y */}
                        {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                          const yPos = 210 - pct * 175;
                          const val = chartMaxAmount * pct;
                          return (
                            <g key={idx}>
                              <line
                                x1="75"
                                y1={yPos}
                                x2="785"
                                y2={yPos}
                                stroke="var(--border-color)"
                                strokeDasharray={pct === 0 ? '0' : '3 3'}
                                strokeWidth={pct === 0 ? '1.5' : '1'}
                                opacity="0.6"
                              />
                              <text
                                x="70"
                                y={yPos + 3.5}
                                textAnchor="end"
                                fontSize="9"
                                fill="var(--text-muted)"
                                fontFamily="monospace"
                              >
                                ${formatFixedNumber(val, val >= 1000 ? 0 : 2)}
                              </text>
                            </g>
                          );
                        })}

                        {/* BARRAS VERTICALES */}
                        {chartBars.map((b, i) => {
                          const slotWidth = 710 / chartBars.length;
                          const barWidth = Math.min(52, Math.max(20, slotWidth * 0.58));
                          const barX = 75 + i * slotWidth + (slotWidth - barWidth) / 2;
                          const barHeight = chartMaxAmount > 0 ? Math.max(6, (b.amount / chartMaxAmount) * 175) : 6;
                          const barY = 210 - barHeight;
                          const isHovered = financialChartHovered === b.id;

                          // Gradiente por tema o elemento
                          let gradId = 'url(#chartBarBlue)';
                          if (financialChartMode === 'monthly') gradId = 'url(#chartBarIndigo)';
                          else if (financialChartMode === 'areas') {
                            if (b.color === '#f59e0b') gradId = 'url(#chartBarAmber)';
                            else if (b.color === '#10b981') gradId = 'url(#chartBarGreen)';
                            else if (b.color === '#8b5cf6') gradId = 'url(#chartBarIndigo)';
                            else if (b.color === '#ec4899') gradId = 'url(#chartBarPink)';
                            else gradId = 'url(#chartBarBlue)';
                          } else if (financialChartMode === 'status') {
                            if (b.id === 'status-1') gradId = 'url(#chartBarGreen)';
                            else if (b.id === 'status-2') gradId = 'url(#chartBarAmber)';
                            else if (b.id === 'status-3') gradId = 'url(#chartBarIndigo)';
                            else if (b.id === 'status-4') gradId = 'url(#chartBarPink)';
                            else gradId = 'url(#chartBarBlue)';
                          }

                          return (
                            <g
                              key={b.id}
                              onMouseEnter={() => setFinancialChartHovered(b.id)}
                              onMouseLeave={() => setFinancialChartHovered(null)}
                              style={{ cursor: 'pointer' }}
                            >
                              {/* Barra */}
                              <rect
                                x={barX}
                                y={barY}
                                width={barWidth}
                                height={barHeight}
                                rx="5"
                                fill={gradId}
                                opacity={financialChartHovered && !isHovered ? 0.45 : 1}
                                stroke={isHovered ? '#fff' : 'none'}
                                strokeWidth="1.5"
                                style={{ transition: 'all 0.25s ease' }}
                              />

                              {/* Etiqueta de Monto en el Tope de la Barra */}
                              {financialChartShowValues && (
                                <g>
                                  <rect
                                    x={barX + barWidth / 2 - 28}
                                    y={Math.max(10, barY - 18)}
                                    width="56"
                                    height="14"
                                    rx="3"
                                    fill="var(--bg-surface)"
                                    stroke="var(--border-color)"
                                    strokeWidth="0.8"
                                    opacity="0.9"
                                  />
                                  <text
                                    x={barX + barWidth / 2}
                                    y={Math.max(20, barY - 7.5)}
                                    textAnchor="middle"
                                    fontSize="8.5"
                                    fontWeight="800"
                                    fill="var(--text-primary)"
                                    fontFamily="monospace"
                                  >
                                    ${formatFixedNumber(b.amount, 2)}
                                  </text>
                                </g>
                              )}

                              {/* Etiqueta de Texto en el Eje X */}
                              <text
                                x={barX + barWidth / 2}
                                y="228"
                                textAnchor={chartBars.length > 5 ? 'end' : 'middle'}
                                transform={chartBars.length > 5 ? `rotate(-30 ${barX + barWidth / 2} 228)` : undefined}
                                fontSize="9"
                                fontWeight={isHovered ? '700' : '500'}
                                fill={isHovered ? 'var(--primary)' : 'var(--text-secondary)'}
                              >
                                {b.shortLabel}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    {/* TARJETA TOOLTIP HOVER DETALLADA */}
                    {financialChartHovered && (() => {
                      const item = chartBars.find((x) => x.id === financialChartHovered);
                      if (!item) return null;
                      const pctOfTotal = chartTotalAmount > 0 ? (item.amount / chartTotalAmount) * 100 : 0;
                      return (
                        <div
                          style={{
                            marginTop: '0.5rem',
                            padding: '0.65rem 0.9rem',
                            background: 'var(--bg-surface)',
                            borderRadius: '8px',
                            border: '1px solid var(--primary)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.15)'
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.label}</div>
                            {item.sublabel && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.sublabel}</div>}
                          </div>
                          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Monto Seleccionado:</div>
                              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0ea5e9', fontFamily: 'monospace' }}>
                                ${formatFixedNumber(item.amount, 2)}
                              </div>
                            </div>
                            <div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Participación:</div>
                              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#10b981' }}>
                                {formatFixedNumber(pctOfTotal, 1)}%
                              </div>
                            </div>
                            <div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Volumen:</div>
                              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                {formatLabNumber(item.count, 0)} {item.countLabel}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  /* --- VISTA BARRAS HORIZONTALES (RANKING ESTILIZADO) --- */
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {chartBars.map((b, idx) => {
                      const pctOfMax = chartMaxAmount > 0 ? (b.amount / chartMaxAmount) * 100 : 0;
                      const pctOfTotal = chartTotalAmount > 0 ? (b.amount / chartTotalAmount) * 100 : 0;
                      return (
                        <div
                          key={b.id}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(140px, 220px) 1fr 140px',
                            alignItems: 'center',
                            gap: '0.85rem',
                            padding: '0.5rem 0.75rem',
                            background: 'rgba(255,255,255,0.02)',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)'
                          }}
                        >
                          {/* Identificador / Razón social */}
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', width: '22px' }}>
                                #{idx + 1}
                              </span>
                              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={b.label}>
                                {b.label}
                              </span>
                            </div>
                            {b.sublabel && (
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', paddingLeft: '25px' }}>
                                {b.sublabel} &bull; {formatLabNumber(b.count, 0)} {b.countLabel}
                              </div>
                            )}
                          </div>

                          {/* Pista de Barra Proporcional */}
                          <div style={{ position: 'relative', height: '20px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                            <div
                              style={{
                                height: '100%',
                                width: `${Math.min(100, Math.max(3, pctOfMax))}%`,
                                background: `linear-gradient(90deg, ${b.color || '#0ea5e9'}, #6366f1)`,
                                borderRadius: '10px',
                                transition: 'width 0.4s ease'
                              }}
                            />
                            {/* Etiqueta interna de porcentaje */}
                            <span
                              style={{
                                position: 'absolute',
                                left: '8px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                color: '#fff',
                                textShadow: '0 1px 2px rgba(0,0,0,0.6)'
                              }}
                            >
                              {formatFixedNumber(pctOfTotal, 1)}% del total
                            </span>
                          </div>

                          {/* Monto Numérico */}
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                              ${formatFixedNumber(b.amount, 2)}
                            </div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                              {financialChartMetric === 'subtotal' ? 'Neto sin impuesto' : (financialChartMetric === 'pagado' ? 'Monto cobrado' : 'Facturado con ITBMS')}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* TABLA: DESGLOSE FINANCIERO POR CLIENTE */}
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Users size={18} color="var(--primary)" /> Facturación Desglosada por Cliente
                  </h4>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {formatLabNumber(financialStats.clientRanking.length, 0)} clientes con actividad
                  </span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px', textAlign: 'center' }}>#</th>
                        <th>Cliente / Razón Social</th>
                        <th>RUC / Cédula</th>
                        <th style={{ textAlign: 'center' }}>Órdenes</th>
                        <th style={{ textAlign: 'right' }}>Subtotal Neto</th>
                        <th style={{ textAlign: 'right' }}>ITBMS (7%)</th>
                        <th style={{ textAlign: 'right' }}>Total Facturado</th>
                        <th style={{ textAlign: 'right' }}>Cobrado</th>
                        <th style={{ textAlign: 'right' }}>Saldo Pendiente</th>
                        <th style={{ width: '130px' }}>% Participación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financialStats.clientRanking.length === 0 ? (
                        <tr>
                          <td colSpan="10" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            No hay registros de facturación para los filtros seleccionados.
                          </td>
                        </tr>
                      ) : (
                        financialStats.clientRanking.map((c, idx) => {
                          const pct = financialStats.totalFacturado > 0 ? (c.montoTotal / financialStats.totalFacturado) * 100 : 0;
                          return (
                            <tr key={idx}>
                              <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--text-muted)' }}>{idx + 1}</td>
                              <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.clientNombre}</td>
                              <td style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{c.ruc}</td>
                              <td style={{ textAlign: 'center', fontWeight: 600 }}>{formatLabNumber(c.totalOrdenes, 0)}</td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>${formatFixedNumber(c.totalSubtotal, 2)}</td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>${formatFixedNumber(c.totalITBMS, 2)}</td>
                              <td style={{ textAlign: 'right', fontWeight: 800, fontFamily: 'monospace', color: 'var(--text-primary)' }}>
                                ${formatFixedNumber(c.montoTotal, 2)}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', color: '#10b981', fontWeight: 600 }}>
                                ${formatFixedNumber(c.pagado, 2)}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', color: c.pendiente > 0 ? '#f59e0b' : 'var(--text-muted)', fontWeight: c.pendiente > 0 ? 700 : 400 }}>
                                ${formatFixedNumber(c.pendiente, 2)}
                              </td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                  <div style={{ flex: 1, height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                                    <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: 'linear-gradient(90deg, #0ea5e9, #6366f1)', borderRadius: '3px' }} />
                                  </div>
                                  <span style={{ fontSize: '0.72rem', fontWeight: 700, minWidth: '35px' }}>{formatFixedNumber(pct, 1)}%</span>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    {financialStats.clientRanking.length > 0 && (
                      <tfoot>
                        <tr style={{ background: 'rgba(2, 132, 199, 0.08)', fontWeight: 800 }}>
                          <td colSpan="3" style={{ textAlign: 'right', padding: '0.65rem 0.75rem', color: 'var(--text-primary)' }}>
                            TOTALES GENERALES:
                          </td>
                          <td style={{ textAlign: 'center', padding: '0.65rem' }}>{formatLabNumber(filteredAnalyticsOrders.length, 0)}</td>
                          <td style={{ textAlign: 'right', padding: '0.65rem', fontFamily: 'monospace' }}>
                            ${formatFixedNumber(financialStats.totalSubtotalFacturado, 2)}
                          </td>
                          <td style={{ textAlign: 'right', padding: '0.65rem', fontFamily: 'monospace' }}>
                            ${formatFixedNumber(financialStats.totalITBMSFacturado, 2)}
                          </td>
                          <td style={{ textAlign: 'right', padding: '0.65rem', fontFamily: 'monospace', color: '#0ea5e9', fontSize: '1rem' }}>
                            ${formatFixedNumber(financialStats.totalFacturado, 2)}
                          </td>
                          <td style={{ textAlign: 'right', padding: '0.65rem', fontFamily: 'monospace', color: '#10b981' }}>
                            ${formatFixedNumber(financialStats.totalPagado, 2)}
                          </td>
                          <td style={{ textAlign: 'right', padding: '0.65rem', fontFamily: 'monospace', color: '#f59e0b' }}>
                            ${formatFixedNumber(financialStats.totalPendiente, 2)}
                          </td>
                          <td style={{ textAlign: 'center', padding: '0.65rem', fontSize: '0.8rem' }}>100%</td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= SUB-VISTA 2: CANTIDAD DE ENSAYOS ================= */}
          {analyticsReportType === 'tests' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* TARJETAS KPI DE VOLUMEN DE ENSAYOS */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #6366f1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Total Probetas / Muestras</span>
                    <Layers size={20} color="#6366f1" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    {formatLabNumber(testsStats.totalMuestrasEnsayadas, 0)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Ensayos procesados en el laboratorio
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #0ea5e9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Variedad de Ensayos</span>
                    <FileSpreadsheet size={20} color="#0ea5e9" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    {formatLabNumber(testsStats.totalTiposEnsayos, 0)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Tipos diferentes de ensayos solicitados
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #10b981' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Recaudación por Ensayos</span>
                    <DollarSign size={20} color="#10b981" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', fontFamily: 'monospace' }}>
                    ${formatFixedNumber(testsStats.totalRecaudacionEnsayos, 2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Tarifas por ensayos técnicos
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Área Más Demandada</span>
                    <Award size={20} color="#f59e0b" />
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {testsStats.areaBreakdown.length > 0
                      ? [...testsStats.areaBreakdown].sort((a, b) => b.cantidad - a.cantidad)[0]?.area
                      : 'N/A'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Mayor volumen de ensayos solicitados
                  </div>
                </div>
              </div>

              {/* DISTRIBUCIÓN POR ÁREA TÉCNICA */}
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <h4 style={{ margin: '0 0 0.85rem 0', fontSize: '1.05rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <PieChart size={18} color="var(--primary)" /> Distribución por Área Técnica
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                  {testsStats.areaBreakdown.map((ab, idx) => {
                    const pct = testsStats.totalMuestrasEnsayadas > 0 ? (ab.cantidad / testsStats.totalMuestrasEnsayadas) * 100 : 0;
                    return (
                      <div key={idx} style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{ab.area}</span>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: ab.color }}>{formatFixedNumber(pct, 1)}%</span>
                        </div>
                        <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.4rem' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: ab.color, borderRadius: '3px' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <span>{formatLabNumber(ab.cantidad, 0)} muestras</span>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>${formatFixedNumber(ab.monto, 2)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TABLA O TARJETAS DE ENSAYOS AGRUPADOS POR TIPO */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* BARRA DE CONTROLES DE LA VISTA DE ENSAYOS */}
                <div className="glass-card" style={{ padding: '0.85rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Layers size={18} color="var(--primary)" />
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      Ensayos Clasificados por Tipo / Área Técnica
                    </span>
                    <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.45rem', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', color: '#6366f1', fontWeight: 700 }}>
                      {formatLabNumber((testsStats.groupedList || []).length, 0)} Categorías Activas
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    {/* Filtro por tipo de ensayo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Filtrar Tipo:</span>
                      <select
                        className="form-select"
                        value={testsAreaFilter}
                        onChange={(e) => setTestsAreaFilter(e.target.value)}
                        style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem', width: 'auto' }}
                      >
                        <option value="ALL">Todos los Tipos de Ensayo</option>
                        {testsStats.areaBreakdown.map((ab, idx) => (
                          <option key={idx} value={ab.area}>
                            {ab.area} ({formatLabNumber(ab.cantidad, 0)} muestras)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Selector de modo de agrupación */}
                    <div style={{ display: 'flex', background: 'var(--bg-surface)', padding: '0.2rem', borderRadius: '8px', border: '1px solid var(--border-color)', gap: '0.25rem' }}>
                      <button
                        onClick={() => setTestsGroupingMode('grouped')}
                        className={`btn ${testsGroupingMode === 'grouped' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', border: 'none' }}
                      >
                        📋 Agrupado por Tipo
                      </button>
                      <button
                        onClick={() => setTestsGroupingMode('flat')}
                        className={`btn ${testsGroupingMode === 'flat' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', border: 'none' }}
                      >
                        📊 Ranking Global
                      </button>
                    </div>
                  </div>
                </div>

                {/* VISTA 1: AGRUPADO POR TIPO DE ENSAYO */}
                {testsGroupingMode === 'grouped' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {(testsStats.groupedList || [])
                      .filter((group) => {
                        if (testsAreaFilter === 'ALL') return true;
                        return group.area.toLowerCase().includes(testsAreaFilter.toLowerCase()) || group.key.toLowerCase().includes(testsAreaFilter.toLowerCase());
                      })
                      .map((group, gIdx) => {
                        const groupPct = testsStats.totalMuestrasEnsayadas > 0 ? (group.totalCantidad / testsStats.totalMuestrasEnsayadas) * 100 : 0;
                        return (
                          <div key={gIdx} className="glass-card" style={{ padding: '1.25rem', borderLeft: `4px solid ${group.color}` }}>
                            {/* ENCABEZADO DE GRUPO */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.65rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '1.2rem' }}>{group.icon}</span>
                                <div>
                                  <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 800 }}>
                                    {group.area}
                                  </h4>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {formatLabNumber(group.items.length, 0)} tipos de ensayo registrados en esta categoría
                                  </span>
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-color)' }}>
                                  Muestras: <strong style={{ color: group.color }}>{formatLabNumber(group.totalCantidad, 0)}</strong> ({formatFixedNumber(groupPct, 1)}%)
                                </span>
                                <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontWeight: 700, fontFamily: 'monospace' }}>
                                  Recaudación: ${formatFixedNumber(group.totalRecaudacion, 2)}
                                </span>
                              </div>
                            </div>

                            {/* TABLA DE ENSAYOS DEL GRUPO */}
                            <div style={{ overflowX: 'auto' }}>
                              <table className="custom-table">
                                <thead>
                                  <tr>
                                    <th style={{ width: '40px', textAlign: 'center' }}>#</th>
                                    <th>Código</th>
                                    <th>Descripción del Ensayo</th>
                                    <th>Norma Técnica</th>
                                    <th style={{ textAlign: 'center' }}>Cant. Muestras</th>
                                    <th style={{ textAlign: 'center' }}>Órdenes Asociadas</th>
                                    <th style={{ textAlign: 'right' }}>Recaudación Total</th>
                                    <th style={{ width: '130px' }}>% del Tipo</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {group.items.map((t, idx) => {
                                    const pct = group.totalCantidad > 0 ? (t.cantidad / group.totalCantidad) * 100 : 0;
                                    return (
                                      <tr key={idx}>
                                        <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--text-muted)' }}>{idx + 1}</td>
                                        <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)' }}>{t.codigo}</td>
                                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.nombre}</td>
                                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.norma}</td>
                                        <td style={{ textAlign: 'center', fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                                          {formatLabNumber(t.cantidad, 0)}
                                        </td>
                                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{formatLabNumber(t.ordenesCount, 0)}</td>
                                        <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'monospace', color: '#10b981' }}>
                                          ${formatFixedNumber(t.recaudacion, 2)}
                                        </td>
                                        <td>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <div style={{ flex: 1, height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                                              <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: group.color, borderRadius: '3px' }} />
                                            </div>
                                            <span style={{ fontSize: '0.72rem', fontWeight: 700, minWidth: '35px' }}>{formatFixedNumber(pct, 1)}%</span>
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                                <tfoot>
                                  <tr style={{ background: 'rgba(255,255,255,0.03)', fontWeight: 800 }}>
                                    <td colSpan="4" style={{ textAlign: 'right', padding: '0.55rem 0.75rem', color: 'var(--text-primary)' }}>
                                      SUBTOTAL {group.area.toUpperCase()}:
                                    </td>
                                    <td style={{ textAlign: 'center', padding: '0.55rem', color: group.color, fontSize: '0.95rem' }}>
                                      {formatLabNumber(group.totalCantidad, 0)}
                                    </td>
                                    <td style={{ textAlign: 'center', padding: '0.55rem' }}>{formatLabNumber(group.totalOrdenes, 0)}</td>
                                    <td style={{ textAlign: 'right', padding: '0.55rem', fontFamily: 'monospace', color: '#10b981' }}>
                                      ${formatFixedNumber(group.totalRecaudacion, 2)}
                                    </td>
                                    <td style={{ textAlign: 'center', padding: '0.55rem', fontSize: '0.75rem' }}>100%</td>
                                  </tr>
                                </tfoot>
                              </table>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}

                {/* VISTA 2: RANKING GLOBAL PLANO */}
                {testsGroupingMode === 'flat' && (
                  <div className="glass-card" style={{ padding: '1.25rem' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th style={{ width: '40px', textAlign: 'center' }}>Ranking</th>
                            <th>Código</th>
                            <th>Descripción del Ensayo / Servicio</th>
                            <th>Norma Técnica</th>
                            <th>Área</th>
                            <th style={{ textAlign: 'center' }}>Cant. Muestras</th>
                            <th style={{ textAlign: 'center' }}>Órdenes Asociadas</th>
                            <th style={{ textAlign: 'right' }}>Recaudación Total</th>
                            <th style={{ width: '130px' }}>% Demanda</th>
                          </tr>
                        </thead>
                        <tbody>
                          {testsStats.testRanking.length === 0 ? (
                            <tr>
                              <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                No hay ensayos registrados para los filtros seleccionados.
                              </td>
                            </tr>
                          ) : (
                            testsStats.testRanking.map((t, idx) => {
                              const pct = testsStats.totalMuestrasEnsayadas > 0 ? (t.cantidad / testsStats.totalMuestrasEnsayadas) * 100 : 0;
                              return (
                                <tr key={idx}>
                                  <td style={{ textAlign: 'center', fontWeight: 800, color: idx < 3 ? 'var(--accent)' : 'var(--text-muted)' }}>
                                    #{idx + 1}
                                  </td>
                                  <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)' }}>{t.codigo}</td>
                                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.nombre}</td>
                                  <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.norma}</td>
                                  <td>
                                    <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem', borderRadius: '12px', background: 'rgba(2, 132, 199, 0.15)', color: '#0ea5e9', fontWeight: 700 }}>
                                      {t.area}
                                    </span>
                                  </td>
                                  <td style={{ textAlign: 'center', fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                                    {formatLabNumber(t.cantidad, 0)}
                                  </td>
                                  <td style={{ textAlign: 'center', fontWeight: 600 }}>{formatLabNumber(t.ordenesCount, 0)}</td>
                                  <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'monospace', color: '#10b981' }}>
                                    ${formatFixedNumber(t.recaudacion, 2)}
                                  </td>
                                  <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                      <div style={{ flex: 1, height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                                        <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)', borderRadius: '3px' }} />
                                      </div>
                                      <span style={{ fontSize: '0.72rem', fontWeight: 700, minWidth: '35px' }}>{formatFixedNumber(pct, 1)}%</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* BANNER TOTALES GENERALES DE ENSAYOS */}
                {testsStats.testRanking.length > 0 && (
                  <div className="glass-card" style={{ padding: '1rem 1.25rem', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 color="#10b981" size={20} />
                      <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                        TOTAL GENERAL DE TODOS LOS TIPOS DE ENSAYO ({formatLabNumber(testsStats.totalTiposEnsayos, 0)} tipos de ensayo)
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.9rem' }}>
                      <span>Muestras Totales: <strong style={{ color: '#6366f1', fontSize: '1.1rem' }}>{formatLabNumber(testsStats.totalMuestrasEnsayadas, 0)}</strong></span>
                      <span>Órdenes: <strong>{formatLabNumber(filteredAnalyticsOrders.length, 0)}</strong></span>
                      <span>Recaudación Total: <strong style={{ color: '#10b981', fontFamily: 'monospace', fontSize: '1.1rem' }}>${formatFixedNumber(testsStats.totalRecaudacionEnsayos, 2)}</strong></span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= SUB-VISTA 3: INFORME DE COTIZACIONES ================= */}
          {analyticsReportType === 'quotations' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* TARJETAS KPI DE COTIZACIONES */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #10b981' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Total Cotizaciones</span>
                    <Receipt size={20} color="#10b981" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    {formatLabNumber(quotationsStats.totalCotizaciones, 0)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Monto Global: ${formatFixedNumber(quotationsStats.totalMonto, 2)}
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #0ea5e9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Cotizaciones Aprobadas</span>
                    <CheckCircle2 size={20} color="#0ea5e9" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0ea5e9', fontFamily: 'monospace' }}>
                    {quotationsStats.aprobadas}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.3rem' }}>
                    ${formatFixedNumber(quotationsStats.montoAprobado, 2)} aprobados
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Cotizaciones Pendientes</span>
                    <Clock size={20} color="#f59e0b" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'monospace' }}>
                    {formatLabNumber(quotationsStats.pendientes, 0)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    ${formatFixedNumber(quotationsStats.montoPendiente, 2)} en espera de confirmación
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #a855f7' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Promedio por Cotización</span>
                    <TrendingUp size={20} color="#a855f7" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    ${formatFixedNumber(quotationsStats.promedioPorCotizacion, 2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.3rem' }}>
                    {quotationsStats.rechazadas} rechazadas / vencidas (${formatFixedNumber(quotationsStats.montoRechazado, 2)})
                  </div>
                </div>
              </div>

              {/* TABLA DE DETALLE DE COTIZACIONES */}
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Receipt size={18} color="var(--primary)" /> Control de Cotizaciones Emitidas
                  </h4>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {formatLabNumber(filteredAnalyticsQuotations.length, 0)} cotizaciones encontradas
                  </span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>N° Cotización</th>
                        <th>Fecha Emisión</th>
                        <th>Cliente / Empresa</th>
                        <th>Proyecto</th>
                        <th>Cotizado Por</th>
                        <th style={{ textAlign: 'right' }}>Subtotal</th>
                        <th style={{ textAlign: 'right' }}>Total</th>
                        <th style={{ textAlign: 'center' }}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAnalyticsQuotations.length === 0 ? (
                        <tr>
                          <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            No hay cotizaciones que coincidan con los filtros aplicados.
                          </td>
                        </tr>
                      ) : (
                        filteredAnalyticsQuotations.map((q) => {
                          const st = (q.status || 'Pendiente').toLowerCase();
                          const badgeBg =
                            st.includes('aprobada') || st.includes('facturada')
                              ? 'rgba(16, 185, 129, 0.15)'
                              : st.includes('rechazada') || st.includes('vencida')
                              ? 'rgba(239, 68, 68, 0.15)'
                              : 'rgba(245, 158, 11, 0.15)';
                          const badgeColor =
                            st.includes('aprobada') || st.includes('facturada')
                              ? '#10b981'
                              : st.includes('rechazada') || st.includes('vencida')
                              ? '#ef4444'
                              : '#f59e0b';

                          return (
                            <tr key={q.id}>
                              <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--accent)' }}>
                                {q.numeroCotizacion}
                              </td>
                              <td style={{ fontSize: '0.82rem' }}>{q.fechaCotizacion || q.fecha}</td>
                              <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{q.clientNombre}</td>
                              <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{q.proyecto}</td>
                              <td style={{ fontSize: '0.82rem' }}>{q.cotizadoPor || 'LSMCH UTP'}</td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                                ${formatFixedNumber(parseFloat(q.subtotal) || 0, 2)}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, color: 'var(--text-primary)' }}>
                                ${formatFixedNumber(parseFloat(q.total || q.montoTotal) || 0, 2)}
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', borderRadius: '12px', background: badgeBg, color: badgeColor, fontWeight: 700 }}>
                                  {q.status || 'Pendiente'}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= SUB-VISTA 4: INFORME DE ÓRDENES DE TRABAJO ================= */}
          {analyticsReportType === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* TARJETAS KPI DE ÓRDENES DE TRABAJO */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #0284c7' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Órdenes de Trabajo</span>
                    <Clipboard size={20} color="#0284c7" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                    {formatLabNumber(ordersStats.totalOrdenes, 0)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Monto total: ${formatFixedNumber(ordersStats.totalMonto, 2)}
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #10b981' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Completadas / Facturadas</span>
                    <CheckCircle2 size={20} color="#10b981" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', fontFamily: 'monospace' }}>
                    {ordersStats.completadas}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Servicios culminados con satisfacción
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #0ea5e9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>En Proceso Técnico</span>
                    <Clock size={20} color="#0ea5e9" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0ea5e9', fontFamily: 'monospace' }}>
                    {ordersStats.enProceso}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    {ordersStats.registradas} órdenes registradas / pendientes
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.2rem', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Informes Emitidos</span>
                    <FileText size={20} color="#f59e0b" />
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'monospace' }}>
                    {formatLabNumber(ordersStats.totalInformesEmitidos, 0)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Informes técnicos INF-LSMCH generados
                  </div>
                </div>
              </div>

              {/* TABLA DE DETALLE DE ÓRDENES DE SERVICIO */}
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Clipboard size={18} color="var(--primary)" /> Registro de Órdenes de Servicio y Estado de Entrega
                  </h4>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {formatLabNumber(filteredAnalyticsOrders.length, 0)} órdenes en el período
                  </span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>N° Orden</th>
                        <th>Fecha Orden</th>
                        <th>Fecha Estimada</th>
                        <th>Cliente / Empresa</th>
                        <th>Proyecto</th>
                        <th>Responsable Técnico</th>
                        <th style={{ textAlign: 'center' }}>N° Informes</th>
                        <th>Informe Consecutivo</th>
                        <th>Comprobante</th>
                        <th style={{ textAlign: 'right' }}>Monto Total</th>
                        <th style={{ textAlign: 'center' }}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAnalyticsOrders.length === 0 ? (
                        <tr>
                          <td colSpan="11" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            No hay órdenes de servicio que coincidan con los filtros aplicados.
                          </td>
                        </tr>
                      ) : (
                        filteredAnalyticsOrders.map((o) => {
                          const st = (o.estado || 'En Proceso').toLowerCase();
                          const badgeBg =
                            st.includes('completada') || st.includes('facturada') || st.includes('entregad')
                              ? 'rgba(16, 185, 129, 0.15)'
                              : st.includes('proceso')
                              ? 'rgba(14, 165, 233, 0.15)'
                              : 'rgba(245, 158, 11, 0.15)';
                          const badgeColor =
                            st.includes('completada') || st.includes('facturada') || st.includes('entregad')
                              ? '#10b981'
                              : st.includes('proceso')
                              ? '#0ea5e9'
                              : '#f59e0b';

                          return (
                            <tr key={o.id}>
                              <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--accent)' }}>
                                {o.numeroOrden}
                              </td>
                              <td style={{ fontSize: '0.82rem' }}>{o.fechaOrden}</td>
                              <td style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600 }}>
                                {o.fechaEntregaEstimada || '-'}
                              </td>
                              <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{o.clientNombre}</td>
                              <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{o.proyecto}</td>
                              <td style={{ fontSize: '0.82rem' }}>{o.responsableTecnico || '-'}</td>
                              <td style={{ textAlign: 'center', fontWeight: 700 }}>
                                {o.sinInforme ? '0' : o.cantidadInformes || (o.informesList ? o.informesList.length : 1)}
                              </td>
                              <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                {o.informeLsmch || '-'}
                              </td>
                              <td style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                                {o.comprobanteVenta || 'Pendiente'}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, color: 'var(--text-primary)' }}>
                                ${formatFixedNumber(parseFloat(o.montoTotal || o.costoTotal) || 0, 2)}
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', borderRadius: '12px', background: badgeBg, color: badgeColor, fontWeight: 700 }}>
                                  {o.estado || 'En Proceso'}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL IMPRESIÓN OFICIAL INFORME EJECUTIVO (PDF) ================= */}
      {showAnalyticsPrintModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '980px', width: '95%', maxHeight: '92vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Printer color="var(--primary)" size={20} /> Vista Imprimible Oficial - Informe Administrativo y Financiero
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => window.print()} className="btn btn-primary">
                  <Printer size={16} /> Imprimir / Guardar PDF
                </button>
                <button onClick={() => setShowAnalyticsPrintModal(false)} className="btn btn-secondary">
                  <X size={16} /> Cerrar
                </button>
              </div>
            </div>

            {/* DOCUMENTO IMPRESO OFICIAL UTP / LSMCH */}
            <div className="printable-report" style={{ background: '#ffffff', color: '#000000', padding: '1.5rem', fontFamily: 'Arial, sans-serif' }}>
              {/* ENCABEZADO FORMATO OFICIAL LSMCH */}
              <OfficialPrintHeader
                code="DG-LSMCH-INF"
                category="DOCUMENTOS DE GESTIÓN"
                revision={`PERÍODO: ${
                  analyticsDateRange === 'ALL'
                    ? 'HISTÓRICO COMPLETO'
                    : analyticsDateRange === 'THIS_YEAR'
                    ? 'AÑO FISCAL 2026'
                    : analyticsDateRange === 'LAST_YEAR'
                    ? 'AÑO FISCAL 2025'
                    : analyticsDateRange === 'THIS_MONTH'
                    ? 'MES EN CURSO'
                    : analyticsDateRange === 'THIS_QUARTER'
                    ? 'TRIMESTRE EN CURSO'
                    : `${analyticsStartDate || 'Inicio'} al ${analyticsEndDate || 'Fin'}`
                }`}
                title={
                  analyticsReportType === 'financial'
                    ? 'INFORME FINANCIERO Y DE FACTURACIÓN'
                    : analyticsReportType === 'tests'
                    ? 'INFORME DE VOLUMEN Y CANTIDAD DE ENSAYOS'
                    : analyticsReportType === 'quotations'
                    ? 'INFORME EJECUTIVO DE COTIZACIONES'
                    : 'INFORME DE CONTROL DE ÓRDENES DE TRABAJO'
                }
                marginBottom="0.75rem"
              />

              {/* RESUMEN DE INDICADORES CLAVE */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1rem', border: '1px solid #000', padding: '0.5rem', background: '#f9fafb' }}>
                <div style={{ textAlign: 'center', borderRight: '1px solid #ccc' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Total Facturado</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#000' }}>${formatFixedNumber(financialStats.totalFacturado, 2)}</div>
                </div>
                <div style={{ textAlign: 'center', borderRight: '1px solid #ccc' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Subtotal Neto / ITBMS</div>
                  <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#000' }}>${formatFixedNumber(financialStats.totalSubtotalFacturado, 2)}</div>
                </div>
                <div style={{ textAlign: 'center', borderRight: '1px solid #ccc' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Muestras Ensayadas</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#000' }}>{formatLabNumber(testsStats.totalMuestrasEnsayadas, 0)}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Órdenes Procesadas</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#000' }}>{formatLabNumber(filteredAnalyticsOrders.length, 0)}</div>
                </div>
              </div>

              {/* TABLAS DETALLADAS SEGÚN EL REPORTE */}
              {analyticsReportType === 'financial' && (
                <div>
                  {/* SECCIÓN GRÁFICA DE MONTOS EN IMPRESIÓN */}
                  {financialStats.clientRanking.length > 0 && (
                    <div style={{ marginBottom: '1.25rem', padding: '0.75rem', border: '1px solid #9ca3af', borderRadius: '6px', background: '#f9fafb' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', borderBottom: '1px solid #d1d5db', paddingBottom: '0.35rem' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '0.82rem', color: '#111827' }}>
                          GRÁFICO DE BARRAS DE FACTURACIÓN POR CLIENTE (MONTOS $):
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#0369a1' }}>
                          Total: ${formatFixedNumber(financialStats.totalFacturado, 2)}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {financialStats.clientRanking.slice(0, 10).map((c, idx) => {
                          const maxAmt = financialStats.clientRanking[0]?.montoTotal || 1;
                          const pctMax = (c.montoTotal / maxAmt) * 100;
                          const pctTotal = financialStats.totalFacturado > 0 ? (c.montoTotal / financialStats.totalFacturado) * 100 : 0;
                          return (
                            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '170px 1fr 110px', alignItems: 'center', gap: '0.6rem', fontSize: '0.7rem' }}>
                              <div style={{ fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                #{idx + 1} {c.clientNombre}
                              </div>
                              <div style={{ background: '#e5e7eb', height: '14px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #d1d5db' }}>
                                <div style={{ width: `${Math.min(100, Math.max(3, pctMax))}%`, height: '100%', background: '#0284c7' }} />
                              </div>
                              <div style={{ textAlign: 'right', fontWeight: 'bold', fontFamily: 'monospace' }}>
                                ${formatFixedNumber(c.montoTotal, 2)} ({formatFixedNumber(pctTotal, 1)}%)
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.35rem', borderBottom: '1px solid #000', paddingBottom: '0.2rem' }}>
                    DESGLOSE DE FACTURACIÓN Y COBROS POR CLIENTE:
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', border: '1px solid #000' }}>
                    <thead>
                      <tr style={{ background: '#e5e7eb' }}>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center', width: '30px' }}>#</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Cliente / Empresa</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>RUC / Cédula</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>Órdenes</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Subtotal Neto ($)</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>ITBMS 7% ($)</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Total ($)</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Cobrado ($)</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Saldo ($)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financialStats.clientRanking.map((c, idx) => (
                        <tr key={idx}>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', fontWeight: 'bold' }}>{c.clientNombre}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{c.ruc}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{formatLabNumber(c.totalOrdenes, 0)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right' }}>${formatFixedNumber(c.totalSubtotal, 2)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right' }}>${formatFixedNumber(c.totalITBMS, 2)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right', fontWeight: 'bold' }}>${formatFixedNumber(c.montoTotal, 2)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right' }}>${formatFixedNumber(c.pagado, 2)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right' }}>${formatFixedNumber(c.pendiente, 2)}</td>
                        </tr>
                      ))}
                      <tr style={{ background: '#f3f4f6', fontWeight: 'bold' }}>
                        <td colSpan="3" style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'right' }}>TOTALES GENERALES:</td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'center' }}>{formatLabNumber(filteredAnalyticsOrders.length, 0)}</td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'right' }}>${formatFixedNumber(financialStats.totalSubtotalFacturado, 2)}</td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'right' }}>${formatFixedNumber(financialStats.totalITBMSFacturado, 2)}</td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'right' }}>${formatFixedNumber(financialStats.totalFacturado, 2)}</td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'right' }}>${formatFixedNumber(financialStats.totalPagado, 2)}</td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'right' }}>${formatFixedNumber(financialStats.totalPendiente, 2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {analyticsReportType === 'tests' && (
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.35rem', borderBottom: '1px solid #000', paddingBottom: '0.2rem' }}>
                    VOLUMEN Y FRECUENCIA DE ENSAYOS EJECUTADOS (CLASIFICADOS POR TIPO DE ENSAYO):
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', border: '1px solid #000' }}>
                    <thead>
                      <tr style={{ background: '#e5e7eb' }}>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center', width: '30px' }}>#</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Código</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Descripción del Ensayo</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Norma</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>Cant. Muestras</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>Órdenes</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Recaudación ($)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(testsStats.groupedList || []).map((group, gIdx) => (
                        <React.Fragment key={gIdx}>
                          <tr style={{ background: '#f3f4f6', fontWeight: 'bold' }}>
                            <td colSpan="4" style={{ border: '1px solid #000', padding: '0.35rem', color: '#1e3a8a', fontSize: '0.75rem' }}>
                              {group.icon} {group.area.toUpperCase()} ({formatLabNumber(group.items.length, 0)} tipos de ensayo)
                            </td>
                            <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'center' }}>
                              {formatLabNumber(group.totalCantidad, 0)}
                            </td>
                            <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'center' }}>
                              {formatLabNumber(group.totalOrdenes, 0)}
                            </td>
                            <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'right' }}>
                              ${formatFixedNumber(group.totalRecaudacion, 2)}
                            </td>
                          </tr>
                          {group.items.map((t, idx) => (
                            <tr key={idx}>
                              <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{idx + 1}</td>
                              <td style={{ border: '1px solid #000', padding: '0.25rem', fontWeight: 'bold' }}>{t.codigo}</td>
                              <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{t.nombre}</td>
                              <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{t.norma}</td>
                              <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{formatLabNumber(t.cantidad, 0)}</td>
                              <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{formatLabNumber(t.ordenesCount, 0)}</td>
                              <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right' }}>${formatFixedNumber(t.recaudacion, 2)}</td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                      <tr style={{ background: '#e5e7eb', fontWeight: 'bold' }}>
                        <td colSpan="4" style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'right' }}>TOTAL GENERAL DE TODOS LOS ENSAYOS:</td>
                        <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>{formatLabNumber(testsStats.totalMuestrasEnsayadas, 0)}</td>
                        <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>{formatLabNumber(filteredAnalyticsOrders.length, 0)}</td>
                        <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'right' }}>${formatFixedNumber(testsStats.totalRecaudacionEnsayos, 2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {analyticsReportType === 'quotations' && (
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.35rem', borderBottom: '1px solid #000', paddingBottom: '0.2rem' }}>
                    REGISTRO DE COTIZACIONES EN EL PERÍODO:
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', border: '1px solid #000' }}>
                    <thead>
                      <tr style={{ background: '#e5e7eb' }}>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>N° Cotización</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Fecha</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Cliente</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Proyecto</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Subtotal ($)</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Total ($)</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAnalyticsQuotations.map((q) => (
                        <tr key={q.id}>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', fontWeight: 'bold' }}>{q.numeroCotizacion}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{q.fechaCotizacion || q.fecha}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{q.clientNombre}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{q.proyecto}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right' }}>${formatFixedNumber(parseFloat(q.subtotal) || 0, 2)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right', fontWeight: 'bold' }}>${formatFixedNumber(parseFloat(q.total || q.montoTotal) || 0, 2)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{q.status || 'Pendiente'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {analyticsReportType === 'orders' && (
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.35rem', borderBottom: '1px solid #000', paddingBottom: '0.2rem' }}>
                    REGISTRO DE ÓRDENES DE SERVICIO / TRABAJO:
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', border: '1px solid #000' }}>
                    <thead>
                      <tr style={{ background: '#e5e7eb' }}>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>N° Orden</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Fecha</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Cliente</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Proyecto</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'left' }}>Responsable</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>Informes</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right' }}>Monto ($)</th>
                        <th style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAnalyticsOrders.map((o) => (
                        <tr key={o.id}>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', fontWeight: 'bold' }}>{o.numeroOrden}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{o.fechaOrden}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{o.clientNombre}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{o.proyecto}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{o.responsableTecnico || '-'}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{o.sinInforme ? 0 : o.cantidadInformes || 1}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'right', fontWeight: 'bold' }}>${formatFixedNumber(parseFloat(o.montoTotal || o.costoTotal) || 0, 2)}</td>
                          <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'center' }}>{o.estado || 'En Proceso'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* BLOQUE DE FIRMAS OFICIALES UTP */}
              <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', textAlign: 'center', fontSize: '0.75rem' }}>
                <div>
                  <div style={{ borderBottom: '1px solid #000', marginBottom: '0.3rem', height: '35px' }}></div>
                  <div style={{ fontWeight: 'bold' }}>Licdo. Ricardo Montero</div>
                  <div style={{ color: '#4b5563' }}>Responsable Administrativo / Cotizador</div>
                </div>
                <div>
                  <div style={{ borderBottom: '1px solid #000', marginBottom: '0.3rem', height: '35px' }}></div>
                  <div style={{ fontWeight: 'bold' }}>Licdo. Juan Quiel</div>
                  <div style={{ color: '#4b5563' }}>Responsable Técnico (Metrología / Ensayo)</div>
                </div>
                <div>
                  <div style={{ borderBottom: '1px solid #000', marginBottom: '0.3rem', height: '35px' }}></div>
                  <div style={{ fontWeight: 'bold' }}>Ing. Amir Atencio</div>
                  <div style={{ color: '#4b5563' }}>Jefe de Laboratorio LSMCH - UTP</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: REGISTRAR / EDITAR CLIENTE ================= */}
      {showClientModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users color="var(--primary)" size={20} /> {editingClient ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
              </h3>
              <button onClick={() => setShowClientModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Nombre de la Empresa o Cliente *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Juan Pérez / Constructora Chiriquí, S.A."
                  value={clientFormData.nombreEmpresa}
                  onChange={(e) => {
                    const val = e.target.value;
                    const autoType = detectClientType(val, clientFormData.ruc, clientFormData.tipoCliente);
                    setClientFormData({
                      ...clientFormData,
                      nombreEmpresa: val,
                      tipoCliente: autoType,
                    });
                  }}
                />
              </div>

              <div>
                <label className="form-label">Número de RUC / CIP</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: 1556942-1-654892"
                  value={clientFormData.ruc}
                  onChange={(e) => setClientFormData({ ...clientFormData, ruc: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">D.V. (Dígito Verificador)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: 45"
                  value={clientFormData.dv}
                  onChange={(e) => setClientFormData({ ...clientFormData, dv: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Responsable del Proyecto</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Ing. Ricardo Montero"
                  value={clientFormData.responsableProyecto}
                  onChange={(e) => setClientFormData({ ...clientFormData, responsableProyecto: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Tipo de Cliente</label>
                <select
                  className="form-select"
                  value={clientFormData.tipoCliente}
                  onChange={(e) => setClientFormData({ ...clientFormData, tipoCliente: e.target.value })}
                >
                  <option value="Empresa Privada">Empresa Privada</option>
                  <option value="Gubernamental">Gubernamental (MOP / IDAAN / etc.)</option>
                  <option value="Particular">Particular / Independiente</option>
                </select>
              </div>

              <div>
                <label className="form-label">Contacto Principal</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Ing. Carlos Mendoza"
                  value={clientFormData.contactoNombre}
                  onChange={(e) => setClientFormData({ ...clientFormData, contactoNombre: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Cargo del Contacto</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Gerente de Proyecto"
                  value={clientFormData.cargo}
                  onChange={(e) => setClientFormData({ ...clientFormData, cargo: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Teléfono / Celular</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: +507 774-2580 / 6612-3456"
                  value={clientFormData.telefono}
                  onChange={(e) => setClientFormData({ ...clientFormData, telefono: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Correo Electrónico</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="ejemplo@empresa.com"
                  value={clientFormData.email}
                  onChange={(e) => setClientFormData({ ...clientFormData, email: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Dirección Física / Ubicación</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: David, Chiriquí, Vía Boquete Km 3"
                  value={clientFormData.direccion}
                  onChange={(e) => setClientFormData({ ...clientFormData, direccion: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Notas Adicionales</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Observaciones de facturación, exoneraciones o preferencias..."
                  value={clientFormData.notas}
                  onChange={(e) => setClientFormData({ ...clientFormData, notas: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowClientModal(false)} className="btn btn-secondary">Cancelar</button>
              <button onClick={handleSaveClient} className="btn btn-primary">
                Guardar Cliente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: FICHA TÉCNICA DEL CLIENTE SELECCIONADO ================= */}
      {selectedClientForView && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '850px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.8rem' }}>
              <div>
                <span className="badge badge-vigente" style={{ fontSize: '0.75rem', marginBottom: '0.3rem', display: 'inline-block' }}>
                  {selectedClientForView.tipoCliente}
                </span>
                <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Building2 color="var(--primary)" size={22} /> {selectedClientForView.nombreEmpresa}
                </h3>
              </div>
              <button onClick={() => setSelectedClientForView(null)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            {/* BARRA DE ACCIONES RÁPIDAS DEL CLIENTE */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  const clientToSet = selectedClientForView;
                  setSelectedClientForView(null);
                  setActiveTab('quotations');
                  setNewQuoteData({
                    clientId: clientToSet.id,
                    proyecto: '',
                    ubicacion: clientToSet.direccion || '',
                    movilizacionLugar: 'Boquete',
                    movilizacionMonto: 15,
                    viaticosMonto: 0,
                    cotizadoPor: 'Licdo. Ricardo Montero',
                    validezDias: 30,
                    itbmsAplica: false,
                    observaciones: 'El área donde se realizaran los estudios debe estar libre de escombros y limpio de malezas.',
                    items: [],
                  });
                  setShowQuoteModal(true);
                }}
                className="btn btn-primary"
                style={{ fontSize: '0.82rem' }}
              >
                <Plus size={15} /> Crear Cotización para este Cliente
              </button>

              {currentRole.canEdit && (
                <>
                  <button
                    onClick={() => {
                      const clientToEdit = selectedClientForView;
                      setSelectedClientForView(null);
                      handleOpenClientModal(clientToEdit);
                    }}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.82rem', color: 'var(--accent)' }}
                  >
                    <Edit3 size={15} /> Editar Datos del Cliente
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`¿Eliminar cliente "${selectedClientForView.nombreEmpresa}"?`)) {
                        deleteClient(selectedClientForView.id);
                        setSelectedClientForView(null);
                      }
                    }}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.82rem', color: '#ef4444' }}
                  >
                    <Trash2 size={15} /> Eliminar Cliente
                  </button>
                </>
              )}
            </div>

            {/* FICHA TÉCNICA EN GRID DE 2 COLUMNAS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: '8px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Código Cliente:</span>
                <strong style={{ fontFamily: 'monospace', color: 'var(--primary)' }}>{selectedClientForView.id}</strong>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>RUC / CIP & DV:</span>
                <strong style={{ fontFamily: 'monospace' }}>
                  {selectedClientForView.ruc || '#N/D'} {selectedClientForView.dv ? `DV: ${selectedClientForView.dv}` : ''}
                </strong>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Contacto Principal:</span>
                <strong>{selectedClientForView.contactoNombre || 'N/A'}</strong> ({selectedClientForView.cargo || 'Representante'})
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Responsable del Proyecto:</span>
                <strong style={{ color: 'var(--accent)' }}>{selectedClientForView.responsableProyecto || 'N/A'}</strong>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Teléfono / Celular:</span>
                <strong>{selectedClientForView.telefono || selectedClientForView.celular || 'N/A'}</strong>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Correo Electrónico:</span>
                <strong>{selectedClientForView.email || 'N/A'}</strong>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Dirección / Ubicación:</span>
                <strong>{selectedClientForView.direccion || 'N/A'}</strong>
              </div>

              {selectedClientForView.notas && (
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Notas / Observaciones:</span>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem' }}>{selectedClientForView.notas}</p>
                </div>
              )}
            </div>

            {/* HISTORIAL DE COTIZACIONES ASOCIADAS */}
            <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              📄 Historial de Cotizaciones Emitidas ({formatLabNumber(quotations.filter(q => q.clientId === selectedClientForView.id).length, 0)})
            </h4>
            <div style={{ overflowX: 'auto', marginBottom: '1.25rem' }}>
              <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                <thead>
                  <tr>
                    <th>N° Cotización</th>
                    <th>Proyecto</th>
                    <th>Fecha</th>
                    <th>Total ($)</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {quotations.filter(q => q.clientId === selectedClientForView.id).length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem' }}>
                        No hay cotizaciones emitidas para este cliente.
                      </td>
                    </tr>
                  ) : (
                    quotations.filter(q => q.clientId === selectedClientForView.id).map(q => (
                      <tr key={q.id}>
                        <td style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--primary)' }}>{q.numeroCotizacion}</td>
                        <td>{q.proyecto}</td>
                        <td>{q.fecha}</td>
                        <td style={{ fontWeight: 800, color: '#10b981', fontFamily: 'monospace' }}>${formatFixedNumber(parseFloat(q.total) || 0, 2)}</td>
                        <td><span className="badge badge-vigente" style={{ fontSize: '0.7rem' }}>{q.status}</span></td>
                        <td>
                          <button
                            onClick={() => {
                              setSelectedClientForView(null);
                              setSelectedQuoteForPrint(q);
                            }}
                            className="btn btn-secondary"
                            style={{ padding: '0.2rem 0.4rem', fontSize: '0.72rem' }}
                          >
                            <Printer size={12} /> Ver / Imprimir
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button onClick={() => setSelectedClientForView(null)} className="btn btn-secondary">
                Cerrar Ficha
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: AÑADIR / EDITAR ENSAYO DEL CATÁLOGO ================= */}
      {showServiceModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileSpreadsheet color="var(--primary)" size={20} /> {editingService ? 'Editar Ensayo' : 'Añadir Ensayo al Catálogo'}
              </h3>
              <button onClick={() => setShowServiceModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Código del Ensayo *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: ENS-SU-005"
                  value={serviceFormData.codigoEnsayo}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, codigoEnsayo: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Área / Tipo de Material *</label>
                <select
                  className="form-select"
                  value={serviceFormData.area}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, area: e.target.value })}
                >
                  {availableCatalogAreas.map((areaOpt) => (
                    <option key={areaOpt} value={areaOpt}>{areaOpt}</option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Nombre del Ensayo / Servicio *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Análisis Granulométrico por Tamizado"
                  value={serviceFormData.nombre}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, nombre: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Norma Principal (ASTM / COPANIT / ETG) *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: ASTM D698"
                  value={serviceFormData.norma}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, norma: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Norma Equivalente (AASHTO — opcional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: AASHTO T99 (dejar vacío si solo tiene una)"
                  value={serviceFormData.normaEquivalente || ''}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, normaEquivalente: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', background: 'var(--bg-input)', padding: '0.75rem', borderRadius: '8px' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '0.78rem' }}>Precio Base (1 ensayo) B/. *</label>
                  <LabNumberInput
                    canonical
                    placeholder="100,00"
                    value={serviceFormData.precioUnitario}
                    onChange={(value) => setServiceFormData({ ...serviceFormData, precioUnitario: value })}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.78rem' }}>Precio (2 a 4 ensayos) B/.</label>
                  <LabNumberInput
                    canonical
                    placeholder="Opcional"
                    value={serviceFormData.precio2a4 ?? ''}
                    onChange={(value) => setServiceFormData({ ...serviceFormData, precio2a4: value })}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.78rem' }}>Precio (5 o más ensayos) B/.</label>
                  <LabNumberInput
                    canonical
                    placeholder="Opcional"
                    value={serviceFormData.precio5oMas ?? ''}
                    onChange={(value) => setServiceFormData({ ...serviceFormData, precio5oMas: value })}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Tiempo Estimado de Entrega (Días)</label>
                <LabNumberInput
                  canonical integer
                  placeholder="3"
                  value={serviceFormData.tiempoEntregaDias}
                  onChange={(value) => setServiceFormData({ ...serviceFormData, tiempoEntregaDias: value })}
                />
              </div>

              <div>
                <label className="form-label">Cantidad de Muestra Requerida</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: 15 kg de muestra representativa"
                  value={serviceFormData.muestraRequerida}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, muestraRequerida: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Descripción Técnica del Servicio</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Detalles sobre el procedimiento de ensayo..."
                  value={serviceFormData.descripcion}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, descripcion: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowServiceModal(false)} className="btn btn-secondary">Cancelar</button>
              <button onClick={handleSaveService} className="btn btn-primary">
                Guardar Ensayo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREAR NUEVA COTIZACIÓN ================= */}
      {showQuoteModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '850px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Receipt color="var(--primary)" size={20} />
                {editingQuotation ? `Editar Cotización Oficial (${editingQuotation.numeroCotizacion})` : 'Crear Nueva Cotización Oficial (LSMCH)'}
              </h3>
              <button
                onClick={() => {
                  setShowQuoteModal(false);
                  setEditingQuotation(null);
                }}
                className="btn btn-secondary"
                style={{ padding: '0.3rem 0.6rem' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ position: 'relative' }}>
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Seleccionar Cliente *</span>
                  {newQuoteData.clientNombre && (
                    <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>
                      ✓ {newQuoteData.clientNombre}
                    </span>
                  )}
                </label>

                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Escribe para buscar (Nombre, RUC o Contacto)..."
                    value={clientSearchInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setClientSearchInput(val);
                      setShowClientDropdown(true);
                      if (newQuoteData.clientId && val !== newQuoteData.clientNombre) {
                        setNewQuoteData({
                          ...newQuoteData,
                          clientId: '',
                          clientNombre: '',
                          clientRuc: '',
                          clientDv: '',
                          clientContacto: '',
                          clientResponsable: '',
                          clientEmail: '',
                          clientTelefono: '',
                          clientDireccion: '',
                        });
                      }
                    }}
                    onFocus={() => setShowClientDropdown(true)}
                    style={{
                      paddingRight: newQuoteData.clientId ? '2.2rem' : '0.75rem',
                      borderColor: newQuoteData.clientId ? '#10b981' : 'var(--border-color)',
                      fontWeight: newQuoteData.clientId ? '600' : 'normal',
                    }}
                  />
                  {newQuoteData.clientId && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewQuoteData({
                          ...newQuoteData,
                          clientId: '',
                          clientNombre: '',
                          clientRuc: '',
                          clientDv: '',
                          clientContacto: '',
                          clientResponsable: '',
                          clientEmail: '',
                          clientTelefono: '',
                          clientDireccion: '',
                        });
                        setClientSearchInput('');
                        setShowClientDropdown(true);
                      }}
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '0.2rem',
                        fontSize: '0.85rem',
                      }}
                      title="Limpiar cliente seleccionado"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* DESPLEGABLE FLOTANTE DE BÚSQUEDA DE CLIENTES */}
                {showClientDropdown && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      zIndex: 1050,
                      background: 'var(--bg-card)',
                      border: '1.5px solid var(--accent)',
                      borderRadius: '6px',
                      maxHeight: '220px',
                      overflowY: 'auto',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
                      marginTop: '0.2rem',
                    }}
                  >
                    {filteredClientsForSelect.length === 0 ? (
                      <div style={{ padding: '0.75rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        No se encontraron clientes con "{clientSearchInput}".
                      </div>
                    ) : (
                      filteredClientsForSelect.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => {
                            setNewQuoteData({
                              ...newQuoteData,
                              clientId: c.id,
                              clientNombre: c.nombreEmpresa,
                              clientRuc: c.ruc || '#N/D',
                              clientDv: c.dv || '#N/D',
                              clientContacto: c.contactoNombre || '',
                              clientResponsable: c.responsableProyecto || c.contactoNombre || 'Responsable del proyecto',
                              clientEmail: c.email || '#N/D',
                              clientTelefono: c.telefono || c.celular || '#N/D',
                              clientDireccion: c.direccion || '#N/D',
                              ubicacion: c.direccion || newQuoteData.ubicacion,
                              itbmsAplica: false,
                            });
                            setClientSearchInput(c.nombreEmpresa);
                            setShowClientDropdown(false);
                          }}
                          style={{
                            padding: '0.55rem 0.75rem',
                            borderBottom: '1px solid var(--border-color)',
                            cursor: 'pointer',
                            transition: 'background 0.15s',
                            background: newQuoteData.clientId === c.id ? 'var(--bg-input)' : 'transparent',
                          }}
                          className="table-row-hover"
                        >
                          <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                            {c.nombreEmpresa}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.75rem', marginTop: '0.1rem' }}>
                            <span>RUC: {c.ruc || 'Sin RUC'}</span>
                            <span>Contacto: {c.contactoNombre || 'N/A'}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="form-label">Nombre del Proyecto / Obra *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Construcción de Residencia Unifamiliar"
                  value={newQuoteData.proyecto}
                  onChange={(e) => setNewQuoteData({ ...newQuoteData, proyecto: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Ubicación del Proyecto</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Casa 27, Palmira Arriba, Boquete Chiriquí"
                  value={newQuoteData.ubicacion}
                  onChange={(e) => setNewQuoteData({ ...newQuoteData, ubicacion: e.target.value })}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Lugar de Movilización</label>
                  <button
                    type="button"
                    onClick={() => setShowMobilizationModal(true)}
                    style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    📋 Tarifario Zonas
                  </button>
                </div>
                <select
                  className="form-select"
                  value={newQuoteData.movilizacionLugar}
                  onChange={(e) => {
                    const selectedLugar = e.target.value;
                    const foundItem = mobilizationZones.find((z) => z.lugar === selectedLugar);
                    setNewQuoteData({
                      ...newQuoteData,
                      movilizacionLugar: selectedLugar,
                      movilizacionMonto: foundItem ? foundItem.precio : newQuoteData.movilizacionMonto,
                    });
                  }}
                >
                  <option value="">-- Seleccionar de la Tabla de Movilización --</option>
                  {(mobilizationZones || []).map((item, idx) => (
                    <option key={item.id || idx} value={item.lugar}>
                      {item.zona} — {item.lugar} (B/.{formatFixedNumber(Number(item.precio), 2)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Monto Movilización (B/.)</label>
                <LabNumberInput
                  canonical
                  placeholder="15,00"
                  value={newQuoteData.movilizacionMonto}
                  onChange={(value) => setNewQuoteData({ ...newQuoteData, movilizacionMonto: value })}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Cotizado Por (Personal Autorizado)</label>
                  <button
                    type="button"
                    onClick={() => setShowManageQuotersModal(true)}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    title="Crear o administrar cotizadores autorizados"
                  >
                    + Gestionar
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <select
                    className="form-select"
                    style={{ flex: 1 }}
                    value={newQuoteData.cotizadoPor || ''}
                    onChange={(e) => setNewQuoteData({ ...newQuoteData, cotizadoPor: e.target.value })}
                  >
                    {quotersList.map((qName) => (
                      <option key={qName} value={qName}>{qName}</option>
                    ))}
                    {newQuoteData.cotizadoPor && !quotersList.includes(newQuoteData.cotizadoPor) && (
                      <option value={newQuoteData.cotizadoPor}>{newQuoteData.cotizadoPor}</option>
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowManageQuotersModal(true)}
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.65rem' }}
                    title="Agregar nuevo cotizador"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Tiempo de Entrega del Informe (Observaciones)</label>
                  <button
                    type="button"
                    onClick={() => setShowManageDeliveryTimesModal(true)}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    title="Crear o administrar períodos de entrega"
                  >
                    + Gestionar
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <select
                    className="form-select"
                    style={{ flex: 1 }}
                    value={newQuoteData.tiempoEntregaInforme || ''}
                    onChange={(e) => setNewQuoteData({ ...newQuoteData, tiempoEntregaInforme: e.target.value })}
                  >
                    {deliveryTimesList.map((period) => (
                      <option key={period} value={period}>{period}</option>
                    ))}
                    {newQuoteData.tiempoEntregaInforme && !deliveryTimesList.includes(newQuoteData.tiempoEntregaInforme) && (
                      <option value={newQuoteData.tiempoEntregaInforme}>{newQuoteData.tiempoEntregaInforme}</option>
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowManageDeliveryTimesModal(true)}
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.65rem' }}
                    title="Agregar nuevo período de entrega"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="form-label">Validez de la Cotización (Días)</label>
                <LabNumberInput
                  canonical integer
                  value={newQuoteData.validezDias}
                  onChange={(value) => setNewQuoteData({ ...newQuoteData, validezDias: value })}
                />
              </div>
            </div>

            {/* SECTOR DE ADICIÓN DE ÍTEMS: MODO CATÁLOGO / MODO PERSONALIZADO */}
            <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label className="form-label" style={{ fontWeight: 700, margin: 0 }}>
                  Añadir Ensayos o Inspecciones a la Cotización:
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setCustomItemMode(false)}
                    className={`btn ${!customItemMode ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                  >
                    Del Catálogo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomItemMode(true)}
                    className={`btn ${customItemMode ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                  >
                    + Personalizado (ej: Percolación)
                  </button>
                </div>
              </div>

              {!customItemMode ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <select
                      className="form-select"
                      style={{ flex: 1 }}
                      value={selectedServiceToAdd}
                      onChange={(e) => handleSelectServiceToAdd(e.target.value)}
                    >
                      <option value="">-- Buscar Ensayo del Catálogo ({formatLabNumber(servicesCatalog.length, 0)}) --</option>
                      {servicesCatalog.map((s) => {
                        const hasScale = Array.isArray(s.preciosEscala) && s.preciosEscala.length > 1;
                        return (
                          <option key={s.id} value={s.id}>
                            [{s.codigoEnsayo}] {s.nombre} — B/.{formatFixedNumber(parseFloat(s.precioUnitario) || 0, 2)}{hasScale ? ' (escala)' : ''} ({s.norma})
                          </option>
                        );
                      })}
                    </select>

                    <LabNumberInput
                      canonical integer
                      min="1"
                      style={{ width: '80px', textAlign: 'center' }}
                      placeholder="Cant."
                      value={itemQuantityInput}
                      onChange={(value) => setItemQuantityInput(value)}
                    />

                    <button onClick={handleAddItemToQuote} className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                      <Plus size={16} /> Añadir
                    </button>
                  </div>

                  {selectedServiceToAdd && (() => {
                    const srv = servicesCatalog.find((s) => s.id === selectedServiceToAdd);
                    if (!srv) return null;
                    const normOpts = getServiceNormOptions(srv);
                    const qty = Math.max(1, parseInt(itemQuantityInput, 10) || 1);
                    const { unitPrice, tierLabel, hasTiers } = resolveServicePricing(srv, qty);
                    return (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.75rem',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '8px',
                          padding: '0.55rem 0.75rem',
                          fontSize: '0.8rem',
                        }}
                      >
                        {normOpts.length > 1 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Norma a cotizar:</span>
                            <select
                              className="form-select"
                              style={{ width: 'auto', padding: '0.25rem 0.55rem', fontSize: '0.78rem' }}
                              value={selectedNormToAdd}
                              onChange={(e) => setSelectedNormToAdd(e.target.value)}
                            >
                              {normOpts.map((n) => (
                                <option key={n} value={n}>{n}</option>
                              ))}
                              <option value={normOpts.join(' / ')}>Ambas ({normOpts.join(' / ')})</option>
                            </select>
                          </div>
                        )}

                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                          {hasTiers && srv.preciosEscala.map((t, tIdx) => {
                            const isActive = qty >= (t.min || 1) && (t.max === null || t.max === undefined || qty <= t.max);
                            return (
                              <span
                                key={tIdx}
                                style={{
                                  fontSize: '0.72rem',
                                  fontFamily: 'monospace',
                                  fontWeight: isActive ? 800 : 500,
                                  padding: '0.15rem 0.45rem',
                                  borderRadius: '5px',
                                  background: isActive ? 'rgba(16, 185, 129, 0.18)' : 'var(--bg-input)',
                                  color: isActive ? '#047857' : 'var(--text-secondary)',
                                  border: `1px solid ${isActive ? '#10b981' : 'var(--border-color)'}`,
                                }}
                              >
                                {t.etiqueta}: B/.{formatFixedNumber(parseFloat(t.precio), 2)}
                              </span>
                            );
                          })}
                          <span style={{ fontWeight: 700, color: '#047857', fontFamily: 'monospace' }}>
                            → Aplicado ({tierLabel}): B/.{formatFixedNumber(unitPrice, 2)} × {formatLabNumber(qty, 0)} = B/.{formatFixedNumber(unitPrice * qty, 2)}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.75rem', alignItems: 'end' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Norma/Método</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: No normada"
                      value={customItemData.norma}
                      onChange={(e) => setCustomItemData({ ...customItemData, norma: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Muestra/Ítems</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: Suelo"
                      value={customItemData.muestra}
                      onChange={(e) => setCustomItemData({ ...customItemData, muestra: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Descripción del Ensayo / Inspección *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: Prueba de percolación ( 2 hoyos)"
                      value={customItemData.descripcion}
                      onChange={(e) => setCustomItemData({ ...customItemData, descripcion: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Cantidad</label>
                    <LabNumberInput
                      canonical integer
                      min="1"
                      value={customItemData.cantidad}
                      onChange={(value) => setCustomItemData({ ...customItemData, cantidad: value })}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Precio Unitario (B/.)</label>
                    <LabNumberInput
                      canonical
                      placeholder="100,00"
                      value={customItemData.precioUnitario}
                      onChange={(value) => setCustomItemData({ ...customItemData, precioUnitario: value })}
                    />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <button onClick={handleAddCustomItemToQuote} className="btn btn-primary" style={{ width: '100%' }}>
                      <Plus size={16} /> Añadir Ítem Personalizado
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* TABLA DE ÍTEMS EN LA COTIZACIÓN EN CONSTRUCCIÓN */}
            <div style={{ overflowX: 'auto', marginBottom: '1.25rem' }}>
              <table className="custom-table" style={{ fontSize: '0.82rem' }}>
                <thead>
                  <tr>
                    <th>Norma / Método</th>
                    <th>Muestra / Ítem</th>
                    <th>Descripción del Ensayo</th>
                    <th>Cant.</th>
                    <th>Precio U. (B/.)</th>
                    <th>Subtotal (B/.)</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {newQuoteData.items.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
                        No ha añadido ningún ensayo a la cotización.
                      </td>
                    </tr>
                  ) : (
                    newQuoteData.items.map((it, idx) => {
                      const matchedSrv = servicesCatalog.find((s) => s.id === it.serviceId);
                      const normOptions =
                        Array.isArray(it.normasDisponibles) && it.normasDisponibles.length > 1
                          ? it.normasDisponibles
                          : matchedSrv
                            ? getServiceNormOptions(matchedSrv)
                            : [];
                      return (
                        <tr key={idx}>
                          <td style={{ fontWeight: 600, fontSize: '0.78rem' }}>
                            {normOptions.length > 1 ? (
                              <select
                                className="form-select"
                                style={{ padding: '0.2rem 0.35rem', fontSize: '0.75rem', minWidth: '140px' }}
                                value={it.norma || normOptions[0]}
                                onChange={(e) => handleUpdateQuoteItemNorm(idx, e.target.value)}
                              >
                                {normOptions.map((n) => (
                                  <option key={n} value={n}>{n}</option>
                                ))}
                                <option value={normOptions.join(' / ')}>Ambas ({normOptions.join(' / ')})</option>
                              </select>
                            ) : (
                              it.norma || 'No normada'
                            )}
                          </td>
                          <td style={{ fontSize: '0.78rem' }}>{it.muestra || 'Suelo'}</td>
                          <td style={{ fontWeight: 600 }}>{it.descripcion || it.nombre}</td>
                          <td style={{ textAlign: 'center', fontWeight: 700 }}>
                            <LabNumberInput
                              canonical integer
                              min="1"
                              style={{ width: '64px', textAlign: 'center', padding: '0.2rem 0.3rem', fontSize: '0.8rem', fontWeight: 700 }}
                              value={it.cantidad}
                              onChange={(value) => handleUpdateQuoteItemQuantity(idx, value)}
                            />
                          </td>
                          <td style={{ fontFamily: 'monospace' }}>
                            <div>B/.{formatFixedNumber(parseFloat(it.precioUnitario) || 0, 2)}</div>
                            {it.etiquetaTarifa && it.etiquetaTarifa !== 'Tarifa única' && (
                              <span style={{ fontSize: '0.67rem', color: '#047857', fontWeight: 700 }}>
                                {it.etiquetaTarifa}
                              </span>
                            )}
                          </td>
                          <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>B/.{formatFixedNumber(parseFloat(it.subtotal) || 0, 2)}</td>
                          <td>
                            <button
                              onClick={() => handleRemoveQuoteItem(idx)}
                              className="btn btn-secondary"
                              style={{ padding: '0.2rem 0.4rem', color: '#ef4444' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* DESGLOSE DE CÁLCULO FINAL */}
            {newQuoteData.items.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.25rem' }}>
                <div style={{ width: '320px', background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.88rem' }}>
                  {(() => {
                    const { subtotal, movilizacionMonto, viaticosMonto, total } = calculateQuoteTotals(
                      newQuoteData.items,
                      false,
                      newQuoteData.movilizacionMonto,
                      newQuoteData.viaticosMonto
                    );
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>Subtotal Ensayos:</span>
                          <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>B/.{formatFixedNumber(subtotal, 2)}</span>
                        </div>
                        {movilizacionMonto > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Movilización ({newQuoteData.movilizacionLugar || 'Lugar'}):</span>
                            <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>B/.{formatFixedNumber(movilizacionMonto, 2)}</span>
                          </div>
                        )}
                        {viaticosMonto > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Viáticos del Personal:</span>
                            <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>B/.{formatFixedNumber(viaticosMonto, 2)}</span>
                          </div>
                        )}
                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.4rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', color: '#10b981', fontWeight: 800 }}>
                          <span>TOTAL B/.:</span>
                          <span style={{ fontFamily: 'monospace' }}>B/.{formatFixedNumber(total, 2)}</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            <div>
              <label className="form-label">Notas e Instrucciones del Sitio / Terreno</label>
              <textarea
                className="form-input"
                rows={2}
                value={newQuoteData.observaciones}
                onChange={(e) => setNewQuoteData({ ...newQuoteData, observaciones: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
              <button
                onClick={() => {
                  setShowQuoteModal(false);
                  setEditingQuotation(null);
                }}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button onClick={handleSaveNewQuotation} className="btn btn-primary">
                {editingQuotation ? 'Guardar Cambios de Cotización' : 'Guardar y Emitir Cotización'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL / VISTA DE IMPRESIÓN OFICIAL DE COTIZACIÓN (RA-LSMCH-002 Revisión 05) ================= */}
      {selectedQuoteForPrint && (
        <div className="modal-overlay print-modal">
          <div className="modal-content" style={{ maxWidth: '900px', background: '#ffffff', color: '#000000', padding: '2rem' }}>
            <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>Vista Preliminar de Impresión — Cotización RA-LSMCH-002 (Revisión 05)</h3>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => window.print()}
                    className="btn btn-primary"
                    style={{ background: 'linear-gradient(135deg, #0284c7, #0369a1)', color: '#fff', padding: '0.55rem 1rem' }}
                    title="Imprimir documento físico en impresora"
                  >
                    <Printer size={16} /> Imprimir Cotización
                  </button>
                  <button
                    onClick={() => {
                      const originalTitle = document.title;
                      const qNum = selectedQuoteForPrint.numeroCotizacion || selectedQuoteForPrint.numeroCorto || '093';
                      const cName = (selectedQuoteForPrint.clientNombre || 'Cliente').replace(/[^a-zA-Z0-9]/g, '_');
                      document.title = `Cotizacion_LSMCH_${qNum}_${cName}`;
                      window.print();
                      setTimeout(() => {
                        document.title = originalTitle;
                      }, 1200);
                    }}
                    className="btn btn-primary"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', padding: '0.55rem 1rem' }}
                    title="Guardar documento en formato PDF"
                  >
                    <FileText size={16} /> Guardar en PDF
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`¿Convertir la Cotización ${selectedQuoteForPrint.numeroCotizacion} en una nueva Orden de Servicio con el correlativo consecutivo del registro?`)) {
                        const newOrd = convertQuotationToServiceOrder(selectedQuoteForPrint.id);
                        if (newOrd) {
                          setSelectedQuoteForPrint(null);
                          setSelectedOrderForPrint(newOrd);
                          setActiveTab('orders');
                        }
                      }
                    }}
                    className="btn btn-primary"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: '#fff', padding: '0.55rem 1rem' }}
                    title="Generar Orden de Servicio consecutiva oficial"
                  >
                    <Check size={16} /> Convertir a Orden de Servicio
                  </button>
                  <button onClick={() => setSelectedQuoteForPrint(null)} className="btn btn-secondary" style={{ padding: '0.55rem 1rem' }}>
                    Cerrar
                  </button>
                </div>
              </div>

              {/* BARRA DE EDICIÓN RÁPIDA DE TIEMPO DE ENTREGA Y NOTAS */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '0.75rem', background: '#f8fafc', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.2rem' }}>
                    ⏱ Tiempo Entrega Informe (Punto 7):
                  </label>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <select
                      className="form-select"
                      style={{ flex: 1, fontSize: '0.8rem', padding: '0.3rem 0.5rem' }}
                      value={selectedQuoteForPrint.tiempoEntregaInforme || '5 a 7 días hábiles'}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedQuoteForPrint({ ...selectedQuoteForPrint, tiempoEntregaInforme: val });
                        updateQuotation(selectedQuoteForPrint.id, { tiempoEntregaInforme: val });
                      }}
                    >
                      {deliveryTimesList.map((period) => (
                        <option key={period} value={period}>{period}</option>
                      ))}
                      {selectedQuoteForPrint.tiempoEntregaInforme &&
                        !deliveryTimesList.includes(selectedQuoteForPrint.tiempoEntregaInforme) && (
                          <option value={selectedQuoteForPrint.tiempoEntregaInforme}>
                            {selectedQuoteForPrint.tiempoEntregaInforme}
                          </option>
                        )}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowManageDeliveryTimesModal(true)}
                      className="btn btn-secondary"
                      style={{ padding: '0.25rem 0.45rem' }}
                      title="Crear o gestionar períodos de entrega"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.2rem' }}>
                    📝 Notas del Trabajo / Sitio:
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '0.3rem 0.5rem' }}
                    value={selectedQuoteForPrint.observaciones || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedQuoteForPrint({ ...selectedQuoteForPrint, observaciones: val });
                      updateQuotation(selectedQuoteForPrint.id, { observaciones: val });
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.2rem' }}>
                    👤 Cotizado Por:
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '0.3rem 0.5rem' }}
                    value={selectedQuoteForPrint.cotizadoPor || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedQuoteForPrint({ ...selectedQuoteForPrint, cotizadoPor: val });
                      updateQuotation(selectedQuoteForPrint.id, { cotizadoPor: val });
                    }}
                  />
                </div>
              </div>
            </div>

            {/* FORMATO OFICIAL IMPRESO UTP RA-LSMCH-002 REVISIÓN 05 (AJUSTADO A 1 PÁGINA CARTA 8.5 x 11") */}
            <div className="print-page" style={{ color: '#000', fontFamily: 'Arial, sans-serif' }}>
              {/* ENCABEZADO UTP LSMCH */}
              <OfficialPrintHeader
                code="RA-LSMCH-002"
                revision="Revisión 05"
                customCenterLines={[
                  { text: 'UNIVERSIDAD TECNOLÓGICA DE PANAMÁ', bold: true, fontSize: '14px' },
                  { text: 'RUC. 8-NT-1-12515   DV: 59', bold: true, fontSize: '14px' },
                  { text: 'CENTRO REGIONAL DE CHIRIQUÍ', bold: false, fontSize: '14px' },
                  { text: 'LABORATORIO DE SUELOS Y MATERIALES', bold: false, fontSize: '14px' },
                ]}
                marginBottom="0.25rem"
              />

              {/* LÍNEA DE COTIZACIÓN No. Y FECHA */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', margin: '0.25rem 0 0.4rem 0', fontFamily: 'Arial, sans-serif' }}>
                {/* LADO IZQUIERDO: COTIZACIÓN No. LSMCH - [093][2026] */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.3rem' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '0.9rem', lineHeight: '24px' }}>
                    COTIZACIÓN No. LSMCH - 
                  </span>
                  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ display: 'flex', border: '1px solid #000', background: '#fff' }}>
                      <div style={{ borderRight: '1px solid #000', padding: '0.05rem 0.4rem', fontWeight: 'bold', fontSize: '0.85rem', minWidth: '36px', textAlign: 'center' }}>
                        {selectedQuoteForPrint.numeroCorto || selectedQuoteForPrint.numeroCotizacion?.split('-').pop() || '093'}
                      </div>
                      <div style={{ padding: '0.05rem 0.4rem', fontWeight: 'bold', fontSize: '0.85rem', minWidth: '45px', textAlign: 'center' }}>
                        {selectedQuoteForPrint.anio || (selectedQuoteForPrint.fecha ? selectedQuoteForPrint.fecha.split('-')[0] : new Date().getFullYear())}
                      </div>
                    </div>
                    <div style={{ display: 'flex', width: '100%', fontSize: '0.68rem', color: '#000', marginTop: '0.05rem' }}>
                      <div style={{ width: '50%', textAlign: 'center' }}>Núm.</div>
                      <div style={{ width: '50%', textAlign: 'center' }}>Año</div>
                    </div>
                  </div>
                </div>

                {/* LADO DERECHO: Fecha: [2026-09-23] */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.3rem' }}>
                  <span style={{ fontWeight: 'normal', fontSize: '0.9rem', lineHeight: '24px' }}>
                    Fecha:
                  </span>
                  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ border: '1px solid #000', padding: '0.05rem 0.6rem', fontWeight: 'bold', fontSize: '0.85rem', textAlign: 'center', minWidth: '95px', background: '#fff' }}>
                      {selectedQuoteForPrint.fecha}
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#000', marginTop: '0.05rem', textAlign: 'center' }}>
                      Año/mes/día
                    </span>
                  </div>
                </div>
              </div>

              {/* DATOS DEL CLIENTE Y PROYECTO */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.2px solid #000', marginBottom: '0.4rem', fontSize: '0.73rem' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '38%', background: '#f8fafc', verticalAlign: 'top' }}>
                      <strong>Nombre del Cliente:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.clientNombre}</div>
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '36%', background: '#f8fafc', verticalAlign: 'top' }}>
                      <strong>Dirección:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.clientDireccion || '#N/D'}</div>
                    </td>
                    <td colSpan="2" style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '26%', background: '#f8fafc', verticalAlign: 'top' }}>
                      <strong>Teléfono:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.clientTelefono || '#N/D'}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '38%', verticalAlign: 'top' }}>
                      <strong>Correo electrónico:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.clientEmail || '#N/D'}</div>
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '36%', verticalAlign: 'top' }}>
                      <strong>Responsable del proyecto:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.clientResponsable || 'Responsable del proyecto'}</div>
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '17%', verticalAlign: 'top' }}>
                      <strong>Número de RUC:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.clientRuc || '#N/D'}</div>
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '9%', textAlign: 'center', verticalAlign: 'top' }}>
                      <strong>D.V.:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.clientDv || '#N/D'}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan="2" style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '74%', verticalAlign: 'top' }}>
                      <strong>Proyecto:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.proyecto}</div>
                    </td>
                    <td colSpan="2" style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', width: '26%', verticalAlign: 'top' }}>
                      <strong>Ubicación:</strong>
                      <div style={{ marginTop: '0.1rem' }}>{selectedQuoteForPrint.ubicacion || 'Casa 27, Palmira Arriba, Boquete Chiriquí'}</div>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* TABLA DE ÍTEMS Y ENSAYOS */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.2px solid #000', marginBottom: '0.4rem', fontSize: '0.73rem', textAlign: 'center' }}>
                <thead>
                  <tr style={{ background: '#e2e8f0', fontWeight: 'bold' }}>
                    <th style={{ border: '1px solid #000', padding: '0.3rem', width: '15%' }}>Norma/ Método</th>
                    <th style={{ border: '1px solid #000', padding: '0.3rem', width: '14%' }}>Muestra/ Ítems</th>
                    <th style={{ border: '1px solid #000', padding: '0.3rem', width: '9%' }}>Cantidad</th>
                    <th style={{ border: '1px solid #000', padding: '0.3rem', width: '42%' }}>Descripción del Ensayo o Inspección</th>
                    <th style={{ border: '1px solid #000', padding: '0.3rem', width: '10%' }}>Precio Unitario (B/.)</th>
                    <th style={{ border: '1px solid #000', padding: '0.3rem', width: '10%' }}>Total (B/.)</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedQuoteForPrint.items || []).map((it, idx) => (
                    <tr key={idx}>
                      <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{it.norma || 'No normada'}</td>
                      <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{it.muestra || 'Suelo'}</td>
                      <td style={{ border: '1px solid #000', padding: '0.25rem', fontWeight: 'bold' }}>{formatLabNumber(it.cantidad, 0)}</td>
                      <td style={{ border: '1px solid #000', padding: '0.25rem', textAlign: 'left' }}>{it.descripcion || it.nombre}</td>
                      <td style={{ border: '1px solid #000', padding: '0.25rem' }}>{formatFixedNumber(parseFloat(it.precioUnitario) || 0, 2)}</td>
                      <td style={{ border: '1px solid #000', padding: '0.25rem', fontWeight: 'bold' }}>{formatFixedNumber(parseFloat(it.subtotal) || 0, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* MATRIZ DE DESGLOSE DE SUBTOTAL Y SERVICIOS ADICIONALES */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.2px solid #000', marginBottom: '0.4rem', fontSize: '0.73rem' }}>
                <tbody>
                  <tr>
                    <td colSpan="3" style={{ border: '1px solid #000', textAlign: 'right', padding: '0.25rem 0.5rem', fontWeight: 'bold', background: '#f8fafc' }}>
                      SUB-TOTAL B/.
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', textAlign: 'center', fontWeight: 'bold', width: '15%', background: '#f8fafc', fontFamily: 'monospace' }}>
                      {formatFixedNumber(parseFloat(selectedQuoteForPrint.subtotal) || 0, 2)}
                    </td>
                  </tr>
                  <tr>
                    <td rowSpan="2" style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', fontWeight: 'bold', width: '22%', verticalAlign: 'middle', textAlign: 'center', background: '#fff' }}>
                      Servicios Adicionales -
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', fontWeight: 'bold', width: '38%' }}>
                      Movilización - Lugar:
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', textAlign: 'center', width: '25%' }}>
                      {selectedQuoteForPrint.movilizacionLugar || 'Boquete'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', textAlign: 'center', fontWeight: 'bold', width: '15%', fontFamily: 'monospace' }}>
                      {formatFixedNumber(Number(selectedQuoteForPrint.movilizacionMonto) || 0, 2)}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', fontWeight: 'bold' }}>
                      Viáticos del Personal
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', textAlign: 'center', color: '#475569' }}>
                      {selectedQuoteForPrint.viaticosMonto ? 'Según distancia / tiempo' : '--'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', textAlign: 'center', fontWeight: 'bold', width: '15%', fontFamily: 'monospace' }}>
                      {formatFixedNumber(Number(selectedQuoteForPrint.viaticosMonto) || 0, 2)}
                    </td>
                  </tr>
                  <tr style={{ background: '#f1f5f9' }}>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', fontWeight: 'bold' }}>
                      Cotizado por:
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem' }}>
                      {selectedQuoteForPrint.cotizadoPor || 'Licdo. Ricardo Montero'}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', fontWeight: 'bold', textAlign: 'right' }}>
                      TOTAL B/.
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.25rem 0.5rem', textAlign: 'center', fontWeight: 'bold', fontSize: '0.85rem', color: '#047857', fontFamily: 'monospace', width: '15%' }}>
                      {formatFixedNumber(parseFloat(selectedQuoteForPrint.total) || 0, 2)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* BLOQUE DE NOTAS DEL ESTUDIO */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.2px solid #000', marginBottom: '0.4rem', fontSize: '0.70rem' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '15%', border: '1px solid #000', padding: '0.25rem 0.4rem', fontWeight: 'bold', verticalAlign: 'top', textAlign: 'center', background: '#f8fafc' }}>
                      Notas:
                    </td>
                    <td style={{ width: '85%', border: '1px solid #000', padding: '0.25rem 0.4rem' }}>
                      {selectedQuoteForPrint.observaciones}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* SECCIÓN DE FIRMAS (CON ESPACIO AMPLIO PARA FIRMA Y SELLO) */}
              <div style={{ display: 'flex', justifyContent: 'space-around', margin: '3.2rem 0 1.2rem 0', fontSize: '0.72rem', textAlign: 'center' }}>
                <div>
                  <div style={{ borderBottom: '1px solid #000', width: '200px', marginBottom: '0.2rem' }} />
                  <div><strong>Nombre</strong></div>
                  <div><strong>Jefe de Laboratorio o Personal Autorizado</strong></div>
                </div>
                <div>
                  <div style={{ borderBottom: '1px solid #000', width: '200px', marginBottom: '0.2rem' }} />
                  <div><strong>Nombre y Firma del Cliente</strong></div>
                  <div>Fecha:____________________</div>
                </div>
              </div>

              {/* OBSERVACIONES OFICIALES 1 A 10 */}
              <div style={{ borderTop: '1px solid #000', paddingTop: '0.3rem', fontSize: '0.60rem', color: '#1e293b', lineHeight: '1.18' }}>
                <strong>Observaciones:</strong>
                <ol style={{ margin: '0.15rem 0 0.3rem 1.1rem', padding: 0 }}>
                  <li>Este Documento NO es Válido para pagar.</li>
                  <li>Para confirmar la aceptación de esta cotización, firmar al final de este documento y devolverlo mediante correo electrónico al laboratorio.</li>
                  <li>Una vez apruebe esta Cotización, deberá facilitar un comprobante que permita verificar el RUC y DV para elaborar la Orden de Servicio en el laboratorio.</li>
                  <li>Con la Orden de Servicio, El laboratorio (LSMCH) procederá a generar la Factura para que realice el pago.</li>
                  <li>Fecha de inicio de los trabajos: a convenir. Se programará una vez que el cliente haya efectuado el pago del 100% de la totalidad de su factura.</li>
                  <li>Formas de Pago: Efectivo, cheque certificado, sistema automático de transferencia de fondos (ACH), deposito bancario.
                    <div style={{ marginLeft: '0.8rem', marginTop: '0.05rem' }}>
                      ♦ El pago por ACH o deposito bancario se realiza a la <strong>Cuenta Corriente del Banco Nacional de Panamá No. 01000061990</strong> a nombre de <strong>UNIVERSIDAD TECNOLÓGICA DE PANAMÁ</strong>. Es necesario contactarse antes con el Laboratorio para la emisión de la FACTURA, de manera que sea su referencia. Una vez lo haya realizado contacte al Laboratorio y envíe la constancia del pago para su conocimiento.
                    </div>
                  </li>
                  <li>Tiempo de entrega del informe: <strong>{selectedQuoteForPrint.tiempoEntregaInforme || '5 a 7 días hábiles'}</strong> después de realizados los trabajos (Ampliar si es necesario).</li>
                  <li>De requerir informes adicionales se aplicará un cargo de B/. 15.00 por informe adicional que tenga hasta un total de 10 páginas, cada página adicional tendrá un costo de B/. 1.00.
                    <div style={{ marginLeft: '0.8rem', marginTop: '0.05rem' }}>
                      ♦ <strong>Informes adicionales previos a la culminación del trabajo:</strong> son informes que se pueden emitir por etapas, y cuyos resultados forman parte del informe final. El cliente debe pedirlo al Laboratorio al momento de abrir la solicitud del trabajo.
                    </div>
                    <div style={{ marginLeft: '0.8rem', marginTop: '0.05rem' }}>
                      ♦ <strong>Informes adicionales posteriores a la culminación del trabajo:</strong> son informes finales que el cliente requiera, sustentando los motivos, por ejemplo, duplicados o fiel copia del original, el cliente lo solicitará por escrito al Laboratorio.
                    </div>
                    <div style={{ marginLeft: '0.8rem', marginTop: '0.05rem' }}>
                      ♦ De requerir una copia digital del informe, este tendrá un costo adicional de B/. 15.00, previa autorización de Dirección.
                    </div>
                  </li>
                  <li>Los informes son impresos y deberán ser retirados por el cliente en las oficinas del Laboratorio. Debe presentar recibo de pago.</li>
                  <li>Esta cotización expira en 30 días.</li>
                </ol>
              </div>

              {/* PIE DE PÁGINA UTP */}
              <div style={{ borderTop: '1.2px solid #000', paddingTop: '0.2rem', marginTop: '0.25rem', textAlign: 'center', fontSize: '0.58rem', color: '#000', fontWeight: 'bold' }}>
                Universidad Tecnológica de Panamá, Centro Regional de Chiriquí, Avenida 6a Oeste, entre calle J y K Sur, Urbanización Lassonde, Laboratorio de Suelos y Materiales, Teléfonos: 728-3807 EXT. 1426 / E-mail: lsmch@utp.ac.pa
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL / VISTA DE IMPRESIÓN DEL REGISTRO CONSECUTIVO (CONTROL DE COTIZACIONES RA-LSMCH-001 REVISIÓN 03) ================= */}
      {showQuoteControlPrintModal && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '1050px', width: '95%', maxHeight: '92vh', overflowY: 'auto', background: '#fff', color: '#000', borderRadius: '8px', padding: '1.25rem' }}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Printer size={20} color="#1e3a8a" />
                Vista Preliminar de Impresión — Control de Cotizaciones (RA-LSMCH-001 Revisión 03)
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => window.print()}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#1e3a8a', borderColor: '#1e3a8a' }}
                >
                  <Printer size={16} /> Imprimir / PDF
                </button>
                <button
                  onClick={() => setShowQuoteControlPrintModal(false)}
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.75rem' }}
                >
                  ✕ Cerrar
                </button>
              </div>
            </div>

            {/* FORMATO IMPRESO OFICIAL DE CONTROL DE COTIZACIONES (RA-LSMCH-001 REVISIÓN 03) */}
            <div className="print-page" style={{ color: '#000', fontFamily: 'Arial, sans-serif', padding: '0.25rem' }}>
              {/* ENCABEZADO OFICIAL RA-LSMCH-001 REVISIÓN 03 */}
              <OfficialPrintHeader
                code="RA-LSMCH-001"
                revision="Revisión 03"
                title="CONTROL DE COTIZACIONES"
                marginBottom="0.5rem"
              />

              {/* TABLA CONSECUTIVA DE COTIZACIONES */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', textTransform: 'uppercase', fontSize: '0.68rem', textAlign: 'center' }}>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '15%' }}>N° Cotización</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '17%' }}>Cliente</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '15%' }}>Responsable (Cliente)</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '18%' }}>Proyecto / Obra</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '13%' }}>Cotizado Por</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '8%' }}>Fecha</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '8%', textAlign: 'right' }}>Total ($)</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '6%' }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {(quotations || []).length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ border: '1px solid #000', textAlign: 'center', padding: '1rem', color: '#64748b' }}>
                        No hay cotizaciones registradas en el control consecutivo.
                      </td>
                    </tr>
                  ) : (
                    (quotations || []).map((q) => (
                      <tr key={q.id}>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center', fontWeight: 'bold', fontFamily: 'monospace' }}>
                          {q.numeroCotizacion}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem' }}>
                          {q.clientNombre}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem' }}>
                          {q.clientResponsable || q.clientContacto || q.responsableProyecto || 'N/A'}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem' }}>
                          {q.proyecto}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem' }}>
                          {q.cotizadoPor || q.creadoPor || 'N/A'}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>
                          {q.fecha}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 'bold' }}>
                          ${formatFixedNumber(parseFloat(q.total) || 0, 2)}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center', fontWeight: 'bold', fontSize: '0.7rem' }}>
                          {q.status}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#f8fafc', fontWeight: 'bold' }}>
                    <td colSpan="6" style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'right' }}>
                      TOTAL DE COTIZACIONES REGISTRADAS: {formatLabNumber((quotations || []).length, 0)} &nbsp;|&nbsp; MONTO TOTAL ACUMULADO:
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '0.85rem', color: '#047857' }}>
                      ${formatFixedNumber((quotations || []).reduce((acc, q) => acc + (parseFloat(q.total) || 0), 0), 2)}
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.4rem' }}></td>
                  </tr>
                </tfoot>
              </table>

              {/* FIRMAS DE CONTROL Y REVISIÓN */}
              <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ borderBottom: '1px solid #000', width: '70%', margin: '0 auto 0.3rem auto' }}></div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Elaborado Por</div>
                  <div style={{ fontSize: '0.68rem', color: '#475569' }}>Personal Administrativo LSMCH</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ borderBottom: '1px solid #000', width: '70%', margin: '0 auto 0.3rem auto' }}></div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Aprobado Por</div>
                  <div style={{ fontSize: '0.68rem', color: '#475569' }}>Director / Jefatura LSMCH UTP</div>
                </div>
              </div>

              {/* PIE DE PÁGINA UTP */}
              <div style={{ borderTop: '1.2px solid #000', paddingTop: '0.2rem', marginTop: '1.5rem', textAlign: 'center', fontSize: '0.58rem', color: '#000', fontWeight: 'bold' }}>
                Universidad Tecnológica de Panamá, Centro Regional de Chiriquí, Avenida 6a Oeste, entre calle J y K Sur, Urbanización Lassonde, Laboratorio de Suelos y Materiales, Teléfonos: 728-3807 EXT. 1426 / E-mail: lsmch@utp.ac.pa
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: GESTIONAR LISTADO DE RESPONSABLES DE SOLICITUDES ================= */}
      {showAddResponsibleModal && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '520px', width: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={18} color="var(--primary)" />
                Listado de Responsables de Solicitudes
              </h3>
              <button onClick={() => setShowAddResponsibleModal(false)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }}>✕</button>
            </div>
            
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 0, marginBottom: '1rem' }}>
              Añada o administre el listado de personal responsable de solicitudes. Estas opciones estarán disponibles al crear o editar Órdenes de Servicio.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Nombre del nuevo responsable (ej: Ing. María Pérez)"
                value={newResponsibleInput}
                onChange={(e) => setNewResponsibleInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddRequestResponsible(newResponsibleInput);
                    setNewResponsibleInput('');
                  }
                }}
              />
              <button
                onClick={() => {
                  handleAddRequestResponsible(newResponsibleInput);
                  setNewResponsibleInput('');
                }}
                className="btn btn-primary"
                style={{ whiteSpace: 'nowrap' }}
              >
                <Plus size={16} /> Añadir
              </button>
            </div>

            <div style={{ maxHeight: '260px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
              {requestResponsiblesList.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No hay responsables registrados.
                </div>
              ) : (
                requestResponsiblesList.map((resp, index) => (
                  <div key={index} style={{ padding: '0.55rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', background: index % 2 === 0 ? 'var(--bg-input)' : 'transparent' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{resp}</span>
                    <button
                      onClick={() => {
                        const updated = requestResponsiblesList.filter((_, i) => i !== index);
                        setRequestResponsiblesList(updated);
                        try {
                          localStorage.setItem('lsmch_request_responsibles', JSON.stringify(updated));
                        } catch (e) {}
                      }}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}
                      title="Eliminar responsable del listado"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
            
            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button onClick={() => setShowAddResponsibleModal(false)} className="btn btn-primary">
                Aceptar / Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: GESTIONAR COTIZADORES AUTORIZADOS ================= */}
      {showManageQuotersModal && (
        <div className="modal-overlay" style={{ zIndex: 1200 }}>
          <div className="modal-content" style={{ maxWidth: '520px', width: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={18} color="var(--primary)" />
                Cotizadores (Personal Autorizado)
              </h3>
              <button onClick={() => setShowManageQuotersModal(false)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }}>✕</button>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 0, marginBottom: '1rem' }}>
              Registre o administre el personal autorizado para emitir cotizaciones en el LSMCH.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Ej: Ing. María Pérez / Licdo. Ricardo Montero"
                value={newQuoterInput}
                onChange={(e) => setNewQuoterInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newQuoterInput.trim()) {
                    const created = addQuoter(newQuoterInput);
                    if (created && showQuoteModal) {
                      setNewQuoteData((prev) => ({ ...prev, cotizadoPor: created }));
                    }
                    setNewQuoterInput('');
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  if (!newQuoterInput.trim()) return;
                  const created = addQuoter(newQuoterInput);
                  if (created && showQuoteModal) {
                    setNewQuoteData((prev) => ({ ...prev, cotizadoPor: created }));
                  }
                  setNewQuoterInput('');
                }}
                className="btn btn-primary"
                style={{ whiteSpace: 'nowrap' }}
              >
                <Plus size={16} /> Añadir
              </button>
            </div>

            <div style={{ maxHeight: '260px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
              {quotersList.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No hay cotizadores registrados.
                </div>
              ) : (
                quotersList.map((quoter, index) => (
                  <div
                    key={quoter}
                    style={{
                      padding: '0.55rem 0.85rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '1px solid var(--border-color)',
                      background: index % 2 === 0 ? 'var(--bg-input)' : 'transparent',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{quoter}</span>
                    <button
                      type="button"
                      onClick={() => deleteQuoter(quoter)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}
                      title="Eliminar cotizador del listado"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button type="button" onClick={() => setShowManageQuotersModal(false)} className="btn btn-primary">
                Aceptar / Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: GESTIONAR PERÍODOS / TIEMPOS DE ENTREGA ================= */}
      {showManageDeliveryTimesModal && (
        <div className="modal-overlay" style={{ zIndex: 1200 }}>
          <div className="modal-content" style={{ maxWidth: '520px', width: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} color="var(--primary)" />
                Períodos / Tiempos de Entrega del Informe
              </h3>
              <button onClick={() => setShowManageDeliveryTimesModal(false)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }}>✕</button>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 0, marginBottom: '1rem' }}>
              Cree o administre los plazos y períodos de entrega de informes disponibles al cotizar.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Ej: 5 a 7 días hábiles / 15 días calendario"
                value={newDeliveryTimeInput}
                onChange={(e) => setNewDeliveryTimeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newDeliveryTimeInput.trim()) {
                    const created = addDeliveryTime(newDeliveryTimeInput);
                    if (created) {
                      if (showQuoteModal) {
                        setNewQuoteData((prev) => ({ ...prev, tiempoEntregaInforme: created }));
                      }
                      if (selectedQuoteForPrint) {
                        setSelectedQuoteForPrint((prev) => ({ ...prev, tiempoEntregaInforme: created }));
                        updateQuotation(selectedQuoteForPrint.id, { tiempoEntregaInforme: created });
                      }
                    }
                    setNewDeliveryTimeInput('');
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  if (!newDeliveryTimeInput.trim()) return;
                  const created = addDeliveryTime(newDeliveryTimeInput);
                  if (created) {
                    if (showQuoteModal) {
                      setNewQuoteData((prev) => ({ ...prev, tiempoEntregaInforme: created }));
                    }
                    if (selectedQuoteForPrint) {
                      setSelectedQuoteForPrint((prev) => ({ ...prev, tiempoEntregaInforme: created }));
                      updateQuotation(selectedQuoteForPrint.id, { tiempoEntregaInforme: created });
                    }
                  }
                  setNewDeliveryTimeInput('');
                }}
                className="btn btn-primary"
                style={{ whiteSpace: 'nowrap' }}
              >
                <Plus size={16} /> Añadir
              </button>
            </div>

            <div style={{ maxHeight: '260px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
              {deliveryTimesList.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No hay períodos de entrega registrados.
                </div>
              ) : (
                deliveryTimesList.map((period, index) => (
                  <div
                    key={period}
                    style={{
                      padding: '0.55rem 0.85rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '1px solid var(--border-color)',
                      background: index % 2 === 0 ? 'var(--bg-input)' : 'transparent',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{period}</span>
                    <button
                      type="button"
                      onClick={() => deleteDeliveryTime(period)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}
                      title="Eliminar período de entrega"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button type="button" onClick={() => setShowManageDeliveryTimesModal(false)} className="btn btn-primary">
                Aceptar / Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL / VISTA DE IMPRESIÓN DEL REGISTRO CONSECUTIVO (CONTROL DE ORDEN DE SERVICIO DEL LSMCH RA-LSMCH-004 REVISIÓN 03) ================= */}
      {showOrderControlPrintModal && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '1100px', width: '95%', maxHeight: '92vh', overflowY: 'auto', background: '#fff', color: '#000', borderRadius: '8px', padding: '1.25rem' }}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Printer size={20} color="#10b981" />
                Vista Preliminar de Impresión — Control de Orden de Servicio (RA-LSMCH-004 Revisión 03)
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => window.print()}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#10b981', borderColor: '#10b981' }}
                >
                  <Printer size={16} /> Imprimir / PDF
                </button>
                <button
                  onClick={() => setShowOrderControlPrintModal(false)}
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.75rem' }}
                >
                  ✕ Cerrar
                </button>
              </div>
            </div>

            {/* FORMATO IMPRESO OFICIAL DE CONTROL DE ÓRDENES DE SERVICIO (RA-LSMCH-004 REVISIÓN 03) */}
            <div className="print-page" style={{ color: '#000', fontFamily: 'Arial, sans-serif', padding: '0.25rem' }}>
              {/* ENCABEZADO OFICIAL RA-LSMCH-004 REVISIÓN 03 */}
              <OfficialPrintHeader
                code="RA-LSMCH-004"
                revision="Revisión 03"
                title="CONTROL DE ORDEN DE SERVICIO DEL LSMCH"
                marginBottom="0.5rem"
              />

              {/* TABLA CONSECUTIVA DE ÓRDENES DE SERVICIO */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1.5px solid #000', fontSize: '0.72rem', marginTop: '0.25rem' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', textTransform: 'uppercase', fontSize: '0.65rem', textAlign: 'center' }}>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '13%' }}>N° Orden Servicio</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '9%' }}>Fecha Orden</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '13%' }}>OS Realizada por</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '13%' }}>N° Cotización</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '18%' }}>Cliente</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '15%' }}>Responsable Solicitud</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '11%' }}>Comprobante de Venta de Servicio No.:</th>
                    <th style={{ border: '1px solid #000', padding: '0.35rem', width: '8%', textAlign: 'right' }}>Monto ($)</th>
                  </tr>
                </thead>
                <tbody>
                  {(serviceOrders || []).length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ border: '1px solid #000', textAlign: 'center', padding: '1rem', color: '#64748b' }}>
                        No hay Órdenes de Servicio registradas en el control consecutivo.
                      </td>
                    </tr>
                  ) : (
                    (serviceOrders || []).map((o) => (
                      <tr key={o.id}>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center', fontWeight: 'bold', fontFamily: 'monospace' }}>
                          {o.numeroOrden}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center' }}>
                          {o.fechaOrden}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem' }}>
                          {o.atendidoPor || o.realizadoPor || o.creadoPor || 'Carmen Jurado'}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center', fontFamily: 'monospace' }}>
                          {o.numeroCotizacion || 'Directa'}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem' }}>
                          {o.clientNombre}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem' }}>
                          {o.responsableProyecto || o.responsableSolicitud || o.responsableTecnico || o.clientContacto || 'N/A'}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'center', fontFamily: 'monospace' }}>
                          {o.comprobanteVenta || 'Pendiente'}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.3rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 'bold' }}>
                          ${formatFixedNumber(parseFloat(o.montoTotal || o.costoTotal) || 0, 2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#f8fafc', fontWeight: 'bold' }}>
                    <td colSpan="7" style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'right' }}>
                      TOTAL DE ÓRDENES DE SERVICIO: {formatLabNumber((serviceOrders || []).length, 0)} &nbsp;|&nbsp; MONTO TOTAL ACUMULADO:
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '0.82rem', color: '#047857' }}>
                      ${formatFixedNumber((serviceOrders || []).reduce((acc, o) => acc + (parseFloat(o.montoTotal || o.costoTotal) || 0), 0), 2)}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* FIRMAS DE CONTROL Y REVISIÓN */}
              <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ borderBottom: '1px solid #000', width: '70%', margin: '0 auto 0.3rem auto' }}></div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Elaborado Por</div>
                  <div style={{ fontSize: '0.68rem', color: '#475569' }}>Personal Administrativo LSMCH</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ borderBottom: '1px solid #000', width: '70%', margin: '0 auto 0.3rem auto' }}></div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Aprobado Por</div>
                  <div style={{ fontSize: '0.68rem', color: '#475569' }}>Director / Jefatura LSMCH UTP</div>
                </div>
              </div>

              {/* PIE DE PÁGINA UTP */}
              <div style={{ borderTop: '1.2px solid #000', paddingTop: '0.2rem', marginTop: '1.5rem', textAlign: 'center', fontSize: '0.58rem', color: '#000', fontWeight: 'bold' }}>
                Universidad Tecnológica de Panamá, Centro Regional de Chiriquí, Avenida 6a Oeste, entre calle J y K Sur, Urbanización Lassonde, Laboratorio de Suelos y Materiales, Teléfonos: 728-3807 EXT. 1426 / E-mail: lsmch@utp.ac.pa
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL / VISTA DE IMPRESIÓN OFICIAL DE ORDEN DE SERVICIO ================= */}
      {/* ================= MODAL / VISTA DE IMPRESIÓN OFICIAL DE ORDEN DE SERVICIO (RA-LSMCH-005 Revisión 03) ================= */}
      {selectedOrderForPrint && (() => {
        let dateYear = '', dateMonth = '', dateDay = '';
        if (selectedOrderForPrint.fechaOrden) {
          const parts = String(selectedOrderForPrint.fechaOrden).split(/[-/]/);
          if (parts.length === 3) {
            if (parts[0].length === 4) {
              dateYear = parts[0];
              dateMonth = parts[1];
              dateDay = parts[2];
            } else {
              dateDay = parts[0];
              dateMonth = parts[1];
              dateYear = parts[2];
            }
          }
        }
        if (!dateYear) {
          const now = new Date();
          dateYear = now.getFullYear().toString();
          dateMonth = String(now.getMonth() + 1).padStart(2, '0');
          dateDay = String(now.getDate()).padStart(2, '0');
        }

        let orderNumVal = selectedOrderForPrint.numeroOrden || '';
        let orderYearVal = dateYear || String(new Date().getFullYear());
        if (orderNumVal.includes('-')) {
          const parts = orderNumVal.split('-');
          orderNumVal = parts[parts.length - 1];
        }

        return (
          <div className="modal-overlay print-modal">
            <div className="modal-content" style={{ maxWidth: '900px', background: '#ffffff', color: '#000000', padding: '2.5rem' }}>
              <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#0f172a' }}>Vista Preliminar de Impresión — Orden de Servicio (RA-LSMCH-005)</h3>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => window.print()}
                    className="btn btn-primary"
                    style={{ background: 'linear-gradient(135deg, #0284c7, #0369a1)', color: '#fff', padding: '0.55rem 1rem' }}
                    title="Imprimir documento físico en impresora"
                  >
                    <Printer size={16} /> Imprimir Orden de Servicio
                  </button>
                  <button
                    onClick={() => {
                      const originalTitle = document.title;
                      const oNum = selectedOrderForPrint.numeroOrden || 'OS';
                      const cName = (selectedOrderForPrint.clientNombre || 'Cliente').replace(/[^a-zA-Z0-9]/g, '_');
                      document.title = `OrdenDeServicio_LSMCH_${oNum}_${cName}`;
                      window.print();
                      setTimeout(() => {
                        document.title = originalTitle;
                      }, 1200);
                    }}
                    className="btn btn-primary"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', padding: '0.55rem 1rem' }}
                    title="Guardar documento en formato PDF"
                  >
                    <FileText size={16} /> Guardar en PDF
                  </button>
                  <button
                    onClick={() => handleOpenOrderEditModal(selectedOrderForPrint)}
                    className="btn btn-secondary"
                    style={{ background: '#f59e0b', color: '#fff', padding: '0.55rem 1rem', borderColor: '#d97706' }}
                    title="Editar información completa de esta Orden de Servicio"
                  >
                    <Edit3 size={16} /> Editar Datos
                  </button>
                  <button onClick={() => setSelectedOrderForPrint(null)} className="btn btn-secondary" style={{ padding: '0.55rem 1rem' }}>
                    Cerrar
                  </button>
                </div>
              </div>

              {/* FORMATO IMPRESO OFICIAL DE ORDEN DE SERVICIO (RA-LSMCH-005 Revisión 03) */}
              <div className="print-page" style={{ color: '#000', fontFamily: 'Arial, sans-serif', fontSize: '0.78rem', lineHeight: '1.3' }}>
                {/* ENCABEZADO INSTITUCIONAL */}
                <OfficialPrintHeader
                  code="RA-LSMCH-005"
                  revision="Revisión 04"
                  marginBottom="0.5rem"
                />

                {/* FILA SUPERIOR: NÚMERO DE ORDEN Y TABLA DE FECHA */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                  {/* ORDEN DE SERVICIO NO. */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 'bold' }}>
                    <span>ORDEN DE SERVICIO No.:</span>
                    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ display: 'flex', border: '1px solid #000' }}>
                        <div style={{ borderRight: '1px solid #000', padding: '0.15rem 0.6rem', color: '#b91c1c', minWidth: '60px', textAlign: 'center', fontWeight: 'bold' }}>
                          LSMCH
                        </div>
                        <div style={{ borderRight: '1px solid #000', padding: '0.15rem 0.6rem', minWidth: '65px', textAlign: 'center' }}>
                          {orderNumVal}
                        </div>
                        <div style={{ padding: '0.15rem 0.6rem', minWidth: '65px', textAlign: 'center' }}>
                          {orderYearVal}
                        </div>
                      </div>
                      <div style={{ display: 'flex', width: '100%', justifyContent: 'space-around', fontSize: '0.65rem', fontWeight: 'normal', marginTop: '0.1rem' }}>
                        <span style={{ width: '33%', textAlign: 'center' }}>Lab.</span>
                        <span style={{ width: '33%', textAlign: 'center' }}>Núm..</span>
                        <span style={{ width: '33%', textAlign: 'center' }}>Año</span>
                      </div>
                    </div>
                  </div>

                  {/* CUADRO FECHA */}
                  <div style={{ border: '1px solid #000', textAlign: 'center', fontSize: '0.75rem' }}>
                    <div style={{ borderBottom: '1px solid #000', fontWeight: 'bold', padding: '0.1rem 0.8rem', background: '#f8fafc' }}>
                      FECHA
                    </div>
                    <div style={{ display: 'flex' }}>
                      <div style={{ borderRight: '1px solid #000', padding: '0.15rem 0.4rem', minWidth: '42px' }}>
                        <div style={{ height: '14px', fontWeight: 'bold' }}>{dateYear}</div>
                        <div style={{ fontSize: '0.62rem', borderTop: '1px solid #ddd' }}>Año</div>
                      </div>
                      <div style={{ borderRight: '1px solid #000', padding: '0.15rem 0.4rem', minWidth: '42px' }}>
                        <div style={{ height: '14px', fontWeight: 'bold' }}>{dateMonth}</div>
                        <div style={{ fontSize: '0.62rem', borderTop: '1px solid #ddd' }}>Mes</div>
                      </div>
                      <div style={{ padding: '0.15rem 0.4rem', minWidth: '42px' }}>
                        <div style={{ height: '14px', fontWeight: 'bold' }}>{dateDay}</div>
                        <div style={{ fontSize: '0.62rem', borderTop: '1px solid #ddd' }}>Día</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DATOS DEL CLIENTE Y PROYECTO CON RENGLONES SUBRAYADOS */}
                <div style={{ fontSize: '0.78rem', lineHeight: '1.7', marginBottom: '0.5rem' }}>
                  {/* Nombre del Cliente */}
                  <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                    <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Nombre del Cliente:</span>
                    <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                      {selectedOrderForPrint.clientNombre || ''}
                    </span>
                  </div>

                  {/* RUC / D.V. / Cotización */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.8rem', marginBottom: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>RUC:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, textAlign: 'center', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.clientRuc || selectedOrderForPrint.ruc || '#N/D'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', width: '130px' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>D.V:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, textAlign: 'center', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.clientDv || selectedOrderForPrint.dv || '#N/D'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '2 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Cotización aprobada:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, textAlign: 'center', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.numeroCotizacion || ''}
                      </span>
                    </div>
                  </div>

                  {/* Teléfono / Correo */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.8rem', marginBottom: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Teléfono:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.clientTelefono || selectedOrderForPrint.telefono || '#N/D'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '2 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Correo electrónico:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.clientEmail || selectedOrderForPrint.email || '#N/D'}
                      </span>
                    </div>
                  </div>

                  {/* Dirección */}
                  <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                    <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Dirección:</span>
                    <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                      {selectedOrderForPrint.clientDireccion || selectedOrderForPrint.direccion || '#N/D'}
                    </span>
                  </div>

                  {/* Nombre del Proyecto */}
                  <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                    <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Nombre del Proyecto:</span>
                    <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                      {selectedOrderForPrint.proyecto || selectedOrderForPrint.nombreProyecto || ''}
                    </span>
                  </div>

                  {/* Ubicación del Proyecto */}
                  <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                    <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Ubicación del Proyecto:</span>
                    <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                      {selectedOrderForPrint.ubicacionProyecto || selectedOrderForPrint.ubicacion || ''}
                    </span>
                  </div>

                  {/* Responsable del Proyecto / Celular */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.8rem', marginBottom: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '2 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Responsable o Encargado del Proyecto:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.responsableProyecto || selectedOrderForPrint.clientResponsable || selectedOrderForPrint.clientContacto || selectedOrderForPrint.contacto || ''}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Celular:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.celular || selectedOrderForPrint.clientTelefono || ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* TIPO DE SERVICIO Y EFECTUADO POR */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', margin: '0.4rem 0 0.5rem 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                    <span style={{ fontWeight: 'normal' }}>Tipo de Servicio:</span>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ border: '1px solid #000', width: '13px', height: '13px', display: 'inline-block', textAlign: 'center', lineHeight: '11px', fontSize: '0.7rem' }}>
                        {selectedOrderForPrint.tipoServicio === 'Ensayos' || !selectedOrderForPrint.tipoServicio ? '✓' : ''}
                      </span> Ensayos
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ border: '1px solid #000', width: '13px', height: '13px', display: 'inline-block', textAlign: 'center', lineHeight: '11px', fontSize: '0.7rem' }}>
                        {selectedOrderForPrint.tipoServicio === 'Muestreo' ? '✓' : ''}
                      </span> Muestreo
                    </label>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <span>Efectuado por:</span>
                    <table style={{ borderCollapse: 'collapse', border: '1px solid #000', fontSize: '0.70rem', lineHeight: '1.1' }}>
                      <tbody>
                        <tr>
                          <td style={{ border: '1px solid #000', padding: '0.1rem 0.4rem' }}>Laboratorio</td>
                          <td style={{ border: '1px solid #000', padding: '0.1rem 0.3rem', width: '18px', textAlign: 'center', verticalAlign: 'middle' }}>
                            <span style={{ border: '1px solid #000', width: '11px', height: '11px', display: 'inline-block', textAlign: 'center', lineHeight: '9px', fontSize: '0.65rem' }}>
                              {selectedOrderForPrint.efectuadoPor === 'Laboratorio' || selectedOrderForPrint.efectuadoPor === 'Laboratorio / Inspección' || !selectedOrderForPrint.efectuadoPor ? '✓' : ''}
                            </span>
                          </td>
                          <td rowSpan="2" style={{ border: '1px solid #000', padding: '0.1rem 0.5rem', verticalAlign: 'middle' }}>Cliente</td>
                          <td rowSpan="2" style={{ border: '1px solid #000', padding: '0.1rem 0.3rem', width: '18px', textAlign: 'center', verticalAlign: 'middle' }}>
                            <span style={{ border: '1px solid #000', width: '11px', height: '11px', display: 'inline-block', textAlign: 'center', lineHeight: '9px', fontSize: '0.65rem' }}>
                              {selectedOrderForPrint.efectuadoPor === 'Cliente' ? '✓' : ''}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td style={{ border: '1px solid #000', padding: '0.1rem 0.4rem' }}>Inspección</td>
                          <td style={{ border: '1px solid #000', padding: '0.1rem 0.3rem', width: '18px', textAlign: 'center', verticalAlign: 'middle' }}>
                            <span style={{ border: '1px solid #000', width: '11px', height: '11px', display: 'inline-block', textAlign: 'center', lineHeight: '9px', fontSize: '0.65rem' }}>
                              {selectedOrderForPrint.efectuadoPor === 'Inspección' ? '✓' : ''}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* DESCRIPCIÓN DE ÍTEMS DE ENSAYO / INSPECCIÓN */}
                <div style={{ fontSize: '0.78rem', marginBottom: '0.5rem' }}>
                  <div style={{ marginBottom: '0.2rem' }}>Descripción de los ítems de ensayo o inspección, y/o condición del ítem, cuando sea necesario:</div>
                  <div style={{ borderTop: '1px solid #000', paddingTop: '0.2rem', minHeight: '60px' }}>
                    {(selectedOrderForPrint.items && selectedOrderForPrint.items.length > 0) ? (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #000', textAlign: 'left' }}>
                            <th style={{ padding: '0.15rem 0.3rem', width: '18%' }}>CÓDIGO</th>
                            <th style={{ padding: '0.15rem 0.3rem', width: '67%' }}>DESCRIPCIÓN</th>
                            <th style={{ padding: '0.15rem 0.3rem', width: '15%', textAlign: 'center' }}>CANT.</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedOrderForPrint.items.map((it, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px dashed #aaa' }}>
                              <td style={{ padding: '0.15rem 0.3rem', fontWeight: 'bold' }}>{it.codigoEnsayo || it.codigo || '-'}</td>
                              <td style={{ padding: '0.15rem 0.3rem' }}>{it.nombre || it.descripcion}</td>
                              <td style={{ padding: '0.15rem 0.3rem', textAlign: 'center', fontWeight: 'bold' }}>{formatLabNumber(it.cantidad, 0)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <>
                        <div style={{ borderBottom: '1px solid #000', height: '22px' }} />
                        <div style={{ borderBottom: '1px solid #000', height: '22px' }} />
                        <div style={{ borderBottom: '1px solid #000', height: '22px' }} />
                      </>
                    )}
                  </div>
                </div>

                {/* METODOLOGÍA: MÉTODOS / NORMAS / OTROS */}
                <div style={{ fontSize: '0.78rem', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Metodología: Métodos /Normas / Otros:</span>
                    <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem' }}>
                      {selectedOrderForPrint.metodologia || (selectedOrderForPrint.items || []).map(i => i.norma).filter(Boolean).join(', ') || ''}
                    </span>
                  </div>
                  <div style={{ borderBottom: '1px solid #000', height: '18px' }} />
                </div>

                {/* SUBCONTRATACIÓN / CONFORMIDAD / REGLA DE DECISIÓN */}
                <div style={{ fontSize: '0.75rem', lineHeight: '1.6', marginBottom: '0.5rem', borderTop: '1px solid #000', paddingTop: '0.3rem' }}>
                  {/* Subcontratación */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.2rem', marginBottom: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span>Subcontratación:</span>
                      <span>Sí <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.subcontratacion === 'Sí' ? '✓' : ''}</span></span>
                      <span>No <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.subcontratacion !== 'Sí' ? '✓' : ''}</span></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', flexGrow: 1 }}>
                      <span style={{ marginRight: '0.4rem' }}>Detalle:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1 }}>{selectedOrderForPrint.subcontratacionDetalle || ''}</span>
                    </div>
                  </div>

                  {/* Declaración de Conformidad */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.2rem', marginBottom: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span>Solicitud de Declaración de Conformidad:</span>
                      <span>Sí <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.conformidad === 'Sí' ? '✓' : ''}</span></span>
                      <span>No <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.conformidad !== 'Sí' ? '✓' : ''}</span></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', flexGrow: 1 }}>
                      <span style={{ marginRight: '0.4rem' }}>Especificación o Norma:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1 }}>{selectedOrderForPrint.especificacionNorma || ''}</span>
                    </div>
                  </div>

                  {/* Regla de decisión */}
                  <div style={{ marginBottom: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <span>Regla de decisión:</span>
                      <span>No Aplica <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.reglaDecision === 'No Aplica' || !selectedOrderForPrint.reglaDecision ? '✓' : ''}</span></span>
                      <span>Acordada con el cliente <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.reglaDecision === 'Acordada' ? '✓' : ''}</span></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.15rem' }}>
                      <span>Inherente a la especificación o norma solicitada</span>
                      <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.reglaDecision === 'Inherente' ? '✓' : ''}</span>
                    </div>
                  </div>

                  {/* Desviación solicitada */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.2rem', marginTop: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span>Desviación solicitada por el cliente:</span>
                      <span>Sí <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.desviacion === 'Sí' ? '✓' : ''}</span></span>
                      <span>No <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>{selectedOrderForPrint.desviacion !== 'Sí' ? '✓' : ''}</span></span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', marginTop: '0.15rem' }}>
                    <span style={{ marginRight: '0.4rem' }}>Detalle si la respuesta es SÍ:</span>
                    <span style={{ borderBottom: '1px solid #000', flexGrow: 1 }}>{selectedOrderForPrint.desviacionDetalle || ''}</span>
                  </div>
                </div>

                {/* OBSERVACIONES */}
                <div style={{ fontSize: '0.75rem', marginBottom: '0.5rem', borderTop: '1px solid #000', paddingTop: '0.3rem' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <span style={{ marginRight: '0.4rem' }}>Observaciones:</span>
                    <span style={{ borderBottom: '1px solid #000', flexGrow: 1 }}>{selectedOrderForPrint.observaciones || ''}</span>
                  </div>
                  <div style={{ borderBottom: '1px solid #000', height: '18px' }} />
                </div>

                {/* CONSERVACIÓN DE MUESTRAS */}
                <div style={{ fontSize: '0.7rem', marginBottom: '0.5rem', lineHeight: '1.3' }}>
                  Tiempo de conservación de las muestras: <span style={{ borderBottom: '1px solid #000', padding: '0 0.8rem', fontWeight: 'bold' }}>30</span> días. <strong>Nota:</strong> Terminado este periodo, las mismas podrán ser retiradas por el cliente, de lo contrario el laboratorio realizará el descarte de acuerdo al procedimiento establecido por el laboratorio.
                </div>

                {/* SECCIÓN ADMINISTRATIVA Y FINANCIERA */}
                <div style={{ fontSize: '0.75rem', lineHeight: '1.6', marginBottom: '0.6rem' }}>
                  {/* Costo Total & Cancela */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.5rem', marginBottom: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 auto' }}>
                      <span style={{ marginRight: '0.4rem' }}>Costo Total:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, fontWeight: 'bold', paddingLeft: '0.4rem' }}>
                        {selectedOrderForPrint.costoTotal ? `B/. ${formatFixedNumber(Number(selectedOrderForPrint.costoTotal), 2)}` : ''}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span>Cancela (100%):</span>
                      <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>
                        {selectedOrderForPrint.cancela ? '✓' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Comprobante / Informe / Cantidad */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.8rem', marginBottom: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Comprobante de venta de Servicios No.:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, textAlign: 'center', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.comprobanteVenta || ''}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', flex: '1 1 auto' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Informe LSMCH No.:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, textAlign: 'center', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.informeLsmch || ''}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', width: '170px' }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Cantidad de Informes</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, textAlign: 'center', fontWeight: 'bold' }}>
                        {selectedOrderForPrint.cantidadInformes || ''}
                      </span>
                    </div>
                  </div>

                  {/* Apoyo Institucional & Documento Relacionado */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span>Apoyo Institucional:</span>
                      <span style={{ border: '1px solid #000', width: '12px', height: '12px', display: 'inline-block', textAlign: 'center', lineHeight: '10px', fontSize: '0.65rem' }}>
                        {selectedOrderForPrint.apoyoInstitucional ? '✓' : ''}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', flexGrow: 1 }}>
                      <span style={{ whiteSpace: 'nowrap', marginRight: '0.4rem' }}>Documento Relacionado:</span>
                      <span style={{ borderBottom: '1px solid #000', flexGrow: 1, paddingLeft: '0.4rem' }}>
                        {selectedOrderForPrint.documentoRelacionado || ''}
                      </span>
                    </div>
                  </div>

                  {/* Atendido por */}
                  <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '0.4rem' }}>
                    <span style={{ marginRight: '0.4rem' }}>Atendido por:</span>
                    <span style={{ borderBottom: '1px solid #000', width: '220px', textAlign: 'center', fontWeight: 'bold' }}>
                      {selectedOrderForPrint.atendidoPor || 'Carmen Jurado'}
                    </span>
                  </div>
                </div>

                {/* FIRMAS */}
                <div style={{ fontSize: '0.75rem', marginTop: '0.8rem', marginBottom: '0.5rem' }}>
                  <div>Solicitante o Emisario:</div>
                  <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '2.5rem', gap: '2rem' }}>
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <div style={{ borderBottom: '1px solid #000', width: '100%', margin: '0 auto 0.2rem auto' }} />
                      <div style={{ fontSize: '0.68rem' }}>Nombre legible /No. de Cédula</div>
                    </div>
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <div style={{ borderBottom: '1px solid #000', width: '100%', margin: '0 auto 0.2rem auto' }} />
                      <div style={{ fontSize: '0.68rem' }}>N° Contrato, Orden de Compra o Firma autorizada</div>
                    </div>
                  </div>
                </div>

                {/* PIE DE PÁGINA CUADRO OFICIAL */}
                <div style={{ border: '1px solid #000', padding: '0.2rem 0.4rem', textAlign: 'center', fontSize: '0.56rem', fontWeight: 'bold', marginTop: '0.6rem' }}>
                  Universidad Tecnológica de Panamá,Centro Regional de Chiriquí, Avenida 6a Oeste, entre calle J y K Sur, Urbanización Lassonde, Laboratorio de Suelos y Materiales, Teléfonos: 728-3807 EXT. 1426 / E-mail: lsmch@utp.ac.pa
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {/* ================= MODAL: IMPORTACIÓN MASIVA DE CLIENTES ================= */}
      {showImportClientsModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '850px', padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Upload color="var(--primary)" size={20} /> Importar Lote de Clientes a la Base de Datos
              </h3>
              <button onClick={() => setShowImportClientsModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Copie sus datos de Excel o seleccione un archivo <strong>.CSV</strong>. El sistema procesará automáticamente las columnas en este orden:
              <br />
              <code style={{ background: 'var(--bg-surface)', padding: '0.2rem 0.5rem', borderRadius: '4px', display: 'inline-block', marginTop: '0.3rem', color: 'var(--accent)' }}>
                Empresa / Razón Social | RUC | DV | Contacto | Teléfono | Email | Dirección | Tipo
              </code>
            </p>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label className="form-label" style={{ margin: 0, fontWeight: 700 }}>
                  Copiar y Pegar Filas desde Excel / CSV (o seleccionar archivo):
                </label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  id="csvClientFileInput"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        const buffer = evt.target.result;
                        let text = '';
                        try {
                          const decoder = new TextDecoder('utf-8', { fatal: true });
                          text = decoder.decode(buffer);
                        } catch (err) {
                          const decoder = new TextDecoder('iso-8859-1');
                          text = decoder.decode(buffer);
                        }
                        parseClientText(fixGarbledAccents(text));
                      };
                      reader.readAsArrayBuffer(file);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('csvClientFileInput').click()}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.78rem', padding: '0.3rem 0.75rem' }}
                >
                  <FileSpreadsheet size={14} /> Cargar Archivo .CSV
                </button>
              </div>

              <textarea
                className="form-input"
                rows="6"
                placeholder={`Constructora Chiriquí, S.A.	1556942-1-654892	45	Ing. Carlos Mendoza	774-2580	cmendoza@chiriqui.com	David Chiriquí	Empresa Privada\nMinisterio de Obras Públicas	8-NT-1-2000	00	Ing. Elena Morales	775-4100	elena.morales@mop.gob.pa	David Chiriquí	Gubernamental`}
                value={clientPasteText}
                onChange={(e) => parseClientText(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: '0.8rem', whiteSpace: 'pre' }}
              />
            </div>

            {/* VISTA PREVIA DE CLIENTES PROCESADOS */}
            {parsedImportClients.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} /> Vista Preliminar ({formatLabNumber(parsedImportClients.length, 0)} cliente(s) detectados):
                </div>
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                  <table className="custom-table" style={{ fontSize: '0.78rem' }}>
                    <thead>
                      <tr>
                        <th>ID Asignado</th>
                        <th>Empresa / Razón Social</th>
                        <th>RUC / DV</th>
                        <th>Contacto</th>
                        <th>Teléfono</th>
                        <th>Email</th>
                        <th>Tipo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedImportClients.map((c, i) => {
                        const startNum = (clients || []).reduce((max, cl) => {
                          if (cl.id && typeof cl.id === 'string' && cl.id.startsWith('CLI-')) {
                            const num = parseInt(cl.id.replace('CLI-', ''), 10);
                            return !isNaN(num) && num > max ? num : max;
                          }
                          return max;
                        }, 0);
                        const assignedCode = `CLI-${String(startNum + i + 1).padStart(3, '0')}`;
                        return (
                          <tr key={i}>
                            <td style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace' }}>{assignedCode}</td>
                            <td style={{ fontWeight: 700 }}>{c.nombreEmpresa}</td>
                            <td>{c.ruc} {c.dv ? `DV ${c.dv}` : ''}</td>
                            <td>{c.contactoNombre}</td>
                            <td>{c.telefono}</td>
                            <td>{c.email}</td>
                            <td>{c.tipoCliente}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <button onClick={() => setShowImportClientsModal(false)} className="btn btn-secondary">
                Cancelar
              </button>
              <button
                onClick={handleConfirmBatchImport}
                className="btn btn-primary"
                disabled={parsedImportClients.length === 0}
                style={{ opacity: parsedImportClients.length === 0 ? 0.5 : 1 }}
              >
                <CheckCircle2 size={16} /> Confirmar e Importar ({formatLabNumber(parsedImportClients.length, 0)}) Clientes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL IMPORTAR ENSAYOS / TARIFARIO EN LOTE (CSV / TEXTO) ================= */}
      {showImportServicesModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '850px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                <FileSpreadsheet size={20} style={{ color: 'var(--accent)' }} /> Cargar / Importar Catálogo Tarifario de Ensayos (.CSV)
              </h3>
              <button onClick={() => setShowImportServicesModal(false)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }}>
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.4 }}>
              Puedes pegar directamente el contenido de tu hoja de cálculo (Excel, CSV o TSV) o seleccionar un archivo <strong>.CSV</strong> de tu equipo. 
              Columnas esperadas: <code>Código | Nombre Ensayo | Área | Norma | Precio ($) | Días Entrega | Muestra | Descripción</code>.
            </p>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                <input
                  type="file"
                  id="csvServiceFileInput"
                  accept=".csv, .txt"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        const buffer = evt.target.result;
                        let text = '';
                        try {
                          const decoder = new TextDecoder('utf-8', { fatal: true });
                          text = decoder.decode(buffer);
                        } catch (err) {
                          const decoder = new TextDecoder('iso-8859-1');
                          text = decoder.decode(buffer);
                        }
                        parseServiceText(fixGarbledAccents(text));
                      };
                      reader.readAsArrayBuffer(file);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('csvServiceFileInput').click()}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}
                >
                  <Upload size={16} /> Cargar Archivo .CSV / Excel
                </button>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>o pega el texto en el área inferior:</span>
              </div>

              <textarea
                className="form-input"
                rows={5}
                placeholder={`ENS-SU-001;Análisis Granulométrico;Suelos;ASTM D422;65,00;3;15 kg alterada;Tamizado de partículas\nENS-AG-002;Desgaste Los Ángeles;Agregados;ASTM C131;120,00;4;25 kg muestra;Ensayo de abrasión`}
                value={servicePasteText}
                onChange={(e) => parseServiceText(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
              />
            </div>

            {/* VISTA PREVIA DE ENSAYOS PROCESADOS */}
            {parsedImportServices.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--accent)', marginBottom: '0.5rem' }}>
                  ✓ Vista Previa: {formatLabNumber(parsedImportServices.length, 0)} ensayo(s) detectado(s) listo(s) para añadir al tarifario:
                </h4>
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                  <table className="custom-table" style={{ fontSize: '0.78rem' }}>
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Nombre Ensayo</th>
                        <th>Área</th>
                        <th>Norma</th>
                        <th>Precio Unitario</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedImportServices.map((s, idx) => (
                        <tr key={idx}>
                          <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary)' }}>
                            {formatServiceCode(s.codigoEnsayo, idx + 1)}
                          </td>
                          <td style={{ fontWeight: 600 }}>{s.nombre}</td>
                          <td><span className="badge badge-vigente" style={{ fontSize: '0.7rem' }}>{s.area}</span></td>
                          <td>{s.norma}</td>
                          <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--primary)' }}>${formatFixedNumber(parseFloat(s.precioUnitario) || 0, 2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <button onClick={() => setShowImportServicesModal(false)} className="btn btn-secondary">
                Cancelar
              </button>
              <button
                onClick={handleConfirmBatchServiceImport}
                className="btn btn-primary"
                disabled={parsedImportServices.length === 0}
                style={{ opacity: parsedImportServices.length === 0 ? 0.5 : 1 }}
              >
                <CheckCircle2 size={16} /> Confirmar e Importar ({formatLabNumber(parsedImportServices.length, 0)}) Ensayos al Tarifario
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================= MODAL TARIFARIO DE MOVILIZACIÓN POR ZONAS (GESTIÓN & EDICIÓN) ================= */}
      {showMobilizationModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '780px', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                <FileSpreadsheet size={20} color="var(--accent)" /> Tarifario Oficial de Movilización por Zonas (LSMCH)
              </h3>
              <button
                onClick={() => {
                  setShowMobilizationModal(false);
                  setShowMobZoneForm(false);
                  setEditingMobZone(null);
                }}
                className="btn btn-secondary"
                style={{ padding: '0.2rem 0.5rem' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* BARRA DE ACCIONES Y BÚSQUEDA */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.75rem' }}>
              <button
                onClick={handleOpenAddMobZone}
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.35rem 0.75rem' }}
              >
                <Plus size={14} /> Nueva Ubicación / Zona
              </button>

              <div style={{ flex: 1, minWidth: '180px', position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  placeholder="Buscar por lugar o zona..."
                  className="form-input"
                  value={mobSearch}
                  onChange={(e) => setMobSearch(e.target.value)}
                  style={{ paddingLeft: '1.8rem', fontSize: '0.8rem', height: '32px' }}
                />
              </div>
            </div>

            {/* FORMULARIO DE CREACIÓN / EDICIÓN */}
            {showMobZoneForm && (
              <form onSubmit={handleSaveMobZone} style={{ background: 'var(--bg-input)', border: '1.5px solid var(--accent)', borderRadius: '6px', padding: '0.75rem', marginBottom: '0.75rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.88rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {editingMobZone ? <Edit3 size={15} /> : <Plus size={15} />}
                  {editingMobZone ? 'Editar Ubicación de Movilización' : 'Agregar Nueva Ubicación al Tarifario'}
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.2rem', fontWeight: 600 }}>Zona</label>
                    <input
                      type="text"
                      className="form-input"
                      style={{ fontSize: '0.8rem', height: '32px' }}
                      placeholder="Ej: Zona No. 1, Zona Especial"
                      value={mobZoneFormData.zona}
                      onChange={(e) => setMobZoneFormData({ ...mobZoneFormData, zona: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.2rem', fontWeight: 600 }}>Lugar / Corregimiento / Ciudad</label>
                    <input
                      type="text"
                      className="form-input"
                      style={{ fontSize: '0.8rem', height: '32px' }}
                      placeholder="Ej: David, Puerto Armuelles, Boquete"
                      value={mobZoneFormData.lugar}
                      onChange={(e) => setMobZoneFormData({ ...mobZoneFormData, lugar: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.2rem', fontWeight: 600 }}>Tarifa (B/.)</label>
                    <LabNumberInput
                      canonical
                      style={{ fontSize: '0.8rem', height: '32px' }}
                      placeholder="15,00"
                      value={mobZoneFormData.precio}
                      onChange={(value) => setMobZoneFormData({ ...mobZoneFormData, precio: value })}
                      required
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobZoneForm(false);
                      setEditingMobZone(null);
                    }}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}>
                    {editingMobZone ? 'Guardar Cambios' : 'Añadir a la Tabla'}
                  </button>
                </div>
              </form>
            )}

            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Haz clic en <strong>Seleccionar</strong> para aplicar la tarifa a la cotización, o usa ✏️ / 🗑️ para editar o eliminar de la base de datos:
            </p>

            <div style={{ flex: 1, overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
              <table className="custom-table" style={{ fontSize: '0.82rem', borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-input)', position: 'sticky', top: 0, zIndex: 1 }}>
                    <th style={{ border: '1px solid var(--border-color)', padding: '0.5rem', textAlign: 'center', width: '20%' }}>Zona</th>
                    <th style={{ border: '1px solid var(--border-color)', padding: '0.5rem', textAlign: 'left', width: '40%' }}>Lugar / Corregimiento</th>
                    <th style={{ border: '1px solid var(--border-color)', padding: '0.5rem', textAlign: 'right', width: '18%' }}>Tarifa (B/.)</th>
                    <th style={{ border: '1px solid var(--border-color)', padding: '0.5rem', textAlign: 'center', width: '22%' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMobZones.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-secondary)' }}>
                        No se encontraron ubicaciones de movilización.
                      </td>
                    </tr>
                  ) : (
                    filteredMobZones.map((m, idx) => (
                      <tr key={m.id || idx} className="table-row-hover">
                        <td style={{ border: '1px solid var(--border-color)', padding: '0.4rem 0.6rem', textAlign: 'center', fontWeight: 700, color: 'var(--primary)' }}>
                          {m.zona}
                        </td>
                        <td style={{ border: '1px solid var(--border-color)', padding: '0.4rem 0.6rem', fontWeight: 600 }}>
                          {m.lugar}
                        </td>
                        <td style={{ border: '1px solid var(--border-color)', padding: '0.4rem 0.6rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, color: 'var(--accent)' }}>
                          B/.{formatFixedNumber(Number(m.precio), 2)}
                        </td>
                        <td style={{ border: '1px solid var(--border-color)', padding: '0.3rem 0.4rem', textAlign: 'center' }}>
                          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.3rem' }}>
                            <button
                              onClick={() => {
                                setNewQuoteData({
                                  ...newQuoteData,
                                  movilizacionLugar: m.lugar,
                                  movilizacionMonto: m.precio,
                                });
                                setShowMobilizationModal(false);
                              }}
                              className="btn btn-secondary"
                              style={{ padding: '0.15rem 0.4rem', fontSize: '0.72rem', background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}
                              title="Aplicar esta tarifa a la cotización"
                            >
                              Seleccionar
                            </button>
                            <button
                              onClick={() => handleOpenEditMobZone(m)}
                              className="btn btn-secondary"
                              style={{ padding: '0.15rem 0.35rem', fontSize: '0.72rem' }}
                              title="Editar lugar o tarifa"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              onClick={(e) => handleDeleteMobZone(m, e)}
                              className="btn btn-danger"
                              style={{ padding: '0.15rem 0.35rem', fontSize: '0.72rem' }}
                              title="Eliminar del tarifario"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Ubicaciones registradas: <strong>{formatLabNumber(mobilizationZones.length, 0)}</strong>
              </span>
              <button
                onClick={() => {
                  setShowMobilizationModal(false);
                  setShowMobZoneForm(false);
                  setEditingMobZone(null);
                }}
                className="btn btn-primary"
              >
                Cerrar Tarifario
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================= MODAL: EDITAR INFORMACIÓN COMPLETA DE ORDEN DE SERVICIO ================= */}
      {showOrderEditModal && editingOrderData && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '920px', width: '95%', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Edit3 color="var(--accent)" size={20} /> Editar Información de la Orden de Servicio: {editingOrderData.numeroOrden}
              </h3>
              <button onClick={() => { setShowOrderEditModal(false); setEditingOrderData(null); }} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveOrderEdit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* SECCIÓN 1: DATOS PRINCIPALES DE LA ORDEN */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  📌 Identificadores de la Orden
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Número de Orden</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.numeroOrden}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, numeroOrden: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Cotización Aprobada No.</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.numeroCotizacion}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, numeroCotizacion: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Fecha de la Orden</label>
                    <input
                      type="date"
                      className="form-input"
                      value={editingOrderData.fechaOrden}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, fechaOrden: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Fecha Estimada Entrega</label>
                    <input
                      type="date"
                      className="form-input"
                      value={editingOrderData.fechaEntregaEstimada}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, fechaEntregaEstimada: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Estado de la Orden</label>
                    <select
                      className="form-select"
                      value={editingOrderData.estado}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, estado: e.target.value })}
                    >
                      <option value="Registrada">Registrada</option>
                      <option value="En Proceso">En Proceso</option>
                      <option value="Completada">Completada</option>
                      <option value="Facturada">Facturada</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Atendido Por (Personal LSMCH)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.atendidoPor}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, atendidoPor: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 2: DATOS DEL CLIENTE */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  🏢 Datos del Cliente
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Nombre del Cliente / Empresa</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.clientNombre}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, clientNombre: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">RUC</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.clientRuc}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, clientRuc: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">D.V.</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.clientDv}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, clientDv: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Teléfono</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.clientTelefono}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, clientTelefono: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Correo Electrónico</label>
                    <input
                      type="email"
                      className="form-input"
                      value={editingOrderData.clientEmail}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, clientEmail: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Dirección del Cliente</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.clientDireccion}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, clientDireccion: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 3: PROYECTO Y UBICACIÓN */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  🏗️ Datos del Proyecto
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Nombre del Proyecto</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.proyecto}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, proyecto: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Ubicación del Proyecto</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.ubicacionProyecto}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, ubicacionProyecto: e.target.value })}
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                      <label className="form-label" style={{ margin: 0 }}>Responsable de la Solicitud</label>
                      <button
                        type="button"
                        onClick={() => {
                          const val = prompt('Ingrese el nombre del nuevo Responsable de la Solicitud:');
                          if (val && val.trim()) {
                            handleAddRequestResponsible(val.trim());
                            setEditingOrderData({ ...editingOrderData, responsableProyecto: val.trim() });
                          }
                        }}
                        style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        + Añadir Nuevo
                      </button>
                    </div>
                    <select
                      className="form-select"
                      value={editingOrderData.responsableProyecto || ''}
                      onChange={(e) => {
                        if (e.target.value === '__ADD_NEW__') {
                          const val = prompt('Ingrese el nombre del nuevo Responsable de la Solicitud:');
                          if (val && val.trim()) {
                            handleAddRequestResponsible(val.trim());
                            setEditingOrderData({ ...editingOrderData, responsableProyecto: val.trim() });
                          }
                        } else {
                          setEditingOrderData({ ...editingOrderData, responsableProyecto: e.target.value });
                        }
                      }}
                    >
                      <option value="">-- Seleccionar Responsable de la Solicitud --</option>
                      {requestResponsiblesList.map((resp, idx) => (
                        <option key={idx} value={resp}>
                          {resp}
                        </option>
                      ))}
                      <option value="__ADD_NEW__" style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                        + Añadir Nuevo Responsable...
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Celular de Contacto</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.celular}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, celular: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 4: TIPO DE SERVICIO Y MODALIDAD DE EJECUCIÓN */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  ⚙️ Tipo de Servicio y Ejecución
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Tipo de Servicio</label>
                    <select
                      className="form-select"
                      value={editingOrderData.tipoServicio}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, tipoServicio: e.target.value })}
                    >
                      <option value="Ensayos">Ensayos</option>
                      <option value="Muestreo">Muestreo</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Efectuado Por</label>
                    <select
                      className="form-select"
                      value={editingOrderData.efectuadoPor}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, efectuadoPor: e.target.value })}
                    >
                      <option value="Laboratorio">Laboratorio</option>
                      <option value="Inspección">Inspección</option>
                      <option value="Cliente">Cliente</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECCIÓN 5: METODOLOGÍA, SUBCONTRATACIÓN Y CALIDAD */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  📜 Metodología, Calidad y Desviaciones
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Metodología: Métodos / Normas / Otros</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: ASTM D422, ASTM D4318, AASHTO T99"
                      value={editingOrderData.metodologia}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, metodologia: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Subcontratación</label>
                    <select
                      className="form-select"
                      value={editingOrderData.subcontratacion}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, subcontratacion: e.target.value })}
                    >
                      <option value="No">No</option>
                      <option value="Sí">Sí</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Detalle de Subcontratación</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.subcontratacionDetalle}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, subcontratacionDetalle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Solicitud de Declaración de Conformidad</label>
                    <select
                      className="form-select"
                      value={editingOrderData.conformidad}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, conformidad: e.target.value })}
                    >
                      <option value="No">No</option>
                      <option value="Sí">Sí</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Especificación o Norma de Conformidad</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.especificacionNorma}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, especificacionNorma: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Regla de Decisión</label>
                    <select
                      className="form-select"
                      value={editingOrderData.reglaDecision}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, reglaDecision: e.target.value })}
                    >
                      <option value="No Aplica">No Aplica</option>
                      <option value="Acordada">Acordada con el cliente</option>
                      <option value="Inherente">Inherente a la especificación o norma solicitada</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Desviación Solicitada por Cliente</label>
                    <select
                      className="form-select"
                      value={editingOrderData.desviacion}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, desviacion: e.target.value })}
                    >
                      <option value="No">No</option>
                      <option value="Sí">Sí</option>
                    </select>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Detalle de Desviación (si respuesta es SÍ)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.desviacionDetalle}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, desviacionDetalle: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 6: OBSERVACIONES DE TRABAJO */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  📝 Observaciones de Trabajo
                </h4>
                <textarea
                  className="form-input"
                  rows="3"
                  placeholder="Instrucciones u observaciones especiales para laboratorio..."
                  value={editingOrderData.observaciones}
                  onChange={(e) => setEditingOrderData({ ...editingOrderData, observaciones: e.target.value })}
                />
              </div>

              {/* SECCIÓN 7: FACTURACIÓN Y ADMINISTRACIÓN */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  💰 Datos Administrativos y Financieros
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Costo Total (B/.)</label>
                    <LabNumberInput
                      canonical
                      value={editingOrderData.costoTotal}
                      onChange={(value) => setEditingOrderData({ ...editingOrderData, costoTotal: value, montoTotal: value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Comprobante de Venta No.</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.comprobanteVenta}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, comprobanteVenta: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Informe LSMCH No.</span>
                      {getNextReportNumber && (
                        <button
                          type="button"
                          onClick={() => {
                            const qty = parseInt(editingOrderData.cantidadInformes || 1, 10) || 1;
                            const res = getNextReportNumber(qty, serviceOrders, null, editingOrderData.id, null);
                            setEditingOrderData({
                              ...editingOrderData,
                              informeLsmch: res.reportString,
                              informesList: res.list,
                            });
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--accent)',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                          title="Auto-asignar próximo consecutivo de informe disponible"
                        >
                          ⚡ Asignar Consecutivo
                        </button>
                      )}
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.informeLsmch || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const qty = parseInt(editingOrderData.cantidadInformes || 1, 10) || 1;
                        if (getNextReportNumber) {
                          const res = getNextReportNumber(qty, serviceOrders, null, editingOrderData.id, val);
                          setEditingOrderData({
                            ...editingOrderData,
                            informeLsmch: val,
                            informesList: res.list,
                          });
                        } else {
                          setEditingOrderData({ ...editingOrderData, informeLsmch: val });
                        }
                      }}
                      placeholder="Ej: INF-LSMCH-001-2026"
                    />
                  </div>
                  <div>
                    <label className="form-label">Cantidad de Informes</label>
                    <LabNumberInput
                      canonical integer
                      min="1"
                      value={editingOrderData.cantidadInformes || 1}
                      onChange={(value) => {
                        const newQty = parseInt(value, 10) || 1;
                        if (getNextReportNumber) {
                          const res = getNextReportNumber(
                            newQty,
                            serviceOrders,
                            null,
                            editingOrderData.id,
                            editingOrderData.informeLsmch
                          );
                          setEditingOrderData({
                            ...editingOrderData,
                            cantidadInformes: newQty,
                            informeLsmch: res.reportString,
                            informesList: res.list,
                          });
                        } else {
                          setEditingOrderData({ ...editingOrderData, cantidadInformes: newQty });
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="form-label">Documento Relacionado</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingOrderData.documentoRelacionado}
                      onChange={(e) => setEditingOrderData({ ...editingOrderData, documentoRelacionado: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={!!editingOrderData.cancela}
                        onChange={(e) => setEditingOrderData({ ...editingOrderData, cancela: e.target.checked })}
                      />
                      Cancela (100%)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={!!editingOrderData.apoyoInstitucional}
                        onChange={(e) => setEditingOrderData({ ...editingOrderData, apoyoInstitucional: e.target.checked })}
                      />
                      Apoyo Institucional
                    </label>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button type="button" onClick={() => { setShowOrderEditModal(false); setEditingOrderData(null); }} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}>
                  <Check size={16} /> Guardar Cambios en la Orden
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL DE IMPRESIÓN REGISTRO CONSECUTIVO DE INFORMES (RA-LSMCH-005) ================= */}
      {showReportControlPrintModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '1050px', width: '95%', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Printer color="var(--primary)" size={20} /> Registro Consecutivo de Informes de Resultados (RA-LSMCH-005)
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => window.print()} className="btn btn-primary">
                  <Printer size={16} /> Imprimir / Guardar en PDF
                </button>
                <button onClick={() => setShowReportControlPrintModal(false)} className="btn btn-secondary">
                  <X size={16} /> Cerrar
                </button>
              </div>
            </div>

            {/* DOCUMENTO IMPRESO OFICIAL UTP */}
            <div className="printable-report" style={{ background: '#ffffff', color: '#000000', padding: '1.5rem', fontFamily: 'Arial, sans-serif' }}>
              {/* ENCABEZADO OFICIAL */}
              <OfficialPrintHeader
                code="RA-LSMCH-005"
                revision="Revisión 03"
                title="REGISTRO CONSECUTIVO DE INFORMES DE RESULTADOS"
                marginBottom="1rem"
              />

              {/* TABLA CONSECUTIVA DE INFORMES */}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', marginBottom: '1.5rem' }}>
                <thead>
                  <tr style={{ background: '#f3f4f6' }}>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>N° Consecutivo Informe</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>N° Orden Servicio</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'left' }}>Cliente / Razón Social</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'left' }}>Proyecto / Ensayos</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>OS Realizada por</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'left' }}>Responsable de Solicitud</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>Fecha Orden</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {flatReportsRegistry.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ border: '1px solid #000', padding: '1rem', textAlign: 'center' }}>
                        No hay informes registrados en la base de datos de LSMCH.
                      </td>
                    </tr>
                  ) : (
                    flatReportsRegistry.map((rep, idx) => (
                      <tr key={rep.id || idx}>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', fontWeight: 'bold', textAlign: 'center', fontFamily: 'monospace' }}>
                          {rep.numeroInforme}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'center', fontFamily: 'monospace' }}>
                          {rep.numeroOrden}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', fontWeight: 'bold' }}>
                          {rep.clientNombre}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem' }}>
                          {rep.proyecto}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'center' }}>
                          {rep.atendidoPor}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem' }}>
                          {rep.responsableSolicitud}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'center' }}>
                          {rep.fechaOrden}
                        </td>
                        <td style={{ border: '1px solid #000', padding: '0.35rem', textAlign: 'center', fontWeight: 'bold' }}>
                          {rep.estado}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* SECCIÓN DE FIRMAS Y PIE DE PÁGINA */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', fontSize: '0.75rem' }}>
                <div style={{ textAlign: 'center', width: '220px' }}>
                  <div style={{ borderBottom: '1px solid #000', marginBottom: '0.25rem' }} />
                  <div>Revisado por (Técnico LSMCH)</div>
                </div>
                <div style={{ textAlign: 'center', width: '220px' }}>
                  <div style={{ borderBottom: '1px solid #000', marginBottom: '0.25rem' }} />
                  <div>Aprobado por (Jefe de Laboratorio)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL IMPRESIÓN PEDIDO DEL CLIENTE (RA-LSMCH-037) ================= */}
      {selectedPedidoForPrint && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '950px', width: '95%', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Printer color="var(--primary)" size={20} /> Pedido del Cliente (RA-LSMCH-037) - {selectedPedidoForPrint.numeroPedido}
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => window.print()} className="btn btn-primary">
                  <Printer size={16} /> Imprimir / PDF
                </button>
                <button onClick={() => setSelectedPedidoForPrint(null)} className="btn btn-secondary">
                  <X size={16} /> Cerrar
                </button>
              </div>
            </div>

            {/* DOCUMENTO IMPRESO OFICIAL UTP / LSMCH - RA-LSMCH-037 */}
            <div className="printable-report" style={{ background: '#ffffff', color: '#000000', padding: '1.5rem', fontFamily: 'Arial, sans-serif' }}>
              {/* ENCABEZADO FORMATO OFICIAL */}
              <OfficialPrintHeader
                code="RA-LSMCH-037"
                revision="Revisión 01"
                title="PEDIDOS DE LOS CLIENTES"
                marginBottom="0.5rem"
              />

              <div style={{ fontSize: '0.75rem', marginBottom: '0.5rem', fontStyle: 'italic' }}>
                El cliente o personal del Laboratorio debe completar este formulario y entregarlo al Laboratorio. Posteriormente se le enviará al cliente la respuesta.
              </div>

              {/* TABLA DE CAMPOS DE INFORMACIÓN */}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', marginBottom: '1rem' }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', width: '38%', background: '#fafafa' }}>Pedido No.:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold' }}>{selectedPedidoForPrint.numeroPedido}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>Fecha del pedido:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.fechaPedido}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>Nombre del Cliente:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold' }}>{selectedPedidoForPrint.clientNombre}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>Dirección de la empresa:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.clientDireccion || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>RUC:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.clientRuc || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>DV:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.clientDv || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>Proyecto:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.proyecto || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>Ubicación del Proyecto:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.ubicacionProyecto || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>Teléfono:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.clientTelefono || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>
                      Responsable del proyecto o contacto, de ser diferentes colocar ambos nombres:
                    </td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.clientContacto || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>Celular del responsable / contacto:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.clientCelular || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem', fontWeight: 'bold', background: '#fafafa' }}>e-mail del responsable / contacto:</td>
                    <td style={{ border: '1px solid #000', padding: '0.35rem 0.5rem' }}>{selectedPedidoForPrint.clientEmail || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>

              {/* SECCIÓN DATOS DE ENSAYOS */}
              <div style={{ fontWeight: 'bold', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
                DATOS DE ENSAYOS <span style={{ fontWeight: 'normal', fontSize: '0.72rem' }}>(de conocerlos rellene esta tabla, sino pase a las OBSERVACIONES e indique lo que necesita conocer o verificar del producto a ensayar).</span>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', marginBottom: '1rem' }}>
                <thead>
                  <tr style={{ background: '#f3f4f6' }}>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', width: '5%', textAlign: 'center' }}>#</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', width: '40%', textAlign: 'left' }}>Ensayos</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', width: '20%', textAlign: 'center' }}>Tipo de Muestra</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', width: '15%', textAlign: 'center' }}>Cantidad de ensayos</th>
                    <th style={{ border: '1px solid #000', padding: '0.4rem', width: '20%', textAlign: 'center' }}>Norma / Método</th>
                  </tr>
                </thead>
                <tbody>
                  {(!selectedPedidoForPrint.items || selectedPedidoForPrint.items.length === 0) ? (
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>1</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem' }}>Ensayos Generales de Laboratorio</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>Suelo / Concreto</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>1</td>
                      <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>ASTM / AASHTO</td>
                    </tr>
                  ) : (
                    selectedPedidoForPrint.items.map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center', fontWeight: 'bold' }}>{idx + 1}</td>
                        <td style={{ border: '1px solid #000', padding: '0.4rem' }}>{item.ensayoNombre || item.ensayo || 'N/A'}</td>
                        <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>{item.tipoMuestra || 'N/A'}</td>
                        <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>{item.cantidad || 1}</td>
                        <td style={{ border: '1px solid #000', padding: '0.4rem', textAlign: 'center' }}>{item.normaMetodo || item.norma || 'ASTM'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* SECCIÓN OBSERVACIONES */}
              <div style={{ border: '1px solid #000', padding: '0.5rem', marginBottom: '1rem', minHeight: '60px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '0.78rem', marginBottom: '0.2rem' }}>OBSERVACIONES:</div>
                <div style={{ fontSize: '0.78rem', whiteSpace: 'pre-wrap' }}>
                  {selectedPedidoForPrint.observaciones || 'Sin observaciones adicionales.'}
                </div>
              </div>

              {/* SECCIÓN PARA USO INTERNO DEL LSMCH */}
              <div style={{ border: '1px dashed #000', padding: '0.75rem', fontSize: '0.75rem', background: '#fafafa' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>PARA USO INTERNO DEL LSMCH</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                  <div>
                    <strong>Atendido por:</strong> <span style={{ textDecoration: 'underline', fontWeight: 'bold' }}>{selectedPedidoForPrint.atendidoPor || 'Carmen Jurado'}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong>Este Pedido paso a Cotización:</strong> <span style={{ borderBottom: '1px solid #000', padding: '0 0.5rem', fontWeight: 'bold' }}>{selectedPedidoForPrint.pasaACotizacion || 'Sí'}</span>
                  </div>
                </div>
                <div style={{ marginTop: '0.5rem', textAlign: 'right' }}>
                  <strong>Si el pedido pasa a cotización indique el Numero de Cotización:</strong><br />
                  <span style={{ fontSize: '0.82rem', fontWeight: 'bold' }}>
                    No. De Cotización: <span style={{ borderBottom: '1px solid #000', padding: '0 0.5rem' }}>{selectedPedidoForPrint.numeroCotizacion || 'LSMCH-001-2026'}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL CREAR / EDITAR PEDIDO DE CLIENTE (RA-LSMCH-037) ================= */}
      {showPedidoModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '900px', width: '95%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingBag color="var(--primary)" size={20} />
                {editingPedido ? 'Editar Pedido del Cliente (RA-LSMCH-037)' : 'Nuevo Pedido del Cliente (RA-LSMCH-037)'}
              </h3>
              <button onClick={() => setShowPedidoModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSavePedido(); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* SELECCIONAR CLIENTE REGISTRADO (OPCIONAL) */}
              <div style={{ background: 'var(--bg-surface)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <label className="form-label" style={{ fontWeight: 'bold', color: 'var(--primary)', marginBottom: '0.35rem' }}>
                  ⚡ Cargar Datos de Cliente Registrado
                </label>
                <select
                  className="form-select"
                  onChange={(e) => {
                    const cid = e.target.value;
                    if (!cid) return;
                    const c = (clients || []).find((item) => String(item.id) === String(cid));
                    if (c) {
                      setPedidoFormData((prev) => ({
                        ...prev,
                        clientNombre: c.nombreEmpresa || '',
                        clientRuc: c.ruc || '',
                        clientDv: c.dv || '',
                        clientDireccion: c.direccion || '',
                        clientTelefono: c.telefono || '',
                        clientContacto: c.contactoNombre || c.responsableProyecto || '',
                        clientCelular: c.celular || c.telefono || '',
                        clientEmail: c.email || '',
                      }));
                    }
                  }}
                >
                  <option value="">-- Seleccionar cliente de la lista para auto-completar --</option>
                  {(clients || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombreEmpresa} {c.ruc ? `(RUC: ${c.ruc})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* SECCIÓN 1: ENCABEZADO Y CLIENTE */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                <div>
                  <label className="form-label">Pedido No. *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.numeroPedido}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, numeroPedido: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Fecha del Pedido *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={pedidoFormData.fechaPedido}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, fechaPedido: e.target.value })}
                    required
                  />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Nombre del Cliente *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.clientNombre}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientNombre: e.target.value })}
                    placeholder="Ej. Constructora Chiriquí S.A."
                    required
                  />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Dirección de la empresa</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.clientDireccion}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientDireccion: e.target.value })}
                    placeholder="Ej. Calle 4ta Este, David, Chiriquí"
                  />
                </div>
                <div>
                  <label className="form-label">RUC</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.clientRuc}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientRuc: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">DV</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.clientDv}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientDv: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Teléfono</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.clientTelefono}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientTelefono: e.target.value })}
                  />
                </div>
              </div>

              {/* SECCIÓN 2: DATOS DEL PROYECTO Y CONTACTO */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  🏗️ Datos del Proyecto y Contacto
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Proyecto</label>
                    <input
                      type="text"
                      className="form-input"
                      value={pedidoFormData.proyecto}
                      onChange={(e) => setPedidoFormData({ ...pedidoFormData, proyecto: e.target.value })}
                      placeholder="Ej. Estudio de Suelos para Residencia"
                    />
                  </div>
                  <div>
                    <label className="form-label">Ubicación del Proyecto</label>
                    <input
                      type="text"
                      className="form-input"
                      value={pedidoFormData.ubicacionProyecto}
                      onChange={(e) => setPedidoFormData({ ...pedidoFormData, ubicacionProyecto: e.target.value })}
                      placeholder="Ej. Boquete, Chiriquí"
                    />
                  </div>
                  <div>
                    <label className="form-label">Responsable del proyecto / Contacto</label>
                    <input
                      type="text"
                      className="form-input"
                      value={pedidoFormData.clientContacto}
                      onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientContacto: e.target.value })}
                      placeholder="Ej. Ing. Amir Atencio"
                    />
                  </div>
                  <div>
                    <label className="form-label">Celular del Responsable</label>
                    <input
                      type="text"
                      className="form-input"
                      value={pedidoFormData.clientCelular}
                      onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientCelular: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">e-mail del Responsable / Contacto</label>
                    <input
                      type="email"
                      className="form-input"
                      value={pedidoFormData.clientEmail}
                      onChange={(e) => setPedidoFormData({ ...pedidoFormData, clientEmail: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 3: DATOS DE ENSAYOS */}
              <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h4 style={{ margin: 0, color: 'var(--primary)', fontSize: '0.9rem' }}>
                    🧪 Datos de Ensayos Solicitados
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setPedidoFormData((prev) => ({
                        ...prev,
                        items: [
                          ...prev.items,
                          { id: 'ITEM-' + Date.now(), ensayoNombre: '', tipoMuestra: 'Suelo', cantidad: 1, normaMetodo: 'ASTM / AASHTO' }
                        ],
                      }));
                    }}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                  >
                    <Plus size={14} /> Añadir Ensayo
                  </button>
                </div>

                {(!pedidoFormData.items || pedidoFormData.items.length === 0) ? (
                  <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    No ha agregado ensayos a este pedido. Haga clic en "+ Añadir Ensayo".
                  </div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                    <thead>
                      <tr style={{ background: 'var(--border-color)', textTransform: 'uppercase', fontSize: '0.72rem' }}>
                        <th style={{ padding: '0.4rem', textAlign: 'center' }}>#</th>
                        <th style={{ padding: '0.4rem', textAlign: 'left' }}>Ensayos</th>
                        <th style={{ padding: '0.4rem', textAlign: 'left' }}>Tipo de Muestra</th>
                        <th style={{ padding: '0.4rem', textAlign: 'center', width: '90px' }}>Cantidad</th>
                        <th style={{ padding: '0.4rem', textAlign: 'left' }}>Norma / Método</th>
                        <th style={{ padding: '0.4rem', textAlign: 'center', width: '50px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pedidoFormData.items.map((item, idx) => (
                        <tr key={item.id || idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.35rem', textAlign: 'center', fontWeight: 'bold' }}>{idx + 1}</td>
                          <td style={{ padding: '0.35rem' }}>
                            <input
                              type="text"
                              className="form-input"
                              style={{ padding: '0.25rem 0.4rem', fontSize: '0.8rem' }}
                              value={item.ensayoNombre || item.ensayo || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setPedidoFormData((prev) => {
                                  const list = [...prev.items];
                                  list[idx] = { ...list[idx], ensayoNombre: val, ensayo: val };
                                  return { ...prev, items: list };
                                });
                              }}
                              placeholder="Nombre del ensayo"
                            />
                          </td>
                          <td style={{ padding: '0.35rem' }}>
                            <input
                              type="text"
                              className="form-input"
                              style={{ padding: '0.25rem 0.4rem', fontSize: '0.8rem' }}
                              value={item.tipoMuestra || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setPedidoFormData((prev) => {
                                  const list = [...prev.items];
                                  list[idx] = { ...list[idx], tipoMuestra: val };
                                  return { ...prev, items: list };
                                });
                              }}
                              placeholder="Ej. Suelo, Concreto"
                            />
                          </td>
                          <td style={{ padding: '0.35rem' }}>
                            <LabNumberInput
                              canonical integer
                              min="1"
                              style={{ padding: '0.25rem 0.4rem', fontSize: '0.8rem', textAlign: 'center' }}
                              value={item.cantidad || 1}
                              onChange={(value) => {
                                const val = parseInt(value, 10) || 1;
                                setPedidoFormData((prev) => {
                                  const list = [...prev.items];
                                  list[idx] = { ...list[idx], cantidad: val };
                                  return { ...prev, items: list };
                                });
                              }}
                            />
                          </td>
                          <td style={{ padding: '0.35rem' }}>
                            <input
                              type="text"
                              className="form-input"
                              style={{ padding: '0.25rem 0.4rem', fontSize: '0.8rem' }}
                              value={item.normaMetodo || item.norma || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setPedidoFormData((prev) => {
                                  const list = [...prev.items];
                                  list[idx] = { ...list[idx], normaMetodo: val, norma: val };
                                  return { ...prev, items: list };
                                });
                              }}
                              placeholder="Ej. ASTM D422"
                            />
                          </td>
                          <td style={{ padding: '0.35rem', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setPedidoFormData((prev) => ({
                                  ...prev,
                                  items: prev.items.filter((_, i) => i !== idx),
                                }));
                              }}
                              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                              title="Eliminar fila"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* SECCIÓN 4: OBSERVACIONES Y USO INTERNO */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Observaciones</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={pedidoFormData.observaciones}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, observaciones: e.target.value })}
                    placeholder="Instrucciones especiales o verificación de producto..."
                  />
                </div>
                <div>
                  <label className="form-label">Atendido por (LSMCH)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.atendidoPor}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, atendidoPor: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Este Pedido paso a Cotización</label>
                  <select
                    className="form-select"
                    value={pedidoFormData.pasaACotizacion}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, pasaACotizacion: e.target.value })}
                  >
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">No. De Cotización Relacionada</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pedidoFormData.numeroCotizacion}
                    onChange={(e) => setPedidoFormData({ ...pedidoFormData, numeroCotizacion: e.target.value })}
                    placeholder="Ej. LSMCH-001-2026"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button type="button" onClick={() => setShowPedidoModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}>
                  <Check size={16} /> {editingPedido ? 'Guardar Cambios' : 'Crear Pedido del Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const headerCelesteStyle = {
  background: '#e0f2fe',
  color: '#0369a1',
  padding: '0.4rem 0.6rem',
  fontWeight: 'bold',
  fontSize: '0.88rem',
  border: '1px solid #000',
  textTransform: 'uppercase',
};
