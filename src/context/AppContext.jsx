import { formatFixedNumber } from '../data/labNumbers';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  INITIAL_EQUIPMENT,
  INITIAL_CALIBRATIONS,
  INITIAL_MAINTENANCES,
  INITIAL_AUDIT_LOGS,
  INITIAL_ACQUISITIONS,
  INITIAL_VERIFICATIONS_RT008,
  INITIAL_SAMPLES,
  INITIAL_CLIENTS,
  INITIAL_SERVICES_CATALOG,
  INITIAL_QUOTATIONS,
  INITIAL_SERVICE_ORDERS,
  INITIAL_CLIENT_ORDERS,
  INITIAL_CALIBRATION_REPORTS,
  INITIAL_SGC_DOCUMENTS,
  SGC_DOCUMENT_TYPES,
  MOVILIZACION_ZONAS_CATALOG,
  ROLES,
  EQUIPMENT_STATUS,
  CALIBRATION_STATUS,
  CATEGORIES,
  LAB_INFO,
} from '../data/initialData';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const formatServiceCode = (code, fallbackIndex = 1) => {
  if (code === undefined || code === null || String(code).trim() === '') {
    return String(fallbackIndex).padStart(4, '0');
  }
  const str = String(code).trim();
  // Pure digits (e.g. "1", "2", "15", "001") -> pad to 4 digits ("0001", "0002", "0015")
  if (/^\d+$/.test(str)) {
    return str.padStart(4, '0');
  }
  // Old prefix (e.g. "ENS-SU-001", "ENS-001") -> extract digits and pad to 4
  if (/^ENS-/i.test(str)) {
    const digits = str.replace(/[^0-9]/g, '');
    if (digits) return digits.padStart(4, '0');
  }
  return str;
};

export const calculateCalibrationStatus = (nextCalibrationDate) => {
  if (!nextCalibrationDate) return CALIBRATION_STATUS.NO_APLICA;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dueDate = new Date(nextCalibrationDate);
  dueDate.setHours(0, 0, 0, 0);
  
  const diffTime = dueDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return CALIBRATION_STATUS.VENCIDO;
  } else if (diffDays <= 30) {
    return CALIBRATION_STATUS.PROXIMO;
  } else {
    return CALIBRATION_STATUS.VIGENTE;
  }
};

export const fixGarbledAccents = (str) => {
  if (!str || typeof str !== 'string') return str || '';
  let s = str;

  // 1. Reemplazar secuencias UTF-8 mal decodificadas como ISO-8859-1 / ANSI
  const utf8Replacements = [
    [/Ã¡/g, 'á'], [/Ã©/g, 'é'], [/Ã­/g, 'í'], [/Ã³/g, 'ó'], [/Ãº/g, 'ú'],
    [/Ã/g, 'Á'], [/Ã‰/g, 'É'], [/Ã/g, 'Í'], [/Ã“/g, 'Ó'], [/Ãš/g, 'Ú'],
    [/Ã±/g, 'ñ'], [/ÃÑ/g, 'Ñ'], [/Â°/g, '°'], [/Â/g, ''],
    [/Ã /g, 'à'], [/Ã¨/g, 'è'], [/Ã¬/g, 'ì'], [/Ã²/g, 'ò'], [/Ã¹/g, 'ù'],
    [/â€“/g, '–'], [/â€”/g, '—'], [/â€œ/g, '"'], [/â€/g, '"'], [/â€™/g, "'"]
  ];
  utf8Replacements.forEach(([pattern, replacement]) => {
    s = s.replace(pattern, replacement);
  });

  // 2. Corregir Chiriquí y Panamá (idempotente para evitar duplicación de tildes Chiriquííí)
  s = s.replace(/\bChiriqu[iíïì\uFFFD\?]*\b/gi, 'Chiriquí');
  s = s.replace(/\bChiriqu\b/gi, 'Chiriquí');
  s = s.replace(/Chiriquí+/g, 'Chiriquí');

  s = s.replace(/\bPanam[aáäà\uFFFD\?]*\b/gi, 'Panamá');
  s = s.replace(/\bPanam\b/gi, 'Panamá');
  s = s.replace(/Panamá+/g, 'Panamá');

  // 3. Corregir palabras terminadas en -ción / -sión
  s = s.replace(/\b([a-zA-ZáéíóúÁÉÍÓÚñÑ]+(?:ci|si))(?:[\uFFFD\?]||\s)?(?:o|ó)+n\b/gi, (match, prefix) => {
    if (prefix === prefix.toUpperCase()) return prefix + 'ÓN';
    return prefix + 'ón';
  });
  s = s.replace(/ón+/g, 'ón');

  // 4. Reemplazos de palabras y nombres comunes con tildes (á, é, í, ó, ú, ñ)
  const wordReplacements = [
    [/\bUrbanizacin\b/gi, 'Urbanización'],
    [/\bUrbanizacion\b/gi, 'Urbanización'],
    [/\bUrbanizaci[\uFFFD\?]n\b/gi, 'Urbanización'],
    [/\bRio\b/g, 'Río'],
    [/\brio\b/g, 'río'],
    [/\bRios\b/g, 'Ríos'],
    [/\brios\b/g, 'ríos'],
    [/\bR[\uFFFD\?]o\b/gi, 'Río'],
    [/\bR[\uFFFD\?]os\b/gi, 'Ríos'],
    [/\bVia\b/g, 'Vía'],
    [/\bvia\b/g, 'vía'],
    [/\bVias\b/g, 'Vías'],
    [/\bvias\b/g, 'vías'],
    [/\bV[\uFFFD\?]a\b/gi, 'Vía'],
    [/\bPublica\b/g, 'Pública'],
    [/\bpublica\b/g, 'pública'],
    [/\bPublicas\b/g, 'Públicas'],
    [/\bpublicas\b/g, 'públicas'],
    [/\bPublico\b/g, 'Público'],
    [/\bpublico\b/g, 'público'],
    [/\bPublicos\b/g, 'Públicos'],
    [/\bpublicos\b/g, 'públicos'],
    [/\bP[\uFFFD\?]blicas?\b/gi, (m) => m.toLowerCase().startsWith('p') ? 'pública' : 'Pública'],
    [/\bP[\uFFFD\?]blicos?\b/gi, (m) => m.toLowerCase().startsWith('p') ? 'público' : 'Público'],
    [/\bAnalisis\b/gi, 'Análisis'],
    [/\bAn[\uFFFD\?]lisis\b/gi, 'Análisis'],
    [/\bIngenieria\b/gi, 'Ingeniería'],
    [/\bIngenier[\uFFFD\?]a\b/gi, 'Ingeniería'],
    [/\bTecnologia\b/gi, 'Tecnología'],
    [/\bTecnolog[\uFFFD\?]a\b/gi, 'Tecnología'],
    [/\bCategoria\b/gi, 'Categoría'],
    [/\bCategor[\uFFFD\?]a\b/gi, 'Categoría'],
    [/\bCristaleria\b/gi, 'Cristalería'],
    [/\bCristaler[\uFFFD\?]a\b/gi, 'Cristalería'],
    [/\bContraloria\b/gi, 'Contraloría'],
    [/\bContralor[\uFFFD\?]a\b/gi, 'Contraloría'],
    [/\bProcuraduria\b/gi, 'Procuraduría'],
    [/\bProcuradur[\uFFFD\?]a\b/gi, 'Procuraduría'],
    [/\bConsultoria\b/gi, 'Consultoría'],
    [/\bConsultor[\uFFFD\?]a\b/gi, 'Consultoría'],
    [/\bRodriguez\b/gi, 'Rodríguez'],
    [/\bRodr[\uFFFD\?]guez\b/gi, 'Rodríguez'],
    [/\bGonzalez\b/gi, 'González'],
    [/\bGonz[\uFFFD\?]lez\b/gi, 'González'],
    [/\bMartinez\b/gi, 'Martínez'],
    [/\bMart[\uFFFD\?]nez\b/gi, 'Martínez'],
    [/\bHernandez\b/gi, 'Hernández'],
    [/\bHern[\uFFFD\?]ndez\b/gi, 'Hernández'],
    [/\bFernandez\b/gi, 'Fernández'],
    [/\bFern[\uFFFD\?]ndez\b/gi, 'Fernández'],
    [/\bSanchez\b/gi, 'Sánchez'],
    [/\bS[\uFFFD\?]nchez\b/gi, 'Sánchez'],
    [/\bPerez\b/gi, 'Pérez'],
    [/\bP[\uFFFD\?]rez\b/gi, 'Pérez'],
    [/\bGarcia\b/gi, 'García'],
    [/\bGarc[\uFFFD\?]a\b/gi, 'García'],
    [/\bGutierrez\b/gi, 'Gutiérrez'],
    [/\bGuti[\uFFFD\?]rrez\b/gi, 'Gutiérrez'],
    [/\bJimenez\b/gi, 'Jiménez'],
    [/\bJim[\uFFFD\?]nez\b/gi, 'Jiménez'],
    [/\bVasquez\b/gi, 'Vásquez'],
    [/\bV[\uFFFD\?]squez\b/gi, 'Vásquez'],
    [/\bLopez\b/gi, 'López'],
    [/\bL[\uFFFD\?]pez\b/gi, 'López'],
    [/\bGomez\b/gi, 'Gómez'],
    [/\bG[\uFFFD\?]mez\b/gi, 'Gómez'],
    [/\bDiaz\b/gi, 'Díaz'],
    [/\bD[\uFFFD\?]az\b/gi, 'Díaz'],
    [/\bMunoz\b/gi, 'Muñoz'],
    [/\bMu[\uFFFD\?]oz\b/gi, 'Muñoz'],
    [/\bNunez\b/gi, 'Núñez'],
    [/\bNu[\uFFFD\?]ez\b/gi, 'Núñez'],
    [/\bN[\uFFFD\?]\b/g, 'N°'],
    [/\bn[\uFFFD\?]\b/g, 'n°']
  ];

  wordReplacements.forEach(([pattern, replacement]) => {
    s = s.replace(pattern, replacement);
  });

  // 5. Fallback si queda un \uFFFD o ? aislado entre letras
  s = s.replace(/([a-zA-ZáéíóúÁÉÍÓÚñÑ]+)[\uFFFD\?]([a-zA-ZáéíóúÁÉÍÓÚñÑ]+)/g, (match, p1, p2) => {
    if (p2.toLowerCase() === 'n') return p1 + 'ó' + p2;
    if (p2.toLowerCase() === 'a') return p1 + 'í' + p2;
    if (p1.toLowerCase().endsWith('ci') || p1.toLowerCase().endsWith('si')) return p1 + 'ó' + p2;
    return p1 + 'í' + p2;
  });

  return s;
};

export const sanitizeClientData = (c) => {
  if (!c) return c;
  const contacto = fixGarbledAccents(c.contactoNombre || '');
  const resp = fixGarbledAccents(c.responsableProyecto || contacto);
  return {
    ...c,
    nombreEmpresa: fixGarbledAccents(c.nombreEmpresa || ''),
    contactoNombre: contacto,
    responsableProyecto: resp,
    direccion: fixGarbledAccents(c.direccion || ''),
    notas: fixGarbledAccents(c.notas || ''),
    cargo: fixGarbledAccents(c.cargo || ''),
  };
};

export const AppProvider = ({ children }) => {
  const [equipments, setEquipments] = useState(() => {
    const saved = localStorage.getItem('lsmch_equipments');
    let parsed = saved ? JSON.parse(saved) : [...INITIAL_EQUIPMENT];

    // Asegurar que todos los equipos semilla oficializados estén presentes y actualizados
    const existingIndexMap = new Map((parsed || []).map((e, idx) => [e.code, idx]));
    INITIAL_EQUIPMENT.forEach((initEq) => {
      if (!existingIndexMap.has(initEq.code)) {
        parsed.push(initEq);
      } else if (initEq.code === 'LSMCH-EM-001') {
        const idx = existingIndexMap.get(initEq.code);
        parsed[idx] = { ...parsed[idx], ...initEq };
      }
    });

    const seenIds = new Set();
    return parsed.map((eq, idx) => {
      let uniqueId = eq.id;
      if (!uniqueId || seenIds.has(uniqueId)) {
        uniqueId = `EQ-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`;
      }
      seenIds.add(uniqueId);
      return { ...eq, id: uniqueId };
    });
  });

  const [calibrations, setCalibrations] = useState(() => {
    const saved = localStorage.getItem('lsmch_calibrations');
    return saved ? JSON.parse(saved) : INITIAL_CALIBRATIONS;
  });

  const [calibrationReports, setCalibrationReports] = useState(() => {
    const saved = localStorage.getItem('lsmch_calibration_reports');
    return saved ? JSON.parse(saved) : INITIAL_CALIBRATION_REPORTS;
  });

  const [sgcDocuments, setSgcDocuments] = useState(() => {
    const saved = localStorage.getItem('lsmch_sgc_documents');
    return saved ? JSON.parse(saved) : INITIAL_SGC_DOCUMENTS;
  });

  const [sgcDocumentTypes, setSgcDocumentTypes] = useState(() => {
    const saved = localStorage.getItem('lsmch_sgc_document_types');
    return saved ? JSON.parse(saved) : SGC_DOCUMENT_TYPES;
  });

  const [acquisitions, setAcquisitions] = useState(() => {
    const saved = localStorage.getItem('lsmch_acquisitions');
    return saved ? JSON.parse(saved) : INITIAL_ACQUISITIONS;
  });

  const [maintenances, setMaintenances] = useState(() => {
    const saved = localStorage.getItem('lsmch_maintenances');
    return saved ? JSON.parse(saved) : INITIAL_MAINTENANCES;
  });

  const [verificationsRt008, setVerificationsRt008] = useState(() => {
    const saved = localStorage.getItem('lsmch_verifications_rt008');
    return saved ? JSON.parse(saved) : INITIAL_VERIFICATIONS_RT008;
  });

  const [samples, setSamples] = useState(() => {
    const saved = localStorage.getItem('lsmch_samples');
    return saved ? JSON.parse(saved) : INITIAL_SAMPLES;
  });

  const [clients, setClients] = useState(() => {
    let list = [...INITIAL_CLIENTS];
    const saved = localStorage.getItem('lsmch_clients');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingMap = new Map(parsed.map((c) => [c.id || c.nombreEmpresa, c]));
          INITIAL_CLIENTS.forEach((initCli) => {
            if (!existingMap.has(initCli.id) && !existingMap.has(initCli.nombreEmpresa)) {
              parsed.push(initCli);
            }
          });
          list = parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return list.map(sanitizeClientData);
  });

  const [servicesCatalog, setServicesCatalog] = useState(() => {
    let list = [...INITIAL_SERVICES_CATALOG];
    const saved = localStorage.getItem('lsmch_services_catalog');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingMap = new Map(parsed.map((s) => [s.id || s.codigoEnsayo || s.nombre, s]));
          INITIAL_SERVICES_CATALOG.forEach((initSrv) => {
            if (!existingMap.has(initSrv.id) && !existingMap.has(initSrv.nombre)) {
              parsed.push(initSrv);
            }
          });
          list = parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return list.map((s, idx) => ({
      ...s,
      codigoEnsayo: formatServiceCode(s.codigoEnsayo, idx + 1),
    }));
  });

  const [quotations, setQuotations] = useState(() => {
    const saved = localStorage.getItem('lsmch_quotations');
    return saved ? JSON.parse(saved) : INITIAL_QUOTATIONS;
  });

  const [serviceOrders, setServiceOrders] = useState(() => {
    const saved = localStorage.getItem('lsmch_service_orders');
    return saved ? JSON.parse(saved) : INITIAL_SERVICE_ORDERS;
  });

  const [clientOrders, setClientOrders] = useState(() => {
    const saved = localStorage.getItem('lsmch_client_orders');
    return saved ? JSON.parse(saved) : INITIAL_CLIENT_ORDERS;
  });

  useEffect(() => {
    localStorage.setItem('lsmch_client_orders', JSON.stringify(clientOrders));
  }, [clientOrders]);

  const [mobilizationZones, setMobilizationZones] = useState(() => {
    const saved = localStorage.getItem('lsmch_mobilization_zones');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return MOVILIZACION_ZONAS_CATALOG.map((m, idx) => ({
      id: `MOB-ZONE-${idx + 1}`,
      zona: m.zona,
      lugar: m.lugar,
      precio: Number(m.precio) || 0,
    }));
  });

  useEffect(() => {
    localStorage.setItem('lsmch_mobilization_zones', JSON.stringify(mobilizationZones));
  }, [mobilizationZones]);

  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('lsmch_audit_logs');
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch (e) {
      return INITIAL_AUDIT_LOGS;
    }
  });

  const [activeSystemModule, setActiveSystemModule] = useState('clients-services'); // 'clients-services' | 'equipments' | 'samples' | 'hub'
  const [activeClientsTab, setActiveClientsTab] = useState('clients'); // 'clients' | 'catalog' | 'quotations' | 'orders'
  const [currentRole, setCurrentRole] = useState(ROLES.ADMIN);
  const theme = 'light';
  const setTheme = () => {};
  const [activeModule, setActiveModule] = useState('dashboard');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');
  const [selectedEquipmentForResume, setSelectedEquipmentForResume] = useState(null);
  const [selectedAcquisitionForRt008, setSelectedAcquisitionForRt008] = useState(null);

  const DEFAULT_QUOTERS = [
    'Licdo. Ricardo Montero',
    'Licdo. Juan Quiel',
    'Ing. Amir Atencio',
    'Carmen Jurado',
  ];

  const DEFAULT_DELIVERY_TIMES = [
    '24 a 48 horas hábiles',
    '3 a 5 días hábiles',
    '5 a 7 días hábiles',
    '7 a 10 días hábiles',
    '10 a 15 días hábiles',
    '15 a 20 días hábiles',
    '28 días (según edad de curado)',
  ];

  const [quotersList, setQuotersList] = useState(() => {
    try {
      const saved = localStorage.getItem('lsmch_quoters_list');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_QUOTERS;
    } catch {
      return DEFAULT_QUOTERS;
    }
  });

  const [deliveryTimesList, setDeliveryTimesList] = useState(() => {
    try {
      const saved = localStorage.getItem('lsmch_delivery_times_list');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_DELIVERY_TIMES;
    } catch {
      return DEFAULT_DELIVERY_TIMES;
    }
  });

  useEffect(() => {
    localStorage.setItem('lsmch_quoters_list', JSON.stringify(quotersList));
  }, [quotersList]);

  useEffect(() => {
    localStorage.setItem('lsmch_delivery_times_list', JSON.stringify(deliveryTimesList));
  }, [deliveryTimesList]);

  const [categoryTemplates, setCategoryTemplates] = useState(() => {
    const saved = localStorage.getItem('lsmch_category_templates');
    return saved ? JSON.parse(saved) : {
      [CATEGORIES.CRISTALERIA]: [
        { label: 'Capacidad', key: 'capacidad', type: 'text' },
        { label: 'Método o procedimiento de calibración', key: 'metodoCalibracion', type: 'text' },
        { label: 'Método o procedimiento de mantenimiento', key: 'metodoMantenimiento', type: 'text' },
        { label: 'Calibrado por (Empresa)', key: 'calibradoPor', type: 'text' },
      ],
      [CATEGORIES.AUXILIARES]: [
        { label: 'Rangos', key: 'rangos', type: 'text' },
        { label: 'Nombre del Fabricante', key: 'fabricante', type: 'text' },
        { label: 'Ubicación en el Laboratorio', key: 'location', type: 'text' },
      ],
      [CATEGORIES.MEDICION]: [
        { label: 'Rangos o Puntos de Calibración', key: 'rangos', type: 'text' },
        { label: 'Calibrado Por', key: 'calibradoPor', type: 'text' },
      ],
      [CATEGORIES.HERRAMIENTAS]: [
        { label: 'Dimensiones / Especificación', key: 'rangos', type: 'text' },
      ],
    };
  });

  useEffect(() => {
    localStorage.setItem('lsmch_equipments', JSON.stringify(equipments));
  }, [equipments]);

  useEffect(() => {
    localStorage.setItem('lsmch_calibrations', JSON.stringify(calibrations));
  }, [calibrations]);

  useEffect(() => {
    localStorage.setItem('lsmch_calibration_reports', JSON.stringify(calibrationReports));
  }, [calibrationReports]);

  useEffect(() => {
    localStorage.setItem('lsmch_sgc_documents', JSON.stringify(sgcDocuments));
  }, [sgcDocuments]);

  useEffect(() => {
    localStorage.setItem('lsmch_sgc_document_types', JSON.stringify(sgcDocumentTypes));
  }, [sgcDocumentTypes]);

  useEffect(() => {
    localStorage.setItem('lsmch_acquisitions', JSON.stringify(acquisitions));
  }, [acquisitions]);

  useEffect(() => {
    localStorage.setItem('lsmch_maintenances', JSON.stringify(maintenances));
  }, [maintenances]);

  useEffect(() => {
    localStorage.setItem('lsmch_verifications_rt008', JSON.stringify(verificationsRt008));
  }, [verificationsRt008]);

  useEffect(() => {
    localStorage.setItem('lsmch_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('lsmch_samples', JSON.stringify(samples));
  }, [samples]);

  useEffect(() => {
    localStorage.setItem('lsmch_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('lsmch_services_catalog', JSON.stringify(servicesCatalog));
  }, [servicesCatalog]);

  useEffect(() => {
    localStorage.setItem('lsmch_quotations', JSON.stringify(quotations));
  }, [quotations]);

  useEffect(() => {
    localStorage.setItem('lsmch_service_orders', JSON.stringify(serviceOrders));
  }, [serviceOrders]);

  useEffect(() => {
    localStorage.removeItem('lsmch_theme');
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  // Hidratación completa desde PostgreSQL vía Backend REST API (las 16 tablas)
  useEffect(() => {
    let isMounted = true;

    const hydrateFromBackend = async () => {
      const endpoints = [
        ['clients', '/clients'],
        ['equipments', '/equipments'],
        ['auditLogs', '/audit-logs'],
        ['calibrations', '/calibrations'],
        ['calibrationReports', '/calibration-reports'],
        ['maintenances', '/maintenances'],
        ['acquisitions', '/acquisitions'],
        ['verificationsRt008', '/verifications-rt008'],
        ['sgcDocumentTypes', '/sgc-document-types'],
        ['sgcDocuments', '/sgc-documents'],
        ['servicesCatalog', '/services-catalog'],
        ['mobilizationZones', '/mobilization-zones'],
        ['quotations', '/quotations'],
        ['clientOrders', '/client-orders'],
        ['serviceOrders', '/service-orders'],
        ['samples', '/samples'],
        ['appSettings', '/app-settings'],
      ];

      const results = await Promise.allSettled(endpoints.map(([, path]) => api.get(path)));
      if (!isMounted) return;

      const byKey = {};
      endpoints.forEach(([key, path], idx) => {
        const res = results[idx];
        if (res.status === 'fulfilled') {
          byKey[key] = res.value;
        } else {
          console.warn(`[API] No se pudo cargar ${path} desde backend:`, res.reason?.message);
        }
      });

      if (Array.isArray(byKey.clients) && byKey.clients.length > 0) {
        setClients(byKey.clients.map(sanitizeClientData));
      }
      if (Array.isArray(byKey.equipments) && byKey.equipments.length > 0) {
        setEquipments(byKey.equipments);
      }
      if (Array.isArray(byKey.auditLogs) && byKey.auditLogs.length > 0) {
        setAuditLogs(byKey.auditLogs);
      }
      if (Array.isArray(byKey.calibrations) && byKey.calibrations.length > 0) {
        setCalibrations(byKey.calibrations);
      }
      if (Array.isArray(byKey.calibrationReports) && byKey.calibrationReports.length > 0) {
        setCalibrationReports(byKey.calibrationReports);
      }
      if (Array.isArray(byKey.maintenances) && byKey.maintenances.length > 0) {
        setMaintenances(byKey.maintenances);
      }
      if (Array.isArray(byKey.acquisitions) && byKey.acquisitions.length > 0) {
        setAcquisitions(byKey.acquisitions);
      }
      if (Array.isArray(byKey.verificationsRt008) && byKey.verificationsRt008.length > 0) {
        setVerificationsRt008(byKey.verificationsRt008);
      }
      if (Array.isArray(byKey.sgcDocumentTypes) && byKey.sgcDocumentTypes.length > 0) {
        const typesMap = {};
        byKey.sgcDocumentTypes.forEach((t) => {
          if (t?.code) typesMap[t.code] = t;
        });
        setSgcDocumentTypes(typesMap);
      }
      if (Array.isArray(byKey.sgcDocuments) && byKey.sgcDocuments.length > 0) {
        setSgcDocuments(byKey.sgcDocuments);
      }
      if (Array.isArray(byKey.servicesCatalog) && byKey.servicesCatalog.length > 0) {
        setServicesCatalog(
          byKey.servicesCatalog.map((s, idx) => ({
            ...s,
            codigoEnsayo: formatServiceCode(s.codigoEnsayo, idx + 1),
          }))
        );
      }
      if (Array.isArray(byKey.mobilizationZones) && byKey.mobilizationZones.length > 0) {
        setMobilizationZones(byKey.mobilizationZones);
      }
      if (Array.isArray(byKey.quotations) && byKey.quotations.length > 0) {
        setQuotations(byKey.quotations);
      }
      if (Array.isArray(byKey.clientOrders) && byKey.clientOrders.length > 0) {
        setClientOrders(byKey.clientOrders);
      }
      if (Array.isArray(byKey.serviceOrders) && byKey.serviceOrders.length > 0) {
        setServiceOrders(byKey.serviceOrders);
      }
      if (Array.isArray(byKey.samples) && byKey.samples.length > 0) {
        setSamples(byKey.samples);
      }
      if (byKey.appSettings && typeof byKey.appSettings === 'object') {
        if (Array.isArray(byKey.appSettings.quoters) && byKey.appSettings.quoters.length > 0) {
          setQuotersList(byKey.appSettings.quoters);
        } else {
          api.put('/app-settings/quoters', { value: DEFAULT_QUOTERS }).catch(() => {});
        }
        if (Array.isArray(byKey.appSettings.delivery_times) && byKey.appSettings.delivery_times.length > 0) {
          setDeliveryTimesList(byKey.appSettings.delivery_times);
        } else {
          api.put('/app-settings/delivery_times', { value: DEFAULT_DELIVERY_TIMES }).catch(() => {});
        }
      }
    };

    hydrateFromBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  const logAction = (action, details) => {
    const newLog = {
      id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleString('es-PA'),
      user: currentRole.name,
      role: currentRole.key,
      action,
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    api.post('/audit-logs', newLog).catch((err) => {
      console.warn('[API] Error persistiendo audit log:', err.message);
    });
  };

  const addEquipment = (newEqData) => {
    const isIdDuplicate = newEqData.id && equipments.some((e) => e.id === newEqData.id);
    const newId = newEqData.id && !isIdDuplicate
      ? newEqData.id
      : `EQ-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    const equipment = {
      ...newEqData,
      id: newId,
      status: newEqData.status || EQUIPMENT_STATUS.OPERATIVO,
      specifications: newEqData.specifications || {},
    };

    setEquipments((prev) => [equipment, ...prev]);
    api.post('/equipments', equipment).catch((err) => {
      console.warn('[API] Error guardando equipo en backend:', err.message);
    });
    logAction('CREAR_EQUIPO', `Creado equipo ${equipment.code} (${equipment.noActivoUtp}) - ${equipment.name}`);
    return equipment;
  };

  const addMultipleEquipments = (newEquipmentsArray) => {
    if (!newEquipmentsArray || newEquipmentsArray.length === 0) return;

    const formattedList = newEquipmentsArray.map((newEqData, idx) => {
      const isIdDuplicate = newEqData.id && equipments.some((e) => e.id === newEqData.id);
      const newId = newEqData.id && !isIdDuplicate
        ? newEqData.id
        : `EQ-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`;

      return {
        ...newEqData,
        id: newId,
        status: newEqData.status || EQUIPMENT_STATUS.OPERATIVO,
        specifications: newEqData.specifications || {},
      };
    });

    setEquipments((prev) => [...formattedList, ...prev]);
    api.post('/equipments/bulk', { equipments: formattedList }).catch((err) => {
      console.warn('[API] Error importando lote de equipos en backend:', err.message);
    });
    logAction('IMPORTACION_LOTE', `Importados ${formattedList.length} equipos manteniendo el orden original del archivo.`);
  };

  const updateEquipment = (id, updatedFields) => {
    setEquipments((prev) =>
      prev.map((eq) => {
        if (eq.id === id) {
          return { ...eq, ...updatedFields };
        }
        return eq;
      })
    );
    api.put(`/equipments/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando equipo en backend:', err.message);
    });
    logAction('ACTUALIZAR_EQUIPO', `Actualizado registro de equipo ${id}`);
  };

  const deleteEquipment = (id) => {
    const eq = equipments.find((e) => e.id === id);
    setEquipments((prev) => prev.filter((e) => e.id !== id));
    api.delete(`/equipments/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando equipo en backend:', err.message);
    });
    logAction('ELIMINAR_EQUIPO', `Eliminado equipo ${eq?.code || id}`);
  };

  // ELIMINACIÓN MÚLTIPLE EN LOTE
  const deleteMultipleEquipments = (idsArray) => {
    if (!idsArray || idsArray.length === 0) return;
    setEquipments((prev) => prev.filter((e) => !idsArray.includes(e.id)));
    api.post('/equipments/bulk-delete', { ids: idsArray }).catch((err) => {
      console.warn('[API] Error eliminando lote de equipos en backend:', err.message);
    });
    logAction('ELIMINACION_LOTE', `Eliminados ${idsArray.length} equipos del inventario.`);
  };

  const addCalibration = (calData) => {
    const newId = `CAL-${Date.now().toString().slice(-5)}`;
    let nextDate = calData.nextDate;
    if (!nextDate && calData.date && calData.frequencyMonths) {
      const d = new Date(calData.date);
      d.setMonth(d.getMonth() + parseInt(calData.frequencyMonths));
      nextDate = d.toISOString().split('T')[0];
    }

    const calStatus = calculateCalibrationStatus(nextDate);

    const calibration = {
      ...calData,
      id: newId,
      nextDate,
      status: calStatus,
    };

    setCalibrations((prev) => [calibration, ...prev]);
    api.post('/calibrations', calibration).catch((err) => {
      console.warn('[API] Error guardando calibración:', err.message);
    });

    let newEquipmentStatus = EQUIPMENT_STATUS.OPERATIVO;
    if (calData.result === 'Rechazado' || calData.result === 'No Conforme') {
      newEquipmentStatus = EQUIPMENT_STATUS.FUERA_DE_SERVICIO;
    } else if (calStatus === CALIBRATION_STATUS.VENCIDO) {
      newEquipmentStatus = EQUIPMENT_STATUS.EN_CALIBRACION;
    }

    updateEquipment(calData.equipmentId, {
      lastCalibrationDate: calData.date,
      nextCalibrationDate: nextDate,
      calibradoPor: calData.calibradoPor || calData.providerName,
      status: newEquipmentStatus,
    });

    logAction('REGISTRAR_CALIBRACION', `Registrada calibración DT-LSMCH-008 para ${calData.equipmentCode}.`);
  };

  const updateCalibration = (id, updatedFields) => {
    const payload = { ...updatedFields };
    if (updatedFields.nextDate) {
      payload.status = calculateCalibrationStatus(updatedFields.nextDate);
    }
    setCalibrations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...payload } : c))
    );
    api.put(`/calibrations/${encodeURIComponent(id)}`, payload).catch((err) => {
      console.warn('[API] Error actualizando calibración:', err.message);
    });
    logAction('ACTUALIZAR_CALIBRACION', `Actualizado registro de calibración ${id}`);
  };

  const deleteCalibration = (id) => {
    const cal = calibrations.find((c) => c.id === id);
    setCalibrations((prev) => prev.filter((c) => c.id !== id));
    api.delete(`/calibrations/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando calibración:', err.message);
    });
    logAction('ELIMINAR_CALIBRACION', `Eliminado registro de calibración ${cal?.certificateNo || id}`);
  };

  // VINCULACIÓN DE EQUIPOS A PROGRAMA DE CALIBRACIÓN DT-LSMCH-008
  const linkEquipmentsToCalibrationProgram = (equipmentListOrIds) => {
    let targets = [];
    if (Array.isArray(equipmentListOrIds)) {
      targets = typeof equipmentListOrIds[0] === 'string'
        ? equipments.filter((e) => equipmentListOrIds.includes(e.id))
        : equipmentListOrIds;
    } else if (typeof equipmentListOrIds === 'object') {
      targets = [equipmentListOrIds];
    }

    if (!targets || targets.length === 0) return 0;

    const newCalibrations = targets.map((eq, idx) => {
      const lastDate = eq.lastCalibrationDate || new Date().toISOString().split('T')[0];
      let freqMonths = 12;
      if (eq.periodoCalibracion) {
        const match = String(eq.periodoCalibracion).match(/\d+/);
        if (match) freqMonths = parseInt(match[0]);
      }

      const d = new Date(lastDate);
      const validDate = isNaN(d.getTime()) ? new Date() : d;
      validDate.setMonth(validDate.getMonth() + freqMonths);
      const nextDate = validDate.toISOString().split('T')[0];
      const calStatus = calculateCalibrationStatus(nextDate);

      return {
        id: `CAL-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
        equipmentId: eq.id,
        equipmentCode: eq.code,
        noActivoUtp: eq.noActivoUtp || 'No Aplica',
        brandModel: `${eq.fabricante || eq.brand || 'N/A'} / ${eq.model || 'N/A'}`,
        equipmentName: eq.name,
        rangoPuntosCalibracion: eq.capacidad || eq.rangos || 'Puntos de verificación ASTM / ISO',
        calibradoPor: eq.calibradoPor || 'LABM',
        frequencyMonths: freqMonths,
        date: lastDate,
        nextDate: nextDate,
        type: 'Calibración Externa',
        certificateNo: `CERT-UTP-${Date.now().toString().slice(-4)}`,
        result: 'Aprobado',
        uncertainty: '± 0.35%',
        status: calStatus,
      };
    });

    setCalibrations((prev) => [...newCalibrations, ...prev]);
    api.post('/calibrations/bulk', { calibrations: newCalibrations }).catch((err) => {
      console.warn('[API] Error vinculando calibraciones en lote:', err.message);
    });
    logAction('VINCULAR_CALIBRACION', `Vinculados ${newCalibrations.length} equipos al Programa DT-LSMCH-008.`);
    return newCalibrations.length;
  };

  // --- GESTIÓN DE INFORMES / ENTRADA DE CERTIFICADOS DE CALIBRACIÓN (RT-LSMCH-056) ---
  const addCalibrationReport = (reportData) => {
    const newId = `CR-${Date.now()}`;
    const selectedEq = equipments.find((e) => e.id === reportData.equipmentId || e.code === reportData.internalId);

    const initialRevisionRt056 = reportData.revisionRt056 || {
      reqGenerales: {
        numeroCertificado: 'CUMPLE',
        nombreInstrumento: 'CUMPLE',
        identificacionInstrumento: 'CUMPLE',
        noActivo: 'CUMPLE'
      },
      reqIsoComunes: {
        titulo: 'CUMPLE',
        nombreDireccionLab: 'CUMPLE',
        lugarCalibracion: 'CUMPLE',
        identificacionHoja: 'CUMPLE',
        nombreInfoContacto: 'CUMPLE',
        metodoUtilizado: 'CUMPLE',
        identificacionItemCalibrado: 'CUMPLE',
        fechaRecepcion: 'CUMPLE',
        fechaCalibracion: 'CUMPLE',
        fechaEmision: 'CUMPLE',
        planMetodoMuestreo: 'CUMPLE',
        declaracionResultados: 'CUMPLE',
        resultadosCalibracion: 'CUMPLE',
        adicionesExclusiones: 'CUMPLE',
        identificacionAutorizados: 'CUMPLE',
        resultadosExternos: 'CUMPLE'
      },
      reqIsoEspecificos: {
        incertidumbreMedicion: 'CUMPLE',
        condicionesAmbientales: 'CUMPLE',
        declaracionTrazabilidad: 'CUMPLE',
        resultadosAntesAjuste: 'CUMPLE',
        declaracionConformidad: 'CUMPLE',
        opinionesInterpretaciones: 'CUMPLE',
        noRecomiendaIntervalo: 'CUMPLE'
      },
      observaciones: reportData.observaciones || '',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado para uso metrológico. Se actualiza ficha de inventario y etiqueta QR del equipo.',
      revisadoPor: reportData.recibidoPor || currentRole?.name || 'Amir Atencio',
      fechaRevision: reportData.fechaRecepcion || new Date().toISOString().split('T')[0],
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: new Date().toISOString().split('T')[0],
      estadoRevision: 'Aceptado'
    };

    const certFileObj = reportData.fileData ? {
      fileData: reportData.fileData,
      fileName: reportData.fileName || `Certificado-${reportData.certificateNo}.pdf`,
      fileSize: reportData.fileSize || '',
      fileType: reportData.fileType || 'application/pdf',
      certificateNo: reportData.certificateNo,
      uploadDate: reportData.fileUploadDate || new Date().toISOString(),
    } : null;

    const newReport = {
      id: newId,
      equipmentId: selectedEq?.id || reportData.equipmentId || '',
      internalId: selectedEq?.code || reportData.internalId || '',
      equipmentName: selectedEq?.name || reportData.equipmentName || '',
      noActivoUtp: selectedEq?.noActivoUtp || reportData.noActivoUtp || 'No Aplica',
      fechaRecepcion: reportData.fechaRecepcion || new Date().toISOString().split('T')[0],
      certificateNo: reportData.certificateNo || '',
      fechaCalibracion: reportData.fechaCalibracion || '',
      recibidoPor: reportData.recibidoPor || currentRole?.name || 'Amir Atencio',
      calibradoPor: reportData.calibradoPor || selectedEq?.calibradoPor || 'LABM',
      fileData: reportData.fileData || '',
      fileName: reportData.fileName || '',
      fileSize: reportData.fileSize || '',
      fileType: reportData.fileType || '',
      fileUploadDate: reportData.fileUploadDate || (reportData.fileData ? new Date().toISOString() : ''),
      revisionRt056: initialRevisionRt056,
    };

    setCalibrationReports((prev) => [newReport, ...prev]);
    api
      .post('/calibration-reports', newReport)
      .then((saved) => {
        if (saved?.id && saved.fileData) {
          setCalibrationReports((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
        }
      })
      .catch((err) => {
        console.warn('[API] Error guardando certificado RT-056:', err.message);
      });

    // REQUISITO CLAVE: Actualización automática en la base de datos del inventario y Hoja de Vida
    if (selectedEq) {
      let nextDate = '';
      if (reportData.fechaCalibracion) {
        const d = new Date(reportData.fechaCalibracion);
        let months = 12;
        const periodStr = String(selectedEq.periodoCalibracion || '').toLowerCase();
        if (periodStr.includes('24') || periodStr.includes('dos')) months = 24;
        else if (periodStr.includes('6') || periodStr.includes('seis')) months = 6;
        else if (periodStr.includes('3') || periodStr.includes('tres')) months = 3;
        else if (selectedEq.frequencyMonths) months = parseInt(selectedEq.frequencyMonths, 10);
        d.setMonth(d.getMonth() + months);
        nextDate = d.toISOString().split('T')[0];
      }

      const prevCerts = selectedEq.calibrationCertificates || [];
      const updatedCerts = certFileObj ? [certFileObj, ...prevCerts.filter((c) => c.certificateNo !== reportData.certificateNo)] : prevCerts;

      updateEquipment(selectedEq.id, {
        certificateNo: reportData.certificateNo,
        lastCertificate: reportData.certificateNo,
        lastCalibrationDate: reportData.fechaCalibracion,
        nextCalibrationDate: nextDate || selectedEq.nextCalibrationDate,
        calibradoPor: reportData.calibradoPor || selectedEq.calibradoPor,
        certificateFile: certFileObj || selectedEq.certificateFile || null,
        calibrationCertificates: updatedCerts,
        status: selectedEq.status === EQUIPMENT_STATUS.EN_CALIBRACION ? EQUIPMENT_STATUS.OPERATIVO : selectedEq.status,
      });

      // Sincronizar también con el Programa de Calibración DT-LSMCH-008
      const existingCalib = calibrations.find((c) => c.equipmentId === selectedEq.id || c.equipmentCode === selectedEq.code);
      if (existingCalib) {
        updateCalibration(existingCalib.id, {
          certificateNo: reportData.certificateNo,
          date: reportData.fechaCalibracion,
          nextDate: nextDate || existingCalib.nextDate,
          calibradoPor: reportData.calibradoPor || existingCalib.calibradoPor,
          result: 'Aprobado',
        });
      } else {
        addCalibration({
          equipmentId: selectedEq.id,
          equipmentCode: selectedEq.code,
          noActivoUtp: selectedEq.noActivoUtp || 'No Aplica',
          brandModel: `${selectedEq.brand || selectedEq.fabricante || 'N/A'} / ${selectedEq.model || 'N/A'}`,
          equipmentName: selectedEq.name,
          rangoPuntosCalibracion: selectedEq.rangos || 'Puntos según norma ASTM / ISO',
          calibradoPor: reportData.calibradoPor || selectedEq.calibradoPor || 'LABORATORIO ACREDITADO ISO 17025',
          frequencyMonths: selectedEq.periodoCalibracion?.includes('24') ? 24 : 12,
          date: reportData.fechaCalibracion,
          nextDate: nextDate,
          type: 'Calibración Externa',
          certificateNo: reportData.certificateNo,
          result: 'Aprobado',
          uncertainty: '± 0.35%',
        });
      }
    }

    logAction('REGISTRAR_ENTRADA_CERTIFICADO', `Registrada entrada de certificado ${reportData.certificateNo} para ${newReport.internalId} (${newReport.equipmentName}) - Calibración: ${reportData.fechaCalibracion}`);
    return newReport;
  };

  const updateCalibrationReport = (id, updatedFields) => {
    setCalibrationReports((prev) =>
      prev.map((rep) => {
        if (rep.id === id) {
          const updated = { ...rep, ...updatedFields };
          // Si cambiaron el número de certificado, fecha o archivo, sincronizar con el inventario y hoja de vida
          if (updated.equipmentId && (updatedFields.certificateNo || updatedFields.fechaCalibracion || updatedFields.fileData !== undefined)) {
            const eq = equipments.find((e) => e.id === updated.equipmentId);
            if (eq) {
              const eqUpdates = {};
              if (updatedFields.certificateNo) {
                eqUpdates.certificateNo = updatedFields.certificateNo;
                eqUpdates.lastCertificate = updatedFields.certificateNo;
              }
              if (updatedFields.fechaCalibracion) {
                eqUpdates.lastCalibrationDate = updatedFields.fechaCalibracion;
              }
              if (updatedFields.fileData !== undefined) {
                const newFileObj = updatedFields.fileData ? {
                  fileData: updatedFields.fileData,
                  fileName: updatedFields.fileName || `Certificado-${updated.certificateNo}.pdf`,
                  fileSize: updatedFields.fileSize || '',
                  fileType: updatedFields.fileType || 'application/pdf',
                  certificateNo: updatedFields.certificateNo || updated.certificateNo,
                  uploadDate: updatedFields.fileUploadDate || new Date().toISOString(),
                } : null;
                eqUpdates.certificateFile = newFileObj;
                const prevCerts = eq.calibrationCertificates || [];
                if (newFileObj) {
                  eqUpdates.calibrationCertificates = [newFileObj, ...prevCerts.filter((c) => c.certificateNo !== newFileObj.certificateNo)];
                }
              }
              updateEquipment(eq.id, eqUpdates);
            }
          }
          return updated;
        }
        return rep;
      })
    );
    api
      .put(`/calibration-reports/${encodeURIComponent(id)}`, updatedFields)
      .then((saved) => {
        if (saved?.id && saved.fileData) {
          setCalibrationReports((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
        }
      })
      .catch((err) => {
        console.warn('[API] Error actualizando certificado RT-056:', err.message);
      });
    logAction('ACTUALIZAR_ENTRADA_CERTIFICADO', `Actualizado informe de calibración ${id}.`);
  };

  const deleteCalibrationReport = (id) => {
    const rep = calibrationReports.find((r) => r.id === id);
    setCalibrationReports((prev) => prev.filter((r) => r.id !== id));
    api.delete(`/calibration-reports/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando certificado RT-056:', err.message);
    });
    logAction('ELIMINAR_ENTRADA_CERTIFICADO', `Eliminado informe de calibración ${rep?.certificateNo || id} del equipo ${rep?.internalId || ''}.`);
  };

  const deleteMultipleCalibrationReports = (idsArray) => {
    if (!idsArray || idsArray.length === 0) return;
    setCalibrationReports((prev) => prev.filter((r) => !idsArray.includes(r.id)));
    api.post('/calibration-reports/bulk-delete', { ids: idsArray }).catch((err) => {
      console.warn('[API] Error eliminando lote de certificados RT-056:', err.message);
    });
    logAction('ELIMINAR_MULTIPLE_CERTIFICADOS', `Eliminados ${idsArray.length} informes de calibración.`);
  };

  const updateCalibrationRevisionRt056 = (reportId, revisionData) => {
    const targetRep = calibrationReports.find((r) => r.id === reportId);
    const mergedRevision = {
      ...(targetRep?.revisionRt056 || {}),
      ...revisionData,
    };
    setCalibrationReports((prev) =>
      prev.map((rep) => {
        if (rep.id === reportId) {
          return {
            ...rep,
            revisionRt056: {
              ...rep.revisionRt056,
              ...revisionData,
            },
          };
        }
        return rep;
      })
    );
    api.put(`/calibration-reports/${encodeURIComponent(reportId)}`, { revisionRt056: mergedRevision }).catch((err) => {
      console.warn('[API] Error actualizando revisión RT-056:', err.message);
    });
    logAction('ACTUALIZAR_REVISION_RT056', `Actualizada revisión de certificado RT-LSMCH-056 para informe ${reportId}.`);
  };

  // --- MÓDULO DE DOCUMENTOS DEL SGC (LISTA MAESTRA - ISO/IEC 17025:2017) ---
  const addSgcDocumentType = (newType) => {
    const code = (newType.code || '').trim().toUpperCase();
    if (!code) return;
    const typeObj = {
      code,
      label: newType.label?.trim() || `Documentos ${code}`,
      prefix: newType.prefix?.trim() || `${code}-LSMCH`,
      color: newType.color || '#0284c7',
    };
    setSgcDocumentTypes((prev) => ({ ...prev, [code]: typeObj }));
    api.post('/sgc-document-types', typeObj).catch((err) => {
      console.warn('[API] Error guardando tipo de documento SGC:', err.message);
    });
    logAction('AGREGAR_TIPO_DOCUMENTO_SGC', `Agregado nuevo tipo de documento: ${code} — ${typeObj.label}`);
    return typeObj;
  };

  const deleteSgcDocumentType = (code) => {
    setSgcDocumentTypes((prev) => {
      const copy = { ...prev };
      delete copy[code];
      return copy;
    });
    api.delete(`/sgc-document-types/${encodeURIComponent(code)}`).catch((err) => {
      console.warn('[API] Error eliminando tipo de documento SGC:', err.message);
    });
    logAction('ELIMINAR_TIPO_DOCUMENTO_SGC', `Eliminado tipo de documento: ${code}`);
  };

  const addSgcDocument = (docData) => {
    const typeKey = docData.type || 'DG';
    const typeMeta = sgcDocumentTypes[typeKey] || SGC_DOCUMENT_TYPES[typeKey] || { prefix: `${typeKey}-LSMCH`, label: typeKey, color: '#0284c7' };
    const newDoc = {
      id: `DOC-${typeKey}-${Date.now().toString().slice(-6)}`,
      tipoDocReg: docData.tipoDocReg?.trim() || 'FA',
      code: docData.code?.trim() || `${typeMeta.prefix}-${Date.now().toString().slice(-3)}`,
      title: docData.title?.trim() || 'Nuevo Documento SGC',
      type: typeKey,
      typeName: docData.typeName || typeMeta.label,
      status: docData.status || 'V',
      fechaEmisionInicial: docData.fechaEmisionInicial || docData.effectiveDate || new Date().toISOString().split('T')[0],
      fechaAprobacion: docData.fechaAprobacion || docData.effectiveDate || new Date().toISOString().split('T')[0],
      revision: docData.revision?.trim() || '01',
      version: docData.version?.trim() || '---',
      proximaRevision: docData.proximaRevision?.trim() || '5 años o hasta su nueva actualización',
      responsable: docData.responsable?.trim() || 'LSMCH',
      format: docData.format || (docData.fileName?.toLowerCase().endsWith('.xlsx') ? 'XLSX' : docData.fileName?.toLowerCase().endsWith('.docx') ? 'DOCX' : 'PDF'),
      fileName: docData.fileName || '',
      fileSize: docData.fileSize || '',
      fileData: docData.fileData || '',
      fileType: docData.fileType || '',
      description: docData.description?.trim() || '',
      revisionsHistory: [
        {
          revision: docData.revision?.trim() || '01',
          date: docData.fechaAprobacion || new Date().toISOString().split('T')[0],
          reason: docData.initialReason?.trim() || 'Emisión oficial inicial en el SGC conforme a DG-LSMCH-019.',
          approvedBy: docData.responsable || 'LSMCH',
        },
      ],
      createdAt: new Date().toISOString(),
    };

    setSgcDocuments((prev) => [newDoc, ...prev]);
    api
      .post('/sgc-documents', newDoc)
      .then((saved) => {
        if (saved?.id) {
          setSgcDocuments((prev) => prev.map((d) => (d.id === saved.id ? saved : d)));
        }
      })
      .catch((err) => {
        console.warn('[API] Error guardando documento SGC:', err.message);
      });
    logAction('REGISTRAR_DOCUMENTO_SGC', `Registrado documento ${newDoc.code} — ${newDoc.title} en la Lista Maestra.`);
    return newDoc;
  };

  const updateSgcDocument = (id, updatedFields) => {
    setSgcDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id === id) {
          return {
            ...doc,
            ...updatedFields,
            updatedAt: new Date().toISOString(),
          };
        }
        return doc;
      })
    );
    api
      .put(`/sgc-documents/${encodeURIComponent(id)}`, updatedFields)
      .then((saved) => {
        if (saved?.id) {
          setSgcDocuments((prev) => prev.map((d) => (d.id === saved.id ? saved : d)));
        }
      })
      .catch((err) => {
        console.warn('[API] Error actualizando documento SGC:', err.message);
      });
    logAction('ACTUALIZAR_DOCUMENTO_SGC', `Actualizada información del documento ID: ${id}`);
  };

  const deleteSgcDocument = (id) => {
    const doc = sgcDocuments.find((d) => d.id === id);
    setSgcDocuments((prev) => prev.filter((d) => d.id !== id));
    api.delete(`/sgc-documents/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando documento SGC:', err.message);
    });
    logAction('ELIMINAR_DOCUMENTO_SGC', `Eliminado documento ${doc ? doc.code : id} de la Lista Maestra.`);
  };

  const deleteMultipleSgcDocuments = (idsArray) => {
    if (!Array.isArray(idsArray) || idsArray.length === 0) return;
    setSgcDocuments((prev) => prev.filter((d) => !idsArray.includes(d.id)));
    api.post('/sgc-documents/bulk-delete', { ids: idsArray }).catch((err) => {
      console.warn('[API] Error eliminando lote de documentos SGC:', err.message);
    });
    logAction('ELIMINAR_DOCUMENTOS_SGC_LOTE', `Eliminados ${idsArray.length} documentos de la Lista Maestra.`);
  };

  const addDocumentRevision = (id, revisionData) => {
    const targetDoc = sgcDocuments.find((d) => d.id === id);
    let updatedPayload = null;
    if (targetDoc) {
      const oldHistEntry = {
        revision: targetDoc.revision,
        date: targetDoc.fechaAprobacion || targetDoc.effectiveDate,
        reason: revisionData.changeReason || 'Revisión periódica y actualización de requisitos.',
        approvedBy: targetDoc.responsable || 'LSMCH',
        archivedFileName: targetDoc.fileName,
        archivedFileData: targetDoc.fileData,
      };
      updatedPayload = {
        revision: revisionData.newRevision || String(parseInt(targetDoc.revision, 10) + 1).padStart(2, '0'),
        fechaAprobacion: revisionData.fechaAprobacion || new Date().toISOString().split('T')[0],
        proximaRevision: revisionData.proximaRevision || targetDoc.proximaRevision || '5 años o hasta su nueva actualización',
        responsable: revisionData.responsable || targetDoc.responsable || 'LSMCH',
        fileName: revisionData.fileName || targetDoc.fileName,
        fileSize: revisionData.fileSize || targetDoc.fileSize,
        fileData: revisionData.fileData !== undefined ? revisionData.fileData : targetDoc.fileData,
        fileType: revisionData.fileType || targetDoc.fileType,
        format: revisionData.format || targetDoc.format,
        revisionsHistory: [oldHistEntry, ...(targetDoc.revisionsHistory || [])],
        status: 'V',
      };
    }

    setSgcDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id === id) {
          const oldHistEntry = {
            revision: doc.revision,
            date: doc.fechaAprobacion || doc.effectiveDate,
            reason: revisionData.changeReason || 'Revisión periódica y actualización de requisitos.',
            approvedBy: doc.responsable || 'LSMCH',
            archivedFileName: doc.fileName,
            archivedFileData: doc.fileData,
          };
          const updatedHist = [oldHistEntry, ...(doc.revisionsHistory || [])];

          return {
            ...doc,
            revision: revisionData.newRevision || String(parseInt(doc.revision, 10) + 1).padStart(2, '0'),
            fechaAprobacion: revisionData.fechaAprobacion || new Date().toISOString().split('T')[0],
            proximaRevision: revisionData.proximaRevision || doc.proximaRevision || '5 años o hasta su nueva actualización',
            responsable: revisionData.responsable || doc.responsable || 'LSMCH',
            fileName: revisionData.fileName || doc.fileName,
            fileSize: revisionData.fileSize || doc.fileSize,
            fileData: revisionData.fileData !== undefined ? revisionData.fileData : doc.fileData,
            fileType: revisionData.fileType || doc.fileType,
            format: revisionData.format || doc.format,
            revisionsHistory: updatedHist,
            status: 'V',
            updatedAt: new Date().toISOString(),
          };
        }
        return doc;
      })
    );
    if (updatedPayload) {
      api
        .put(`/sgc-documents/${encodeURIComponent(id)}`, updatedPayload)
        .then((saved) => {
          if (saved?.id) {
            setSgcDocuments((prev) => prev.map((d) => (d.id === saved.id ? saved : d)));
          }
        })
        .catch((err) => {
          console.warn('[API] Error guardando revisión SGC:', err.message);
        });
    }
    logAction('REVISION_DOCUMENTO_SGC', `Emitida nueva versión para documento ID: ${id}`);
  };

  const importSgcDocuments = (importedDocs, mode = 'append') => {
    if (!Array.isArray(importedDocs) || importedDocs.length === 0) return 0;
    
    if (mode === 'replace') {
      setSgcDocuments(importedDocs);
      api.post('/sgc-documents/import', { documents: importedDocs, mode: 'replace' }).catch((err) => {
        console.warn('[API] Error importando documentos SGC (replace):', err.message);
      });
      logAction('IMPORTAR_DOCUMENTOS_SGC', `Reemplazada Lista Maestra con ${importedDocs.length} documentos desde archivo.`);
      return importedDocs.length;
    }

    setSgcDocuments((prev) => {
      const existingByCode = new Map(prev.map((d) => [d.code?.trim().toUpperCase(), d]));
      const toAdd = [];

      importedDocs.forEach((doc) => {
        const codeKey = doc.code?.trim().toUpperCase();
        if (codeKey && existingByCode.has(codeKey)) {
          const existing = existingByCode.get(codeKey);
          existingByCode.set(codeKey, {
            ...existing,
            ...doc,
            id: existing.id,
            updatedAt: new Date().toISOString(),
          });
        } else {
          toAdd.push(doc);
        }
      });

      const updatedExisting = Array.from(existingByCode.values());
      return [...toAdd, ...updatedExisting];
    });

    api.post('/sgc-documents/import', { documents: importedDocs, mode: 'append' }).catch((err) => {
      console.warn('[API] Error importando documentos SGC (append):', err.message);
    });
    logAction('IMPORTAR_DOCUMENTOS_SGC', `Importados/actualizados ${importedDocs.length} documentos desde archivo en la Lista Maestra.`);
    return importedDocs.length;
  };

  const addAcquisition = (acqData) => {
    const newId = `ACQ-${Date.now().toString().slice(-5)}`;
    const acquisition = { ...acqData, id: newId };
    setAcquisitions((prev) => [acquisition, ...prev]);
    api.post('/acquisitions', acquisition).catch((err) => {
      console.warn('[API] Error guardando adquisición:', err.message);
    });

    logAction('REGISTRAR_ADQUISICION', `Registrada recepción/adquisición RT-LSMCH-006 para ${acqData.nombreEquipoBien}.`);
  };

  const updateAcquisition = (id, updatedFields) => {
    setAcquisitions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updatedFields } : a))
    );
    api.put(`/acquisitions/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando adquisición:', err.message);
    });
    logAction('ACTUALIZAR_ADQUISICION', `Actualizado registro de adquisición RT-LSMCH-006 ${id}`);
  };

  const deleteAcquisition = (id) => {
    const acq = acquisitions.find((a) => a.id === id);
    setAcquisitions((prev) => prev.filter((a) => a.id !== id));
    api.delete(`/acquisitions/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando adquisición:', err.message);
    });
    logAction('ELIMINAR_ADQUISICION', `Eliminado registro de adquisición ${acq?.noIdAsignado || id}`);
  };

  const addMaintenance = (mntData) => {
    const newId = `MNT-${Date.now().toString().slice(-5)}`;
    const maintenance = { ...mntData, id: newId };
    setMaintenances((prev) => [maintenance, ...prev]);
    api.post('/maintenances', maintenance).catch((err) => {
      console.warn('[API] Error guardando mantenimiento:', err.message);
    });

    let newStatus = EQUIPMENT_STATUS.OPERATIVO;
    if (mntData.status === 'En Proceso' || mntData.type === 'Correctivo') {
      newStatus = EQUIPMENT_STATUS.EN_MANTENIMIENTO;
    }

    updateEquipment(mntData.equipmentId, {
      status: mntData.status === 'Completado' ? EQUIPMENT_STATUS.OPERATIVO : newStatus,
    });

    logAction('REGISTRAR_MANTENIMIENTO', `Registrado mantenimiento para ${mntData.equipmentCode}.`);
  };

  const updateMaintenance = (id, updatedFields) => {
    setMaintenances((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updatedFields } : m))
    );
    api.put(`/maintenances/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando mantenimiento:', err.message);
    });
    logAction('ACTUALIZAR_MANTENIMIENTO', `Actualizado registro de mantenimiento ${id}`);
  };

  const deleteMaintenance = (id) => {
    const mnt = maintenances.find((m) => m.id === id);
    setMaintenances((prev) => prev.filter((m) => m.id !== id));
    api.delete(`/maintenances/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando mantenimiento:', err.message);
    });
    logAction('ELIMINAR_MANTENIMIENTO', `Eliminado registro de mantenimiento ${mnt?.equipmentCode || id}`);
  };

  const addVerificationRt008 = (verData) => {
    const newId = `VER-RT008-${Date.now().toString().slice(-5)}`;
    const verification = { ...verData, id: newId };
    setVerificationsRt008((prev) => [verification, ...prev]);
    api.post('/verifications-rt008', verification).catch((err) => {
      console.warn('[API] Error guardando verificación RT-008:', err.message);
    });

    // Si el dictamen es Aprobado, dar de alta en inventario automáticamente si aún no existe
    if (verData.dictamen === 'Aprobado para Uso' || verData.dictamen === 'Aprobado con restricciones') {
      const exists = equipments.some((e) => e.code === verData.idAsignado);
      if (!exists && verData.idAsignado) {
        let cat = CATEGORIES.MEDICION;
        if (verData.idAsignado.includes('-EA-')) cat = CATEGORIES.AUXILIARES;
        if (verData.idAsignado.includes('-CR-')) cat = CATEGORIES.CRISTALERIA;
        if (verData.idAsignado.includes('-HE-')) cat = CATEGORIES.HERRAMIENTAS;

        addEquipment({
          code: verData.idAsignado,
          noActivoUtp: verData.serie || 'No Aplica',
          name: verData.nombreBienAdquirido,
          category: cat,
          fabricante: verData.marca || 'N/A',
          brand: verData.marca || 'N/A',
          model: verData.modelo || 'N/A',
          serial: verData.serie || 'N/A',
          location: 'Área No. 1',
          status: verData.dictamen === 'Aprobado para Uso' ? EQUIPMENT_STATUS.OPERATIVO : EQUIPMENT_STATUS.EN_MANTENIMIENTO,
        });
      }
    }

    logAction('CREAR_VERIFICACION_RT008', `Registrada ficha de verificación RT-LSMCH-008 para ${verData.nombreBienAdquirido} (${verData.idAsignado}).`);
  };

  const updateVerificationRt008 = (id, updatedFields) => {
    setVerificationsRt008((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updatedFields } : v))
    );
    api.put(`/verifications-rt008/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando verificación RT-008:', err.message);
    });
    logAction('ACTUALIZAR_VERIFICACION_RT008', `Actualizada ficha de verificación RT-LSMCH-008 ${id}`);
  };

  const deleteVerificationRt008 = (id) => {
    const v = verificationsRt008.find((item) => item.id === id);
    setVerificationsRt008((prev) => prev.filter((item) => item.id !== id));
    api.delete(`/verifications-rt008/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando verificación RT-008:', err.message);
    });
    logAction('ELIMINAR_VERIFICACION_RT008', `Eliminado registro de verificación RT-LSMCH-008 ${v?.idAsignado || id}`);
  };

  const addSample = (sampleData) => {
    const newSample = {
      ...sampleData,
      id: sampleData.id || `SMP-${Date.now()}`,
      code: sampleData.code || `LSMCH-MUE-${new Date().getFullYear()}-${String(samples.length + 1).padStart(3, '0')}`,
      fechaRecepcion: sampleData.fechaRecepcion || new Date().toISOString().split('T')[0],
      status: sampleData.status || 'Recibida',
      cadenaCustodia: sampleData.cadenaCustodia || [
        {
          fecha: new Date().toLocaleString('es-PA'),
          accion: 'Recepción e ingesta en laboratorio',
          usuario: sampleData.responsableRecepcion || currentRole.name,
        },
      ],
    };
    setSamples((prev) => [newSample, ...prev]);
    api.post('/samples', newSample).catch((err) => {
      console.warn('[API] Error guardando muestra:', err.message);
    });
    logAction('CREAR_MUESTRA', `Registrada muestra ${newSample.code} - ${newSample.tipoMaterial} (${newSample.cliente})`);
    return newSample;
  };

  const updateSample = (id, updatedFields) => {
    setSamples((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updatedFields } : s))
    );
    api.put(`/samples/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando muestra:', err.message);
    });
    logAction('ACTUALIZAR_MUESTRA', `Actualizada muestra ${id}`);
  };

  const deleteSample = (id) => {
    setSamples((prev) => prev.filter((s) => s.id !== id));
    api.delete(`/samples/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando muestra:', err.message);
    });
    logAction('ELIMINAR_MUESTRA', `Eliminada muestra ${id}`);
  };

  const addSampleCustodyLog = (sampleId, actionText) => {
    const newLog = {
      fecha: new Date().toLocaleString('es-PA'),
      accion: actionText,
      usuario: currentRole.name,
    };
    const existingSample = samples.find((s) => s.id === sampleId);
    const updatedCustody = [...(existingSample?.cadenaCustodia || []), newLog];

    setSamples((prev) =>
      prev.map((s) => {
        if (s.id !== sampleId) return s;
        return {
          ...s,
          cadenaCustodia: [...(s.cadenaCustodia || []), newLog],
        };
      })
    );
    api.put(`/samples/${encodeURIComponent(sampleId)}`, { cadenaCustodia: updatedCustody }).catch((err) => {
      console.warn('[API] Error actualizando custodia de muestra:', err.message);
    });
    logAction('CUSTODIA_MUESTRA', `Añadido registro de custodia para muestra ${sampleId}`);
  };

  // --- OPERACIONES CLIENTES ---
  const getNextClientNumber = (currentClients) => {
    let maxNum = 0;
    (currentClients || []).forEach((c) => {
      if (c.id && typeof c.id === 'string' && c.id.startsWith('CLI-')) {
        const numPart = parseInt(c.id.replace('CLI-', ''), 10);
        if (!isNaN(numPart) && numPart > maxNum) {
          maxNum = numPart;
        }
      }
    });
    return maxNum;
  };

  const addClient = (data) => {
    const maxNum = getNextClientNumber(clients);
    const nextId = data.id && typeof data.id === 'string' && data.id.startsWith('CLI-')
      ? data.id
      : `CLI-${String(maxNum + 1).padStart(3, '0')}`;
    const newClient = sanitizeClientData({
      id: nextId,
      fechaRegistro: new Date().toISOString().split('T')[0],
      ...data,
    });

    setClients((prev) => [newClient, ...prev]);
    api.post('/clients', newClient).catch((err) => {
      console.warn('[API] Error guardando cliente en backend:', err.message);
    });
    logAction('CREAR_CLIENTE', `Registrado cliente: ${newClient.nombreEmpresa} (${newClient.id})`);
    return newClient;
  };

  const updateClient = (id, updatedFields) => {
    const existing = clients.find((c) => c.id === id);
    const merged = sanitizeClientData({ ...(existing || { id }), ...updatedFields });
    setClients((prev) => prev.map((c) => (c.id === id ? sanitizeClientData({ ...c, ...updatedFields }) : c)));
    api.put(`/clients/${encodeURIComponent(id)}`, merged).catch((err) => {
      console.warn('[API] Error actualizando cliente en backend:', err.message);
    });
    logAction('ACTUALIZAR_CLIENTE', `Actualizado cliente ${id}`);
  };

  const deleteClient = (id) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    api.delete(`/clients/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando cliente en backend:', err.message);
    });
    logAction('ELIMINAR_CLIENTE', `Eliminado cliente ${id}`);
  };

  const deleteMultipleClients = (idsArray) => {
    if (!idsArray || idsArray.length === 0) return;
    setClients((prev) => prev.filter((c) => !idsArray.includes(c.id)));
    api.post('/clients/bulk-delete', { ids: idsArray }).catch((err) => {
      console.warn('[API] Error eliminando lote de clientes en backend:', err.message);
    });
    logAction('ELIMINACION_CLIENTES_LOTE', `Eliminados ${idsArray.length} clientes de la base de datos.`);
  };

  const addMultipleClients = (clientsArray) => {
    if (!Array.isArray(clientsArray) || clientsArray.length === 0) return 0;
    let maxNum = getNextClientNumber(clients);
    const formattedList = clientsArray.map((client) => {
      maxNum += 1;
      const assignedId = client.id && typeof client.id === 'string' && client.id.startsWith('CLI-')
        ? client.id
        : `CLI-${String(maxNum).padStart(3, '0')}`;
      return sanitizeClientData({
        id: assignedId,
        fechaRegistro: client.fechaRegistro || new Date().toISOString().split('T')[0],
        nombreEmpresa: client.nombreEmpresa || 'Cliente Sin Nombre',
        ruc: client.ruc || '',
        dv: client.dv || '',
        contactoNombre: client.contactoNombre || '',
        responsableProyecto: client.responsableProyecto || client.contactoNombre || '',
        cargo: client.cargo || '',
        telefono: client.telefono || '',
        celular: client.celular || '',
        email: client.email || '',
        direccion: client.direccion || '',
        tipoCliente: client.tipoCliente || 'Empresa Privada',
        categoria: client.categoria || 'Frecuente',
        notas: client.notas || '',
      });
    });

    setClients((prev) => [...formattedList, ...prev]);
    api.post('/clients/bulk', { clients: formattedList }).catch((err) => {
      console.warn('[API] Error importando lote de clientes en backend:', err.message);
    });
    logAction('IMPORTACION_CLIENTES_LOTE', `Importados ${formattedList.length} clientes numerados secuencialmente.`);
    return formattedList.length;
  };

  // --- OPERACIONES CATÁLOGO DE SERVICIOS ---
  const addService = (data) => {
    const nextNum = servicesCatalog.length + 1;
    const defaultCode = String(nextNum).padStart(4, '0');
    const basePrice = parseFloat(data.precioUnitario) || 0.0;
    const normas =
      Array.isArray(data.normas) && data.normas.length > 0
        ? data.normas.map((n) => fixGarbledAccents(String(n).trim())).filter(Boolean)
        : [fixGarbledAccents(data.norma || 'ASTM / AASHTO')];
    const preciosEscala =
      Array.isArray(data.preciosEscala) && data.preciosEscala.length > 0
        ? data.preciosEscala
        : [{ min: 1, max: null, precio: basePrice, etiqueta: 'Tarifa única' }];
    const newService = {
      id: `SRV-CUSTOM-${Date.now().toString().slice(-4)}`,
      codigoEnsayo: formatServiceCode(data.codigoEnsayo || defaultCode, nextNum),
      nombre: fixGarbledAccents(data.nombre || ''),
      area: fixGarbledAccents(data.area || 'Suelos'),
      norma: fixGarbledAccents(data.norma || normas.join(' / ')),
      normas,
      precioUnitario: basePrice,
      preciosEscala,
      tiempoEntregaDias: parseInt(data.tiempoEntregaDias, 10) || 3,
      muestraRequerida: fixGarbledAccents(data.muestraRequerida || ''),
      descripcion: fixGarbledAccents(data.descripcion || ''),
    };
    setServicesCatalog((prev) => [newService, ...prev]);
    api.post('/services-catalog', newService).catch((err) => {
      console.warn('[API] Error guardando servicio:', err.message);
    });
    logAction('CREAR_SERVICIO', `Añadido ensayo a catálogo: ${newService.nombre}`);
    return newService;
  };

  const addMultipleServices = (servicesList) => {
    if (!Array.isArray(servicesList) || servicesList.length === 0) return 0;
    const currentLength = servicesCatalog.length;
    const prepared = servicesList.map((s, idx) => {
      const basePrice = parseFloat(s.precioUnitario) || 0.0;
      const normaStr = fixGarbledAccents(s.norma || 'ASTM / AASHTO');
      const normas = Array.isArray(s.normas) && s.normas.length > 0 ? s.normas : [normaStr];
      const preciosEscala =
        Array.isArray(s.preciosEscala) && s.preciosEscala.length > 0
          ? s.preciosEscala
          : [{ min: 1, max: null, precio: basePrice, etiqueta: 'Tarifa única' }];
      return {
        id: `SRV-CSV-${Date.now()}-${idx}`,
        codigoEnsayo: formatServiceCode(s.codigoEnsayo, currentLength + idx + 1),
        nombre: fixGarbledAccents(s.nombre || 'Ensayo Importado'),
        area: fixGarbledAccents(s.area || 'Suelos'),
        norma: normaStr,
        normas,
        precioUnitario: basePrice,
        preciosEscala,
        tiempoEntregaDias: parseInt(s.tiempoEntregaDias, 10) || 3,
        muestraRequerida: fixGarbledAccents(s.muestraRequerida || ''),
        descripcion: fixGarbledAccents(s.descripcion || ''),
      };
    });

    setServicesCatalog((prev) => [...prepared, ...prev]);
    api.post('/services-catalog/bulk', { services: prepared }).catch((err) => {
      console.warn('[API] Error importando servicios:', err.message);
    });
    logAction('IMPORTAR_SERVICIOS_LOTE', `Importados ${prepared.length} ensayo(s) al catálogo`);
    return prepared.length;
  };

  const updateService = (id, updatedFields) => {
    setServicesCatalog((prev) => prev.map((s) => (s.id === id ? { ...s, ...updatedFields } : s)));
    api.put(`/services-catalog/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando servicio:', err.message);
    });
    logAction('ACTUALIZAR_SERVICIO', `Actualizado ensayo ${id}`);
  };

  const deleteService = (id) => {
    setServicesCatalog((prev) => prev.filter((s) => s.id !== id));
    api.delete(`/services-catalog/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando servicio:', err.message);
    });
    logAction('ELIMINAR_SERVICIO', `Eliminado ensayo ${id}`);
  };

  const deleteMultipleServices = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    setServicesCatalog((prev) => prev.filter((s) => !ids.includes(s.id)));
    api.post('/services-catalog/bulk-delete', { ids }).catch((err) => {
      console.warn('[API] Error eliminando servicios en lote:', err.message);
    });
    logAction('ELIMINAR_SERVICIOS_LOTE', `Eliminados ${ids.length} ensayo(s) del catálogo`);
  };

  // --- OPERACIONES TARIFARIO DE MOVILIZACIÓN POR ZONAS ---
  const addMobilizationZone = (data) => {
    const newZone = {
      id: `MOB-ZONE-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      zona: fixGarbledAccents(data.zona || 'Zona No. 1'),
      lugar: fixGarbledAccents(data.lugar || ''),
      precio: parseFloat(data.precio) || 0.0,
    };
    setMobilizationZones((prev) => [...prev, newZone]);
    api.post('/mobilization-zones', newZone).catch((err) => {
      console.warn('[API] Error guardando zona de movilización:', err.message);
    });
    logAction('AGREGAR_ZONA_MOVILIZACION', `Añadida ubicación: ${newZone.lugar} (${newZone.zona}) - B/.${formatFixedNumber(newZone.precio, 2)}`);
    return newZone;
  };

  const updateMobilizationZone = (id, updatedFields) => {
    const existing = mobilizationZones.find((z) => z.id === id);
    const payload = {
      ...updatedFields,
      zona: updatedFields.zona ? fixGarbledAccents(updatedFields.zona) : existing?.zona,
      lugar: updatedFields.lugar ? fixGarbledAccents(updatedFields.lugar) : existing?.lugar,
      precio: updatedFields.precio !== undefined ? parseFloat(updatedFields.precio) || 0 : existing?.precio,
    };
    setMobilizationZones((prev) =>
      prev.map((z) =>
        z.id === id
          ? {
              ...z,
              ...payload,
            }
          : z
      )
    );
    api.put(`/mobilization-zones/${encodeURIComponent(id)}`, payload).catch((err) => {
      console.warn('[API] Error actualizando zona de movilización:', err.message);
    });
    logAction('ACTUALIZAR_ZONA_MOVILIZACION', `Actualizada ubicación/zona ID: ${id}`);
  };

  const deleteMobilizationZone = (id) => {
    setMobilizationZones((prev) => prev.filter((z) => z.id !== id));
    api.delete(`/mobilization-zones/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando zona de movilización:', err.message);
    });
    logAction('ELIMINAR_ZONA_MOVILIZACION', `Eliminada ubicación/zona ID: ${id}`);
  };

  // --- HELPER CONSECUTIVO COTIZACIONES (PREVIENE DUPLICIDAD) ---
  const getNextQuotationNumber = () => {
    const currentYear = new Date().getFullYear();
    let maxNum = 0;

    (quotations || []).forEach((q) => {
      if (q.numeroCotizacion) {
        const matches = String(q.numeroCotizacion).match(/\d+/g);
        if (matches && matches.length > 0) {
          const lastNumStr = matches[matches.length - 1];
          const num = parseInt(lastNumStr, 10);
          if (!isNaN(num) && num > maxNum) {
            maxNum = num;
          }
        }
      }
    });

    const nextNum = Math.max(maxNum + 1, (quotations || []).length + 1);
    const numStr = String(nextNum).padStart(3, '0');
    return `COT-LSMCH-${currentYear}-${numStr}`;
  };

  // --- OPERACIONES COTIZACIONES ---
  const addQuotation = (data) => {
    let generatedNum = getNextQuotationNumber();
    
    // Verificación estricta anti-duplicidad
    const existingNums = new Set((quotations || []).map((q) => q.numeroCotizacion));
    if (existingNums.has(generatedNum)) {
      let counter = (quotations || []).length + 1;
      while (existingNums.has(`COT-LSMCH-${new Date().getFullYear()}-${String(counter).padStart(3, '0')}`)) {
        counter++;
      }
      generatedNum = `COT-LSMCH-${new Date().getFullYear()}-${String(counter).padStart(3, '0')}`;
    }

    const newQuotation = {
      id: `COT-${Date.now()}`,
      numeroCotizacion: data.numeroCotizacion || generatedNum,
      fecha: new Date().toISOString().split('T')[0],
      status: 'Borrador',
      creadoPor: currentRole.name,
      ...data,
    };
    setQuotations((prev) => [newQuotation, ...prev]);
    api.post('/quotations', newQuotation).catch((err) => {
      console.warn('[API] Error guardando cotización:', err.message);
    });

    // Auto-generar Pedido del Cliente (RA-LSMCH-037) correspondiente
    const newPedidoNum = getNextClientOrderNumber();
    const autoPedido = {
      id: `PED-${Date.now()}`,
      numeroPedido: newPedidoNum,
      fechaPedido: newQuotation.fecha || new Date().toISOString().split('T')[0],
      cotizacionId: newQuotation.id,
      numeroCotizacion: newQuotation.numeroCotizacion,
      pasaACotizacion: 'Sí',
      clientNombre: newQuotation.clientNombre || '',
      clientDireccion: newQuotation.clientDireccion || newQuotation.direccion || '',
      clientRuc: newQuotation.clientRuc || newQuotation.ruc || '',
      clientDv: newQuotation.clientDv || newQuotation.dv || '',
      clientTelefono: newQuotation.clientTelefono || newQuotation.telefono || '',
      clientEmail: newQuotation.clientEmail || newQuotation.email || '',
      clientContacto: newQuotation.clientContacto || newQuotation.contactoNombre || newQuotation.responsableProyecto || '',
      clientCelular: newQuotation.clientCelular || newQuotation.celular || newQuotation.telefono || '',
      proyecto: newQuotation.proyecto || '',
      ubicacionProyecto: newQuotation.ubicacion || newQuotation.ubicacionProyecto || '',
      atendidoPor: newQuotation.cotizadoPor || 'Carmen Jurado',
      observaciones: newQuotation.observaciones || '',
      items: (newQuotation.items || []).map((it, idx) => ({
        id: `ITEM-${idx + 1}`,
        ensayoNombre: it.nombre || it.descripcion || '',
        tipoMuestra: it.muestra || it.tipoMuestra || 'Suelo / Agregado',
        cantidad: it.cantidad || 1,
        normaMetodo: it.norma || it.normaMetodo || 'ASTM / AASHTO',
      })),
    };
    setClientOrders((prev) => [autoPedido, ...prev]);
    api.post('/client-orders', autoPedido).catch((err) => {
      console.warn('[API] Error guardando pedido auto-generado:', err.message);
    });

    logAction('CREAR_COTIZACION', `Creada cotización ${newQuotation.numeroCotizacion} y auto-generado Pedido ${autoPedido.numeroPedido}`);
    return newQuotation;
  };

  const updateQuotation = (id, updatedFields) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, ...updatedFields } : q)));
    api.put(`/quotations/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando cotización:', err.message);
    });
    logAction('ACTUALIZAR_COTIZACION', `Actualizada cotización ${id}`);
  };

  const deleteQuotation = (id) => {
    setQuotations((prev) => prev.filter((q) => q.id !== id));
    api.delete(`/quotations/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando cotización:', err.message);
    });
    logAction('ELIMINAR_COTIZACION', `Eliminada cotización ${id}`);
  };

  // --- OPERACIONES PEDIDOS DE CLIENTES (RA-LSMCH-037) ---
  const getNextClientOrderNumber = (customList = null) => {
    const currentYear = new Date().getFullYear();
    let maxNum = 0;
    const listToCheck = customList || clientOrders || [];
    listToCheck.forEach((p) => {
      if (p.numeroPedido) {
        const match = String(p.numeroPedido).match(/PED-LSMCH-(\d+)-(\d+)/i);
        if (match) {
          const num1 = match[1];
          const num2 = match[2];
          // If num1 is 4 digits, it's likely the year, so seq is num2. Otherwise seq is num1.
          const seqNum = num1.length === 4 ? parseInt(num2, 10) : parseInt(num1, 10);
          if (!isNaN(seqNum) && seqNum > maxNum) {
            maxNum = seqNum;
          }
        }
      }
    });

    const nextNum = Math.max(maxNum + 1, listToCheck.length + 1);
    const numStr = String(nextNum).padStart(3, '0');
    return `PED-LSMCH-${numStr}-${currentYear}`;
  };

  const addClientOrder = (data) => {
    const generatedNum = getNextClientOrderNumber();
    const newOrder = {
      id: `PED-${Date.now()}`,
      numeroPedido: data.numeroPedido || generatedNum,
      fechaPedido: data.fechaPedido || new Date().toISOString().split('T')[0],
      cotizacionId: data.cotizacionId || '',
      numeroCotizacion: data.numeroCotizacion || '',
      pasaACotizacion: data.pasaACotizacion || 'Sí',
      clientNombre: fixGarbledAccents(data.clientNombre || ''),
      clientDireccion: fixGarbledAccents(data.clientDireccion || ''),
      clientRuc: fixGarbledAccents(data.clientRuc || ''),
      clientDv: fixGarbledAccents(data.clientDv || ''),
      clientTelefono: fixGarbledAccents(data.clientTelefono || ''),
      clientEmail: fixGarbledAccents(data.clientEmail || ''),
      clientContacto: fixGarbledAccents(data.clientContacto || ''),
      clientCelular: fixGarbledAccents(data.clientCelular || ''),
      proyecto: fixGarbledAccents(data.proyecto || ''),
      ubicacionProyecto: fixGarbledAccents(data.ubicacionProyecto || ''),
      atendidoPor: fixGarbledAccents(data.atendidoPor || 'Carmen Jurado'),
      observaciones: fixGarbledAccents(data.observaciones || ''),
      items: data.items || [],
      ...data,
    };
    setClientOrders((prev) => [newOrder, ...prev]);
    api.post('/client-orders', newOrder).catch((err) => {
      console.warn('[API] Error guardando pedido de cliente:', err.message);
    });
    logAction('CREAR_PEDIDO_CLIENTE', `Creado Pedido de Cliente ${newOrder.numeroPedido}`);
    return newOrder;
  };

  const updateClientOrder = (id, updatedFields) => {
    setClientOrders((prev) => prev.map((p) => (p.id === id ? { ...p, ...updatedFields } : p)));
    api.put(`/client-orders/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando pedido de cliente:', err.message);
    });
    logAction('ACTUALIZAR_PEDIDO_CLIENTE', `Actualizado Pedido de Cliente ${id}`);
  };

  const deleteClientOrder = (id) => {
    setClientOrders((prev) => prev.filter((p) => p.id !== id));
    api.delete(`/client-orders/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando pedido de cliente:', err.message);
    });
    logAction('ELIMINAR_PEDIDO_CLIENTE', `Eliminado Pedido de Cliente ${id}`);
  };

  const deleteMultipleClientOrders = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    setClientOrders((prev) => prev.filter((p) => !ids.includes(p.id)));
    api.post('/client-orders/bulk-delete', { ids }).catch((err) => {
      console.warn('[API] Error eliminando pedidos en lote:', err.message);
    });
    logAction('ELIMINAR_PEDIDOS_LOTE', `Eliminados ${ids.length} Pedidos de Clientes`);
  };

  // --- HELPER CONSECUTIVO ÓRDENES DE SERVICIO ---
  const getNextServiceOrderNumber = () => {
    const currentYear = new Date().getFullYear();
    let maxNum = 0;

    (serviceOrders || []).forEach((o) => {
      if (o.numeroOrden) {
        const matches = String(o.numeroOrden).match(/\d+/g);
        if (matches && matches.length > 0) {
          const lastNumStr = matches[matches.length - 1];
          const num = parseInt(lastNumStr, 10);
          if (!isNaN(num) && num > maxNum) {
            maxNum = num;
          }
        }
      }
    });

    const nextNum = Math.max(maxNum + 1, (serviceOrders || []).length + 1);
    const numStr = String(nextNum).padStart(3, '0');
    return `OS-LSMCH-${currentYear}-${numStr}`;
  };

  // --- HELPER CONSECUTIVO DE NÚMEROS DE INFORMES (Formato: INF-LSMCH-001-año) ---
  const getNextReportNumber = (
    count = 1,
    currentOrders = serviceOrders,
    yearOverride = null,
    excludeOrderId = null,
    baseReportStr = null
  ) => {
    const currentYear = yearOverride || new Date().getFullYear();
    const qty = Math.max(1, parseInt(count, 10) || 1);

    let startNum = null;
    let yr = currentYear;

    // Si se pasa un número o cadena base de informe, extraer el consecutivo inicial y el año
    if (baseReportStr) {
      const strVal = String(baseReportStr);
      const match = strVal.match(/INF-LSMCH-(\d+)(?:-(\d{4}))?/i) || strVal.match(/INF-LSMCH-(\d{4})-(\d+)/i);
      if (match) {
        if (match[1] && match[1].length === 4) {
          yr = parseInt(match[1], 10);
          startNum = parseInt(match[2], 10);
        } else {
          startNum = parseInt(match[1], 10);
          if (match[2] && match[2].length === 4) {
            yr = parseInt(match[2], 10);
          }
        }
      }
    }

    // Si no se pudo obtener un número base válido, calcular desde las órdenes registradas (excluyendo la orden actual si aplica)
    if (startNum === null || isNaN(startNum) || startNum <= 0) {
      let maxNum = 0;
      const ordersToCheck = excludeOrderId
        ? (currentOrders || []).filter((o) => o.id !== excludeOrderId)
        : (currentOrders || []);

      ordersToCheck.forEach((o) => {
        const sources = [o.informeLsmch, ...(o.informesList || [])].filter(Boolean);
        sources.forEach((str) => {
          const matchYearFormat = str.match(new RegExp(`INF-LSMCH-(\\d+)-${yr}`, 'i'));
          if (matchYearFormat && matchYearFormat[1]) {
            const num = parseInt(matchYearFormat[1], 10);
            if (!isNaN(num) && num > maxNum) {
              maxNum = num;
            }
          } else {
            const matchGeneral = str.match(/INF-LSMCH-(?:(\d{4})-)?(\d+)(?:-(\d{4}))?/i);
            if (matchGeneral) {
              const num1 = parseInt(matchGeneral[1], 10);
              const num2 = parseInt(matchGeneral[2], 10);
              const targetNum = !isNaN(num2) && num2 < 10000 ? num2 : (!isNaN(num1) && num1 < 10000 ? num1 : 0);
              if (targetNum > maxNum) {
                maxNum = targetNum;
              }
            }
          }
        });
      });

      startNum = maxNum + 1;
    }

    const endNum = startNum + qty - 1;
    const list = [];
    for (let i = startNum; i <= endNum; i++) {
      const numStr = String(i).padStart(3, '0');
      list.push(`INF-LSMCH-${numStr}-${yr}`);
    }

    const reportString = qty === 1 ? list[0] : `${list[0]} al ${list[list.length - 1]}`;
    return { reportString, list, startNum, endNum };
  };

  // --- OPERACIONES ÓRDENES DE SERVICIO ---
  const addServiceOrder = (data) => {
    const generatedNum = getNextServiceOrderNumber();
    const count = parseInt(data.cantidadInformes || 1, 10) || 1;
    
    let generatedReportStr = data.informeLsmch;
    let generatedReportList = data.informesList;
    
    if (!generatedReportStr) {
      const repData = getNextReportNumber(count, serviceOrders);
      generatedReportStr = repData.reportString;
      generatedReportList = repData.list;
    }

    const newOrder = {
      id: `OS-${Date.now()}`,
      numeroOrden: data.numeroOrden || generatedNum,
      fechaOrden: new Date().toISOString().split('T')[0],
      estado: 'En Proceso',
      aprobadoPor: currentRole.name,
      cantidadInformes: count,
      informeLsmch: generatedReportStr,
      informesList: generatedReportList,
      ...data,
    };
    setServiceOrders((prev) => [newOrder, ...prev]);
    api.post('/service-orders', newOrder).catch((err) => {
      console.warn('[API] Error guardando orden de servicio:', err.message);
    });
    logAction('CREAR_ORDEN_SERVICIO', `Creada Orden de Servicio ${newOrder.numeroOrden} (Informe(s): ${newOrder.informeLsmch})`);
    return newOrder;
  };

  const updateServiceOrder = (id, updatedFields) => {
    setServiceOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...updatedFields } : o)));
    api.put(`/service-orders/${encodeURIComponent(id)}`, updatedFields).catch((err) => {
      console.warn('[API] Error actualizando orden de servicio:', err.message);
    });
    logAction('ACTUALIZAR_ORDEN_SERVICIO', `Actualizada Orden de Servicio ${id}`);
  };

  const deleteServiceOrder = (id) => {
    setServiceOrders((prev) => prev.filter((o) => o.id !== id));
    api.delete(`/service-orders/${encodeURIComponent(id)}`).catch((err) => {
      console.warn('[API] Error eliminando orden de servicio:', err.message);
    });
    logAction('ELIMINAR_ORDEN_SERVICIO', `Eliminada Orden de Servicio ${id}`);
  };

  const convertQuotationToServiceOrder = (quotationId) => {
    const q = quotations.find((item) => item.id === quotationId);
    if (!q) return null;

    const numeroOrden = getNextServiceOrderNumber();
    const count = 1;
    const repData = getNextReportNumber(count, serviceOrders);

    const newOrder = {
      id: `OS-${Date.now()}`,
      numeroOrden: numeroOrden,
      cotizacionId: q.id,
      numeroCotizacion: q.numeroCotizacion,
      clientId: q.clientId,
      clientNombre: q.clientNombre,
      clientRuc: q.clientRuc || q.ruc || '',
      clientDv: q.clientDv || q.dv || '',
      clientContacto: q.clientContacto || q.contactoNombre || '',
      clientTelefono: q.clientTelefono || q.telefono || '',
      clientEmail: q.clientEmail || q.email || '',
      clientDireccion: q.clientDireccion || q.direccion || '',
      proyecto: q.proyecto || 'Proyecto de Ensayos de Laboratorio',
      ubicacionProyecto: q.ubicacion || q.ubicacionProyecto || '',
      responsableProyecto: q.clientResponsable || q.responsableProyecto || q.clientContacto || q.contactoNombre || '',
      fechaOrden: new Date().toISOString().split('T')[0],
      fechaEntregaEstimada: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      montoTotal: q.total,
      costoTotal: q.total,
      estado: 'En Proceso',
      responsableTecnico: 'Licdo. Juan Quiel',
      aprobadoPor: currentRole.name,
      cantidadInformes: count,
      informeLsmch: repData.reportString,
      informesList: repData.list,
      muestrasAsociadas: [],
      items: (q.items || []).map((it) => ({
        codigoEnsayo: it.codigoEnsayo || it.codigo || '',
        nombre: it.nombre || it.descripcion || '',
        cantidad: it.cantidad || 1,
        norma: it.norma || '',
      })),
      metodologia: (q.items || []).map(i => i.norma).filter(Boolean).join(', '),
      observaciones: `Generada a partir de la Cotización ${q.numeroCotizacion}. ${q.observaciones || ''}`,
    };

    setServiceOrders((prev) => [newOrder, ...prev]);
    setQuotations((prev) => prev.map((item) => (item.id === quotationId ? { ...item, status: 'Aprobada' } : item)));
    api.post('/service-orders', newOrder).catch((err) => {
      console.warn('[API] Error guardando OS desde cotización:', err.message);
    });
    api.put(`/quotations/${encodeURIComponent(quotationId)}`, { status: 'Aprobada' }).catch((err) => {
      console.warn('[API] Error actualizando estado de cotización:', err.message);
    });
    logAction('CONVERTIR_COTIZACION_OS', `Generada Orden de Servicio ${newOrder.numeroOrden} desde ${q.numeroCotizacion} con informe ${newOrder.informeLsmch}`);
    return newOrder;
  };

  const convertQuotationToClientOrder = (quotationId) => {
    const q = quotations.find((item) => item.id === quotationId);
    if (!q) return null;

    const numeroPedido = getNextClientOrderNumber();

    const newOrder = {
      id: `PED-${Date.now()}`,
      numeroPedido: numeroPedido,
      fechaPedido: new Date().toISOString().split('T')[0],
      cotizacionId: q.id,
      numeroCotizacion: q.numeroCotizacion,
      pasaACotizacion: 'Sí',
      clientId: q.clientId,
      clientNombre: q.clientNombre,
      clientDireccion: q.clientDireccion || q.direccion || '',
      clientRuc: q.clientRuc || q.ruc || '',
      clientDv: q.clientDv || q.dv || '',
      proyecto: q.proyecto || '',
      ubicacionProyecto: q.ubicacion || q.ubicacionProyecto || '',
      clientTelefono: q.clientTelefono || q.telefono || '',
      clientContacto: q.clientContacto || q.contactoNombre || '',
      clientCelular: q.clientCelular || '',
      clientEmail: q.clientEmail || q.email || '',
      observaciones: `Generado a partir de la Cotización ${q.numeroCotizacion}. ${q.observaciones || ''}`,
      atendidoPor: currentRole.name,
      items: (q.items || []).map((it, idx) => ({
        id: `ITEM-${Date.now()}-${idx}`,
        ensayoNombre: it.nombre || it.descripcion || it.codigoEnsayo || '',
        tipoMuestra: 'Suelo/Material',
        cantidad: it.cantidad || 1,
        normaMetodo: it.norma || 'No normada'
      }))
    };

    setClientOrders((prev) => [newOrder, ...prev]);
    api.post('/client-orders', newOrder).catch((err) => {
      console.warn('[API] Error guardando pedido desde cotización:', err.message);
    });
    logAction('CONVERTIR_COTIZACION_PEDIDO', `Generado Pedido de Cliente ${newOrder.numeroPedido} desde ${q.numeroCotizacion}`);
    return newOrder;
  };

  const convertClientOrderToQuotation = (pedidoId) => {
    const p = clientOrders.find((item) => item.id === pedidoId);
    if (!p) return null;

    const numeroCotizacion = getNextQuotationNumber();
    
    const items = (p.items || []).map((it, idx) => ({
      serviceId: `SERV-TEMP-${Date.now()}-${idx}`,
      codigoEnsayo: it.codigoEnsayo || it.ensayoNombre || 'CUSTOM',
      nombre: it.ensayoNombre || it.nombre || '',
      norma: it.normaMetodo || it.norma || 'No normada',
      cantidad: it.cantidad || 1,
      precioUnitario: 0,
      subtotal: 0
    }));

    const newQuotation = {
      id: `COT-${Date.now()}`,
      numeroCotizacion: numeroCotizacion,
      clientId: p.clientId || '',
      clientNombre: p.clientNombre || '',
      clientRuc: p.clientRuc || '',
      clientContacto: p.clientContacto || '',
      clientEmail: p.clientEmail || '',
      proyecto: p.proyecto || '',
      ubicacionProyecto: p.ubicacionProyecto || p.ubicacion || '',
      fecha: new Date().toISOString().split('T')[0],
      validezDias: 30,
      items: items,
      subtotal: 0,
      itbmsAplica: false,
      itbmsMonto: 0,
      total: 0,
      status: 'Borrador',
      observaciones: `Generada a partir del Pedido de Cliente ${p.numeroPedido}. ${p.observaciones || ''}`,
      creadoPor: currentRole.name
    };

    setClientOrders((prev) => prev.map((item) => item.id === pedidoId ? { ...item, pasaACotizacion: 'Sí', numeroCotizacion: numeroCotizacion } : item));
    setQuotations((prev) => [newQuotation, ...prev]);
    api.put(`/client-orders/${encodeURIComponent(pedidoId)}`, { pasaACotizacion: 'Sí', numeroCotizacion }).catch((err) => {
      console.warn('[API] Error actualizando pedido convertido:', err.message);
    });
    api.post('/quotations', newQuotation).catch((err) => {
      console.warn('[API] Error guardando cotización desde pedido:', err.message);
    });
    logAction('CONVERTIR_PEDIDO_COTIZACION', `Generada Cotización ${newQuotation.numeroCotizacion} desde Pedido ${p.numeroPedido}`);
    return newQuotation;
  };

  // --- OPERACIONES DE COTIZADORES Y PERÍODOS DE ENTREGA ---
  const addQuoter = (name) => {
    const cleaned = fixGarbledAccents(String(name || '').trim());
    if (!cleaned) return null;
    if (quotersList.some((q) => q.toLowerCase() === cleaned.toLowerCase())) {
      return quotersList.find((q) => q.toLowerCase() === cleaned.toLowerCase());
    }
    const updated = [...quotersList, cleaned];
    setQuotersList(updated);
    api.put('/app-settings/quoters', { value: updated }).catch((err) => {
      console.warn('[API] Error guardando cotizadores:', err.message);
    });
    logAction('AGREGAR_COTIZADOR', `Registrado cotizador autorizado: ${cleaned}`);
    return cleaned;
  };

  const deleteQuoter = (name) => {
    const updated = quotersList.filter((q) => q !== name);
    setQuotersList(updated);
    api.put('/app-settings/quoters', { value: updated }).catch((err) => {
      console.warn('[API] Error eliminando cotizador:', err.message);
    });
    logAction('ELIMINAR_COTIZADOR', `Eliminado cotizador del listado: ${name}`);
  };

  const addDeliveryTime = (period) => {
    const cleaned = fixGarbledAccents(String(period || '').trim());
    if (!cleaned) return null;
    if (deliveryTimesList.some((p) => p.toLowerCase() === cleaned.toLowerCase())) {
      return deliveryTimesList.find((p) => p.toLowerCase() === cleaned.toLowerCase());
    }
    const updated = [...deliveryTimesList, cleaned];
    setDeliveryTimesList(updated);
    api.put('/app-settings/delivery_times', { value: updated }).catch((err) => {
      console.warn('[API] Error guardando períodos de entrega:', err.message);
    });
    logAction('AGREGAR_PERIODO_ENTREGA', `Registrado período de entrega: ${cleaned}`);
    return cleaned;
  };

  const deleteDeliveryTime = (period) => {
    const updated = deliveryTimesList.filter((p) => p !== period);
    setDeliveryTimesList(updated);
    api.put('/app-settings/delivery_times', { value: updated }).catch((err) => {
      console.warn('[API] Error eliminando período de entrega:', err.message);
    });
    logAction('ELIMINAR_PERIODO_ENTREGA', `Eliminado período de entrega: ${period}`);
  };

  return (
    <AppContext.Provider
      value={{
        LAB_INFO,
        activeSystemModule,
        setActiveSystemModule,
        equipments,
        calibrations,
        calibrationReports,
        sgcDocuments,
        setSgcDocuments,
        sgcDocumentTypes,
        setSgcDocumentTypes,
        SGC_DOCUMENT_TYPES,
        addSgcDocumentType,
        deleteSgcDocumentType,
        addSgcDocument,
        updateSgcDocument,
        deleteSgcDocument,
        deleteMultipleSgcDocuments,
        addDocumentRevision,
        importSgcDocuments,
        addCalibrationReport,
        updateCalibrationReport,
        deleteCalibrationReport,
        deleteMultipleCalibrationReports,
        updateCalibrationRevisionRt056,
        acquisitions,
        maintenances,
        verificationsRt008,
        samples,
        clients,
        servicesCatalog,
        quotations,
        serviceOrders,
        mobilizationZones,
        addMobilizationZone,
        updateMobilizationZone,
        deleteMobilizationZone,
        auditLogs,
        currentRole,
        setCurrentRole,
        theme,
        setTheme,
        activeClientsTab,
        setActiveClientsTab,
        activeModule,
        setActiveModule,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
        selectedEquipmentForResume,
        setSelectedEquipmentForResume,
        selectedAcquisitionForRt008,
        setSelectedAcquisitionForRt008,
        categoryTemplates,
        addEquipment,
        addMultipleEquipments,
        updateEquipment,
        deleteEquipment,
        deleteMultipleEquipments,
        addCalibration,
        updateCalibration,
        deleteCalibration,
        linkEquipmentsToCalibrationProgram,
        addAcquisition,
        updateAcquisition,
        deleteAcquisition,
        addMaintenance,
        updateMaintenance,
        deleteMaintenance,
        addVerificationRt008,
        updateVerificationRt008,
        deleteVerificationRt008,
        addSample,
        updateSample,
        deleteSample,
        addSampleCustodyLog,
        addClient,
        addMultipleClients,
        updateClient,
        deleteClient,
        deleteMultipleClients,
        addService,
        addMultipleServices,
        updateService,
        deleteService,
        deleteMultipleServices,
        clientOrders,
        addClientOrder,
        updateClientOrder,
        deleteClientOrder,
        deleteMultipleClientOrders,
        getNextClientOrderNumber,
        addQuotation,
        updateQuotation,
        deleteQuotation,
        quotersList,
        addQuoter,
        deleteQuoter,
        deliveryTimesList,
        addDeliveryTime,
        deleteDeliveryTime,
        addServiceOrder,
        updateServiceOrder,
        deleteServiceOrder,
        convertQuotationToServiceOrder,
        convertQuotationToClientOrder,
        convertClientOrderToQuotation,
        getNextReportNumber,
        logAction,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
