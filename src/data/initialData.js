// Datos semilla oficializados para la UNIVERSIDAD TECNOLÓGICA DE PANAMÁ (UTP)
// LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ (LSMCH)
// Prefijos Oficiales: CRISTALERÍA = CR | EQUIPOS AUXILIARES = EA | EQUIPOS DE MEDICIÓN = EM | HERRAMIENTAS = HE

export const LAB_INFO = {
  university: 'UNIVERSIDAD TECNOLÓGICA DE PANAMÁ',
  name: 'LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ',
  acronym: 'LSMCH',
  center: 'CR. CHIRIQUÍ',
  revision: 'Revisión 01',
  logoUrl: '/utp-logo.png',
  lsmchLogoUrl: '/lsmch-logo.png',
};

export const CATEGORIES = {
  MEDICION: 'Equipos de Medición', // Prefijo: EM (ej: LSMCH-EM-001)
  AUXILIARES: 'Equipos de Campo y/o Auxiliares', // Prefijo: EA (ej: LSMCH-EA-001) (DT-LSMCH-010)
  CRISTALERIA: 'Cristalería', // Prefijo: CR (ej: LSMCH-CR-001) (DT-LSMCH-011)
  HERRAMIENTAS: 'Herramientas', // Prefijo: HE (ej: LSMCH-HE-001)
};

export const CATEGORY_PREFIXES = {
  [CATEGORIES.MEDICION]: 'LSMCH-EM',
  [CATEGORIES.AUXILIARES]: 'LSMCH-EA',
  [CATEGORIES.CRISTALERIA]: 'LSMCH-CR',
  [CATEGORIES.HERRAMIENTAS]: 'LSMCH-HE',
};

export const EQUIPMENT_STATUS = {
  OPERATIVO: 'Operativo',
  EN_CALIBRACION: 'En Calibración',
  EN_MANTENIMIENTO: 'En Mantenimiento',
  FUERA_DE_SERVICIO: 'Fuera de Servicio',
  DE_BAJA: 'De Baja',
};

export const CALIBRATION_STATUS = {
  VIGENTE: 'Vigente',
  PROXIMO: 'Próximo a Vencer',
  VENCIDO: 'Vencido',
  NO_APLICA: 'No Aplica',
};

export const ROLES = {
  ADMIN: { key: 'ADMIN', name: 'Administrador (Jefe de Lab / Representante SG)', canEdit: true, canAdmin: true },
  METROLOGO: { key: 'METROLOGO', name: 'Responsable Técnico (Metrología)', canEdit: true, canAdmin: false },
  TECNICO: { key: 'TECNICO', name: 'Técnico de Laboratorio', canEdit: false, canAdmin: false },
  CONSULTA: { key: 'CONSULTA', name: 'Consulta / Solo Lectura', canEdit: false, canAdmin: false },
};

// Equipos semilla con prefijos oficiales LSMCH: CR, EA, EM, HE
export const INITIAL_EQUIPMENT = [
  // --- CRISTALERÍA (CR) — DT-LSMCH-011 (LSMCH-CR-001 a LSMCH-CR-045) ---
  { id: 'EQ-CR-001', code: 'LSMCH-CR-001', noActivoUtp: 'No Aplica', name: 'Matraz volumetrico', category: CATEGORIES.CRISTALERIA, fabricante: 'POBEL inc.', brand: 'POBEL inc.', model: '1007', serial: '1007', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-19', nextCalibrationDate: '2026-11-19', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-002', code: 'LSMCH-CR-002', noActivoUtp: 'No Aplica', name: 'Matraz volumetrico', category: CATEGORIES.CRISTALERIA, fabricante: 'POBEL inc.', brand: 'POBEL inc.', model: '1007', serial: '1007', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-19', nextCalibrationDate: '2026-11-19', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-003', code: 'LSMCH-CR-003', noActivoUtp: 'No Aplica', name: 'Matraz volumetrico', category: CATEGORIES.CRISTALERIA, fabricante: 'POBEL inc.', brand: 'POBEL inc.', model: '1007', serial: '1007', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2023-12-01', nextCalibrationDate: '2024-12-01', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-004', code: 'LSMCH-CR-004', noActivoUtp: 'No Aplica', name: 'Matraz volumetrico', category: CATEGORIES.CRISTALERIA, fabricante: 'PIREX inc.', brand: 'PIREX inc.', model: '5640', serial: '5640', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-005', code: 'LSMCH-CR-005', noActivoUtp: 'No Aplica', name: 'Matraz volumetrico', category: CATEGORIES.CRISTALERIA, fabricante: 'Fortuna inc.', brand: 'Fortuna inc.', model: '18.8/26', serial: '18.8/26', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-006', code: 'LSMCH-CR-006', noActivoUtp: 'No Aplica', name: 'PIPETA', category: CATEGORIES.CRISTALERIA, fabricante: 'SIBATA', brand: 'SIBATA', model: 's / s', serial: 's / s', capacidad: '5ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-007', code: 'LSMCH-CR-007', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'SIBATA', brand: 'SIBATA', model: 's / s', serial: 's / s', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2023-12-05', nextCalibrationDate: '2024-12-05', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-008', code: 'LSMCH-CR-008', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: '3022', serial: '3022', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-009', code: 'LSMCH-CR-009', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: '3022', serial: '3022', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-20', nextCalibrationDate: '2026-11-20', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-010', code: 'LSMCH-CR-010', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: '3022', serial: '3022', capacidad: '500ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-011', code: 'LSMCH-CR-011', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'TEKK', brand: 'TEKK', model: '3022', serial: '3022', capacidad: '1 000 ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-20', nextCalibrationDate: '2026-11-20', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-012', code: 'LSMCH-CR-012', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'TEKK', brand: 'TEKK', model: '20025-K', serial: '20025-K', capacidad: '1 000 ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-013', code: 'LSMCH-CR-013', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'DRAGA', brand: 'DRAGA', model: 'GDR B', serial: 'GDR B', capacidad: '250ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-014', code: 'LSMCH-CR-014', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX Inc.', brand: 'PYREX Inc.', model: '3022', serial: '3022', capacidad: '100ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2023-12-04', nextCalibrationDate: '2024-12-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-015', code: 'LSMCH-CR-015', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'KIMAX', brand: 'KIMAX', model: '20024', serial: '20024', capacidad: '100ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-20', nextCalibrationDate: '2026-11-20', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-016', code: 'LSMCH-CR-016', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'EXAX', brand: 'EXAX', model: 's / s', serial: 's / s', capacidad: '25ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2023-11-24', nextCalibrationDate: '2024-11-24', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-017', code: 'LSMCH-CR-017', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'KIMAX', brand: 'KIMAX', model: '20030', serial: '20030', capacidad: '25ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2023-12-01', nextCalibrationDate: '2024-12-01', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-018', code: 'LSMCH-CR-018', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'SIN ID.', brand: 'SIN ID.', model: 's / s', serial: 's / s', capacidad: '25ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-019', code: 'LSMCH-CR-019', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'TEKK', brand: 'TEKK', model: '20025', serial: '20025', capacidad: '10ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-01', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2023-11-24', nextCalibrationDate: '2024-11-24', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-020', code: 'LSMCH-CR-020', noActivoUtp: 'No Aplica', name: 'PROBETA', category: CATEGORIES.CRISTALERIA, fabricante: 'SIN ID.', brand: 'SIN ID.', model: '20025', serial: '20025', capacidad: '10ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-021', code: 'LSMCH-CR-021', noActivoUtp: 'No Aplica', name: 'FRASCO CHAPMAN', category: CATEGORIES.CRISTALERIA, fabricante: 'KIMAX', brand: 'KIMAX', model: '15109', serial: '15109', capacidad: '450ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-022', code: 'LSMCH-CR-022', noActivoUtp: 'No Aplica', name: 'TUBO DE VIDRIO HUECO', category: CATEGORIES.CRISTALERIA, fabricante: 'KIMAX', brand: 'KIMAX', model: 's / c', serial: 's / c', capacidad: 's / c', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-023', code: 'LSMCH-CR-023', noActivoUtp: 'No Aplica', name: 'VASO QUIMICO', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: '1000', serial: '1000', capacidad: '100ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-024', code: 'LSMCH-CR-024', noActivoUtp: 'No Aplica', name: 'VASO QUIMICO', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: '1000', serial: '1000', capacidad: '100ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-025', code: 'LSMCH-CR-025', noActivoUtp: 'No Aplica', name: 'VASO QUIMICO', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: '1000', serial: '1000', capacidad: '100ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-026', code: 'LSMCH-CR-026', noActivoUtp: 'No Aplica', name: 'MATRAZ ERLENMEYER', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: '4980STOPER Nº9', serial: '4980STOPER Nº9', capacidad: '1000ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-027', code: 'LSMCH-CR-027', noActivoUtp: 'No Aplica', name: 'TUBO DE VIDRIO S/TAPA', category: CATEGORIES.CRISTALERIA, fabricante: 'KIMAX', brand: 'KIMAX', model: 's / s', serial: 's / s', capacidad: 's / c', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-028', code: 'LSMCH-CR-028', noActivoUtp: 'No Aplica', name: 'TUBO DE VIDRIO C/TAPA', category: CATEGORIES.CRISTALERIA, fabricante: 'KIMAX', brand: 'KIMAX', model: 's / s', serial: 's / s', capacidad: 's / c', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-029', code: 'LSMCH-CR-029', noActivoUtp: 'No Aplica', name: 'balon/dispensador', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: 's / s', serial: 's / s', capacidad: '1000ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-030', code: 'LSMCH-CR-030', noActivoUtp: 'No Aplica', name: 'hidrometro 152 H', category: CATEGORIES.CRISTALERIA, fabricante: 'ELE INTERNATIONAL', brand: 'ELE INTERNATIONAL', model: '90-17250', serial: '90-17250', capacidad: '-5/+60g', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-031', code: 'LSMCH-CR-031', noActivoUtp: 'No Aplica', name: 'hidrometro 151 H', category: CATEGORIES.CRISTALERIA, fabricante: 'ELE INTERNATIONAL', brand: 'ELE INTERNATIONAL', model: '16184', serial: '16184', capacidad: '-5/+60g', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-032', code: 'LSMCH-CR-032', noActivoUtp: 'No Aplica', name: 'hidrometro 152 H', category: CATEGORIES.CRISTALERIA, fabricante: 'ELE INTERNATIONAL', brand: 'ELE INTERNATIONAL', model: '27196', serial: '27196', capacidad: '-5/+60g', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-033', code: 'LSMCH-CR-033', noActivoUtp: 'No Aplica', name: 'hidrometro 152 H', category: CATEGORIES.CRISTALERIA, fabricante: 'ELE INTERNATIONAL', brand: 'ELE INTERNATIONAL', model: '27188', serial: '27188', capacidad: '-5/+60g', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-034', code: 'LSMCH-CR-034', noActivoUtp: 'No Aplica', name: 'vaso quimico', category: CATEGORIES.CRISTALERIA, fabricante: 'PYREX inc.', brand: 'PYREX inc.', model: 's / s', serial: 's / s', capacidad: '600ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-035', code: 'LSMCH-CR-035', noActivoUtp: 'No Aplica', name: 'PIPETA', category: CATEGORIES.CRISTALERIA, fabricante: 'SIBATA', brand: 'SIBATA', model: 's / s', serial: 's / s', capacidad: '5ml', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-036', code: 'LSMCH-CR-036', noActivoUtp: 'No Aplica', name: 'vaso conico', category: CATEGORIES.CRISTALERIA, fabricante: 'artesanal', brand: 'artesanal', model: 's / s', serial: 's / s', capacidad: 's / c', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-037', code: 'LSMCH-CR-037', noActivoUtp: 'No Aplica', name: 'botella s/tapa', category: CATEGORIES.CRISTALERIA, fabricante: 'SIN ID.', brand: 'SIN ID.', model: 'mason', serial: 'mason', capacidad: 's / c', location: 'AREA-1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: '-', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: '-', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-038', code: 'LSMCH-CR-038', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-24', nextCalibrationDate: '2026-11-24', calibradoPor: 'CEI-LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-039', code: 'LSMCH-CR-039', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-25', nextCalibrationDate: '2026-11-25', calibradoPor: 'CEI-LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-040', code: 'LSMCH-CR-040', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-25', nextCalibrationDate: '2026-11-25', calibradoPor: 'CEI-LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-041', code: 'LSMCH-CR-041', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-25', nextCalibrationDate: '2026-11-25', calibradoPor: 'CEI-LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-042', code: 'LSMCH-CR-042', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'NC', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-043', code: 'LSMCH-CR-043', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'NC', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-044', code: 'LSMCH-CR-044', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'NC', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-CR-045', code: 'LSMCH-CR-045', noActivoUtp: 'No Aplica', name: 'CILINDRO DE SEDIMENTACION', category: CATEGORIES.CRISTALERIA, fabricante: 'GILSON INC', brand: 'GILSON INC', model: 'clase B', serial: 'clase B', capacidad: '1 000 ml', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'ASTM E542-22', periodoCalibracion: 'ANUAL', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'NC', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', specifications: {} },

  // --- EQUIPOS DE CAMPO Y/O AUXILIARES (EA) — DT-LSMCH-010 ---
  {
    id: 'EQ-EA-001',
    code: 'LSMCH-EA-001', // Prefijo Oficial EA
    noActivoUtp: 'UTP-ACT-2021-045',
    name: 'Bomba de Vacío para Gravedad Específica Rice',
    softwareVersion: 'N/A',
    category: CATEGORIES.AUXILIARES,
    fabricante: 'Gast Manufacturing Inc.',
    brand: 'Gast',
    model: 'DOA-P504-BN',
    serial: 'GST-33019',
    capacidad: '0 - 30 inHg (0 - 760 mmHg)',
    rangos: '0 - 30 inHg (0 - 760 mmHg)',
    status: EQUIPMENT_STATUS.OPERATIVO,
    location: 'AREA-3 (Cabina de Asfalto)',
    responsible: 'Ing. Amir Atencio (Jefe de Lab)',
    metodoMantenimiento: 'Cambio de filtro y purga de trampa de humedad',
    metodoCalibracion: 'Verificación manométrica patrón',
    periodoCalibracion: '12 meses',
    lastCalibrationDate: '2026-02-10',
    nextCalibrationDate: '2027-02-10',
    calibradoPor: 'METROLOGÍA UTP',
    materialReferencia: 'Vacuómetro Patrón Calibrado',
    photo: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=600&q=80',
    specifications: {
      rangos: '0 - 30 inHg',
      fabricante: 'Gast Manufacturing Inc.',
    },
  },
  {
    id: 'EQ-EA-002',
    code: 'LSMCH-EA-002',
    noActivoUtp: 'UTP-ACT-2022-112',
    name: 'Baño de María Termostático para Curado',
    softwareVersion: 'N/A',
    category: CATEGORIES.AUXILIARES,
    fabricante: 'Koehler Instrument Company',
    brand: 'Koehler',
    model: 'K13100',
    serial: 'KHR-90114',
    capacidad: '20°C - 100°C (±0.1°C)',
    rangos: '20°C - 100°C (±0.1°C)',
    status: EQUIPMENT_STATUS.OPERATIVO,
    location: 'AREA-1 (Ensayos de Concreto)',
    responsible: 'Ing. Amir Atencio',
    metodoMantenimiento: 'Inspección de resistencia y circulador de agua',
    metodoCalibracion: 'Calibración termométrica patrón',
    periodoCalibracion: '12 meses',
    lastCalibrationDate: '2026-05-12',
    nextCalibrationDate: '2027-05-12',
    calibradoPor: 'SERVICIOS METROLÓGICOS',
    materialReferencia: 'Termómetro Patrón Pt100',
    photo: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=600&q=80',
    specifications: {
      rangos: '20°C - 100°C',
    },
  },

  // --- EQUIPOS DE MEDICIÓN (EM) — DT-LSMCH-009 (LSMCH-EM-001 a LSMCH-EM-092) ---
  { id: 'EQ-EM-001', code: 'LSMCH-EM-001', noActivoUtp: '1827', name: 'Maquina de compresión', category: CATEGORIES.MEDICION, fabricante: 'Forney', brand: 'Forney', model: 'SE-1827', serial: 'SE-1827', capacidad: '0-120000 kg', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'Norma ASTM E4-20', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-10-23', nextCalibrationDate: '2025-10-23', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-002', code: 'LSMCH-EM-002', noActivoUtp: '114863', name: 'Maquina de compresión', category: CATEGORIES.MEDICION, fabricante: 'ELE', brand: 'ELE', model: '1301000398', serial: '1301000398', capacidad: '100 000 kgf', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'Norma ASTM E4-15', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-10-23', nextCalibrationDate: '2026-10-23', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-003', code: 'LSMCH-EM-003', noActivoUtp: '33252', name: 'Maq. Ensayo Marshall/Anillo de carga', category: CATEGORIES.MEDICION, fabricante: 'PROETI', brand: 'PROETI', model: '2599', serial: '2599', capacidad: '50 Kn', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'Norma ASTM E74-18e1', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-11-19', nextCalibrationDate: '2026-11-19', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-004', code: 'LSMCH-EM-004', noActivoUtp: '13854', name: 'Gato hidráulico', category: CATEGORIES.MEDICION, fabricante: 'RAM-PAC', brand: 'RAM-PAC', model: '101593', serial: '101593', capacidad: '50 ton', location: 'Área No. 2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'Norma ASTM E74-18E01', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-10-23', nextCalibrationDate: '2026-10-23', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-005', code: 'LSMCH-EM-005', noActivoUtp: 'No Aplica', name: 'Galga', category: CATEGORIES.MEDICION, fabricante: 'Stanley', brand: 'Stanley', model: '78212', serial: '78212', capacidad: '0.04mm-1.00mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-006', code: 'LSMCH-EM-006', noActivoUtp: '1821', name: 'Balanza 150TK', category: CATEGORIES.MEDICION, fabricante: 'MetroEquipCorp.', brand: 'MetroEquipCorp.', model: '1FN18984', serial: '1FN18984', capacidad: '100g-150kg', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'fuera de uso', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.FUERA_DE_SERVICIO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-007', code: 'LSMCH-EM-007', noActivoUtp: '70160', name: 'Balanza 180 kg', category: CATEGORIES.MEDICION, fabricante: 'Bridgeview', brand: 'Bridgeview', model: 'IL60455', serial: 'IL60455', capacidad: '4 a 180 kg', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'fuera de uso', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.FUERA_DE_SERVICIO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-008', code: 'LSMCH-EM-008', noActivoUtp: '17587', name: 'Balanza 20 kg', category: CATEGORIES.MEDICION, fabricante: 'Ohaus', brand: 'Ohaus', model: 'SE-18587', serial: 'SE-18587', capacidad: '0 a 20 kg', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'fuera de uso', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.FUERA_DE_SERVICIO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-009', code: 'LSMCH-EM-009', noActivoUtp: '13894', name: 'Balanza 2610 g', category: CATEGORIES.MEDICION, fabricante: 'Ohaus', brand: 'Ohaus', model: 'SE-13894', serial: 'SE-13894', capacidad: '0 a 2610 g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'fuera de uso', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.FUERA_DE_SERVICIO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-010', code: 'LSMCH-EM-010', noActivoUtp: '70159', name: 'Balanza 68kg', category: CATEGORIES.MEDICION, fabricante: 'Bridgeview', brand: 'Bridgeview', model: 'IL60455', serial: 'IL60455', capacidad: '0 a 60 kg', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'fuera de uso', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.FUERA_DE_SERVICIO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-011', code: 'LSMCH-EM-011', noActivoUtp: '93093', name: 'Balanza 20 kg', category: CATEGORIES.MEDICION, fabricante: 'Solution Balance', brand: 'Solution Balance', model: 'EW-01042', serial: 'EW-01042', capacidad: '0 a 20 kg', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'fuera de uso', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.FUERA_DE_SERVICIO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-012', code: 'LSMCH-EM-012', noActivoUtp: '93092', name: 'Balanza 20 kg', category: CATEGORIES.MEDICION, fabricante: 'Solution Balance', brand: 'Solution Balance', model: 'EW-01042', serial: 'EW-01042', capacidad: '0 a 20 kg', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'fuera de uso', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.FUERA_DE_SERVICIO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-013', code: 'LSMCH-EM-013', noActivoUtp: 'No Aplica', name: 'Vernier Calipers', category: CATEGORIES.MEDICION, fabricante: 'Winwin', brand: 'Winwin', model: 'A101002', serial: 'A101002', capacidad: '150 x 0.05mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2017-08-01', nextCalibrationDate: '2018-08-01', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-014', code: 'LSMCH-EM-014', noActivoUtp: '93096', name: 'Balanza 400 g', category: CATEGORIES.MEDICION, fabricante: 'Scout Pro', brand: 'Scout Pro', model: 'T132191176', serial: 'T132191176', capacidad: '0 a 400 g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-04', nextCalibrationDate: '2026-09-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-015', code: 'LSMCH-EM-015', noActivoUtp: 'No Aplica', name: 'Vernier Calipers', category: CATEGORIES.MEDICION, fabricante: 'Winwin', brand: 'Winwin', model: '5300B', serial: '5300B', capacidad: '150 x 0.05mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2019-06-19', nextCalibrationDate: '2020-06-19', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-016', code: 'LSMCH-EM-016', noActivoUtp: '93094', name: 'Esclerómetro', category: CATEGORIES.MEDICION, fabricante: 'CE', brand: 'CE', model: 'W0366', serial: 'W0366', capacidad: '105mm x 1.08mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2018-11-20', nextCalibrationDate: '2019-11-20', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-017', code: 'LSMCH-EM-017', noActivoUtp: 'No Aplica', name: 'Termómetro de mercurio', category: CATEGORIES.MEDICION, fabricante: 'B&C', brand: 'B&C', model: 'S/N', serial: 'S/N', capacidad: '-14 a 500°F', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-08-25', nextCalibrationDate: '2024-08-25', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-018', code: 'LSMCH-EM-018', noActivoUtp: 'No Aplica', name: 'Termómetro de mercurio', category: CATEGORIES.MEDICION, fabricante: 'B&C', brand: 'B&C', model: 'S/N', serial: 'S/N', capacidad: '-12 a 152°C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-08-25', nextCalibrationDate: '2024-08-25', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-019', code: 'LSMCH-EM-019', noActivoUtp: '129700', name: 'Bomba Hidráulica', category: CATEGORIES.MEDICION, fabricante: 'BVA', brand: 'BVA', model: '6143423009', serial: '6143423009', capacidad: '15000psi', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2026-05-14', nextCalibrationDate: '2027-05-14', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-020', code: 'LSMCH-EM-020', noActivoUtp: '13895', name: 'Balanza', category: CATEGORIES.MEDICION, fabricante: 'Soil Test', brand: 'Soil Test', model: 'SE 13895', serial: 'SE 13895', capacidad: '0 a 2610 g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'Reglamento Técnico DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-021', code: 'LSMCH-EM-021', noActivoUtp: 'No Aplica', name: 'Termómetro digital', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: '9842', serial: '9842', capacidad: '-40 a 230°C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-08-25', nextCalibrationDate: '2024-08-25', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-022', code: 'LSMCH-EM-022', noActivoUtp: 'No Aplica', name: 'Termómetro Bimetálico', category: CATEGORIES.MEDICION, fabricante: 'Vee Gee', brand: 'Vee Gee', model: 'S/N', serial: 'S/N', capacidad: '25 a 125 °F', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-08-25', nextCalibrationDate: '2024-08-25', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-023', code: 'LSMCH-EM-023', noActivoUtp: 'No Aplica', name: 'Termómetro Bimetálico', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: '3718', serial: '3718', capacidad: '25 a 125 °F', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-08-25', nextCalibrationDate: '2024-08-25', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-024', code: 'LSMCH-EM-024', noActivoUtp: 'No Aplica', name: 'Termómetro Bimetálico', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: '3718', serial: '3718', capacidad: '25 a 125 °F', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-08-25', nextCalibrationDate: '2024-08-25', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-025', code: 'LSMCH-EM-025', noActivoUtp: 'No Aplica', name: 'Termómetro digital', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: '9878E', serial: '9878E', capacidad: '-40 a 200°C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-03-28', nextCalibrationDate: '2026-03-28', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-026', code: 'LSMCH-EM-026', noActivoUtp: 'No Aplica', name: 'Higrotermómetro', category: CATEGORIES.MEDICION, fabricante: 'Extech', brand: 'Extech', model: '413', serial: '413', capacidad: '10 a 60 °C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2014-10-01', nextCalibrationDate: '2015-10-01', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-027', code: 'LSMCH-EM-027', noActivoUtp: 'No Aplica', name: 'Higrotermómetro', category: CATEGORIES.MEDICION, fabricante: 'Extech', brand: 'Extech', model: '413', serial: '413', capacidad: '10 a 60 °C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2015-05-03', nextCalibrationDate: '2016-05-03', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-028', code: 'LSMCH-EM-028', noActivoUtp: 'No Aplica', name: 'Vernier Calipers Digital', category: CATEGORIES.MEDICION, fabricante: 'Qingdao Prec.IMP.&EXP. LTD', brand: 'Qingdao Prec.IMP.&EXP. LTD', model: 'S/N', serial: 'S/N', capacidad: '0.001" / 0.025mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '(GUM) BIPM', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-03-07', nextCalibrationDate: '2025-03-07', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-029', code: 'LSMCH-EM-029', noActivoUtp: 'No Aplica', name: 'cinta métrica', category: CATEGORIES.MEDICION, fabricante: 'Best value', brand: 'Best value', model: '12032001', serial: '12032001', capacidad: '5 m.', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '(GUM) BIPM', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-030', code: 'LSMCH-EM-030', noActivoUtp: 'No Aplica', name: 'cinta métrica', category: CATEGORIES.MEDICION, fabricante: 'Stanley', brand: 'Stanley', model: 'S/N', serial: 'S/N', capacidad: '5 m.', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '(GUM) BIPM', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-031', code: 'LSMCH-EM-031', noActivoUtp: 'No Aplica', name: 'cinta métrica', category: CATEGORIES.MEDICION, fabricante: 'Komelon', brand: 'Komelon', model: 'USPATDES310343', serial: 'USPATDES310343', capacidad: '30 m', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '(GUM) BIPM', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-032', code: 'LSMCH-EM-032', noActivoUtp: '60025', name: 'Cronómetro', category: CATEGORIES.MEDICION, fabricante: 'CASIO', brand: 'CASIO', model: 'S/N', serial: 'S/N', capacidad: '1/100seg-10 horas', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-033', code: 'LSMCH-EM-033', noActivoUtp: 'No Aplica', name: 'Cronómetro', category: CATEGORIES.MEDICION, fabricante: 'CASIO', brand: 'CASIO', model: 'J607', serial: 'J607', capacidad: '1-1000', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-034', code: 'LSMCH-EM-034', noActivoUtp: 'No Aplica', name: 'cinta métrica', category: CATEGORIES.MEDICION, fabricante: 'Stanley', brand: 'Stanley', model: '34-615', serial: '34-615', capacidad: '5m- 16 pies', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-035', code: 'LSMCH-EM-035', noActivoUtp: 'No Aplica', name: 'cinta métrica', category: CATEGORIES.MEDICION, fabricante: 'Stanley', brand: 'Stanley', model: 's/n', serial: 's/n', capacidad: '5m- 16 pies', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-036', code: 'LSMCH-EM-036', noActivoUtp: '171106', name: 'Balanza digital 6 200g', category: CATEGORIES.MEDICION, fabricante: 'RICE LAKE', brand: 'RICE LAKE', model: '192224020', serial: '192224020', capacidad: '6200g/0.01g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-04', nextCalibrationDate: '2026-09-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-037', code: 'LSMCH-EM-037', noActivoUtp: '171107', name: 'Balanza digital 620g', category: CATEGORIES.MEDICION, fabricante: 'RICE LAKE', brand: 'RICE LAKE', model: '220218007', serial: '220218007', capacidad: '620g/0.01g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-09-05', nextCalibrationDate: '2025-09-05', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-038', code: 'LSMCH-EM-038', noActivoUtp: '171108', name: 'Balanza digital 620g', category: CATEGORIES.MEDICION, fabricante: 'RICE LAKE', brand: 'RICE LAKE', model: '220218004', serial: '220218004', capacidad: '620g/0.01g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-04', nextCalibrationDate: '2026-09-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-039', code: 'LSMCH-EM-039', noActivoUtp: 'No Aplica', name: 'Balanza digital 10 000g', category: CATEGORIES.MEDICION, fabricante: 'KERN & SOHN GMBH', brand: 'KERN & SOHN GMBH', model: 'WD200065888', serial: 'WD200065888', capacidad: '10000g / 0.1g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-04', nextCalibrationDate: '2026-09-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-040', code: 'LSMCH-EM-040', noActivoUtp: 'No Aplica', name: 'regla de aluminio anodizado', category: CATEGORIES.MEDICION, fabricante: 'TOTAL', brand: 'TOTAL', model: 'TMT633002', serial: 'TMT633002', capacidad: '12" /300mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-03-07', nextCalibrationDate: '2025-03-07', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-041', code: 'LSMCH-EM-041', noActivoUtp: 'No Aplica', name: 'regla de aluminio anodizado', category: CATEGORIES.MEDICION, fabricante: 'TOTAL', brand: 'TOTAL', model: 'TMT633002', serial: 'TMT633002', capacidad: '12" /300mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-02-29', nextCalibrationDate: '2025-02-29', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-042', code: 'LSMCH-EM-042', noActivoUtp: 'No Aplica', name: 'regla de aluminio anodizado', category: CATEGORIES.MEDICION, fabricante: 'TOTAL', brand: 'TOTAL', model: 'TMT633002', serial: 'TMT633002', capacidad: '12" /300mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-02-29', nextCalibrationDate: '2025-02-29', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-043', code: 'LSMCH-EM-043', noActivoUtp: 'No Aplica', name: 'regla de aluminio anodizado', category: CATEGORIES.MEDICION, fabricante: 'TOTAL', brand: 'TOTAL', model: 'TMT633002', serial: 'TMT633002', capacidad: '12" /300mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-03-07', nextCalibrationDate: '2025-03-07', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-044', code: 'LSMCH-EM-044', noActivoUtp: 'No Aplica', name: 'regla de aluminio anodizado', category: CATEGORIES.MEDICION, fabricante: 'TOTAL', brand: 'TOTAL', model: 'TMT633002', serial: 'TMT633002', capacidad: '12" /300mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2024-02-29', nextCalibrationDate: '2025-02-29', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-045', code: 'LSMCH-EM-045', noActivoUtp: 'No Aplica', name: 'regla de aluminio anodizado', category: CATEGORIES.MEDICION, fabricante: 'TOTAL', brand: 'TOTAL', model: 'TMT633002', serial: 'TMT633002', capacidad: '12" /300mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-17', nextCalibrationDate: '2026-09-17', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-046', code: 'LSMCH-EM-046', noActivoUtp: 'No Aplica', name: 'MICRÓMETRO', category: CATEGORIES.MEDICION, fabricante: 'SISMET', brand: 'SISMET', model: 'C3165 1420', serial: 'C3165 1420', capacidad: '0-25mm/x0.01mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-18', nextCalibrationDate: '2026-09-18', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-047', code: 'LSMCH-EM-047', noActivoUtp: 'NO APLICA', name: 'INDICADOR DIGIMATIC ABS', category: CATEGORIES.MEDICION, fabricante: 'MITUTOYO CORP', brand: 'MITUTOYO CORP', model: '543-390B / ID-F150HE', serial: '543-390B', capacidad: '0-50.80mm/0.001mm', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-19', nextCalibrationDate: '2026-09-19', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-048', code: 'LSMCH-EM-048', noActivoUtp: '13855', name: 'GATO HIDRAULICO', category: CATEGORIES.MEDICION, fabricante: 'RAM-PAC', brand: 'RAM-PAC', model: '101593', serial: '101593', capacidad: '50 ton', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-20', nextCalibrationDate: '2026-09-20', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-049', code: 'LSMCH-EM-049', noActivoUtp: '25925', name: 'Anillo para deformaciones cilindro', category: CATEGORIES.MEDICION, fabricante: 'Morehouse', brand: 'Morehouse', model: 'no aplica', serial: 'incompleto', capacidad: 'incompleto', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-21', nextCalibrationDate: '2026-09-21', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-050', code: 'LSMCH-EM-050', noActivoUtp: 'No Aplica', name: 'Indicador Análogo', category: CATEGORIES.MEDICION, fabricante: 'HUMBOLDT', brand: 'HUMBOLDT', model: '200154128', serial: '200154128', capacidad: '1" (0,001")', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-09-22', nextCalibrationDate: '2024-09-22', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-051', code: 'LSMCH-EM-051', noActivoUtp: 'No Aplica', name: 'Indicador Análogo', category: CATEGORIES.MEDICION, fabricante: 'HUMBOLDT', brand: 'HUMBOLDT', model: '200154134', serial: '200154134', capacidad: '1" (0,001")', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-09-23', nextCalibrationDate: '2024-09-23', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-052', code: 'LSMCH-EM-052', noActivoUtp: 'No Aplica', name: 'Indicador Análogo', category: CATEGORIES.MEDICION, fabricante: 'HUMBOLDT', brand: 'HUMBOLDT', model: '200154132', serial: '200154132', capacidad: '1" (0,001")', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-09-24', nextCalibrationDate: '2024-09-24', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-053', code: 'LSMCH-EM-053', noActivoUtp: 'No Aplica', name: 'Termómetro Bimetálico', category: CATEGORIES.MEDICION, fabricante: 'PREMIUM INSTRUMENT', brand: 'PREMIUM INSTRUMENT', model: '--', serial: '--', capacidad: '0°C a 150 °C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2023-09-25', nextCalibrationDate: '2024-09-25', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-054', code: 'LSMCH-EM-054', noActivoUtp: 'No Aplica', name: 'Indicador Análogo', category: CATEGORIES.MEDICION, fabricante: 'HUMBOLDT', brand: 'HUMBOLDT', model: '200154127', serial: '200154127', capacidad: '1" (0,001")', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-055', code: 'LSMCH-EM-055', noActivoUtp: '174380', name: 'Báscula de 32000g (GBK 70a)', category: CATEGORIES.MEDICION, fabricante: 'ADAM', brand: 'ADAM', model: 'AE949221952', serial: 'AE949221952', capacidad: '32000 g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-04', nextCalibrationDate: '2026-09-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-056', code: 'LSMCH-EM-056', noActivoUtp: 'CEMCIT 3094', name: 'Báscula de 32000g (GBK 70a)', category: CATEGORIES.MEDICION, fabricante: 'ADAM', brand: 'ADAM', model: 'AE9491000', serial: 'AE9491000', capacidad: '32000 g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-04', nextCalibrationDate: '2026-09-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-057', code: 'LSMCH-EM-057', noActivoUtp: 'CEMCIT 3079', name: 'Balanza Digital de 15000 g', category: CATEGORIES.MEDICION, fabricante: 'KERN', brand: 'KERN', model: 'PES15000-1M', serial: 'PES15000-1M', capacidad: '15000 g', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-09-04', nextCalibrationDate: '2026-09-04', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-058', code: 'LSMCH-EM-058', noActivoUtp: 'No Aplica', name: 'Termómetro digital', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: '9842', serial: '9842', capacidad: '-40 a 230°C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-03-28', nextCalibrationDate: '2026-03-28', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-059', code: 'LSMCH-EM-059', noActivoUtp: 'No Aplica', name: 'Termómetro digital', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: '9842', serial: '9842', capacidad: '-40 a 230°C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-08-20', nextCalibrationDate: '2026-08-20', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-060', code: 'LSMCH-EM-060', noActivoUtp: 'CEMCIT 003051', name: 'Medidor de aire para concreto', category: CATEGORIES.MEDICION, fabricante: 'GILSON', brand: 'GILSON', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-061', code: 'LSMCH-EM-061', noActivoUtp: 'No Aplica', name: 'Termómetro digital de bolsillo', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: 's/n', serial: 's/n', capacidad: '-40° F a 500 °F (-40 °C a 260 °C)', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-062', code: 'LSMCH-EM-062', noActivoUtp: 'No Aplica', name: 'Indicador Digital', category: CATEGORIES.MEDICION, fabricante: 'MITUTOYO', brand: 'MITUTOYO', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-063', code: 'LSMCH-EM-063', noActivoUtp: 'CEMCIT 003051', name: 'Medidor de aire para concreto', category: CATEGORIES.MEDICION, fabricante: 'GILSON', brand: 'GILSON', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-064', code: 'LSMCH-EM-064', noActivoUtp: '174381', name: 'Lector digital', category: CATEGORIES.MEDICION, fabricante: 'FORNEY', brand: 'FORNEY', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-065', code: 'LSMCH-EM-065', noActivoUtp: 'No Aplica', name: 'Termómetro digital de bolsillo', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: 's/n', serial: 's/n', capacidad: '-40° F a 500 °F (-40 °C a 260 °C)', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-03-28', nextCalibrationDate: '2026-03-28', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-066', code: 'LSMCH-EM-066', noActivoUtp: 'No Aplica', name: 'Termómetro digital de bolsillo', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: 's/n', serial: 's/n', capacidad: '-40° F a 500 °F (-40 °C a 260 °C)', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'Anual', lastCalibrationDate: '2025-10-23', nextCalibrationDate: '2026-10-23', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-067', code: 'LSMCH-EM-067', noActivoUtp: 'No Aplica', name: 'Termómetro digital de bolsillo', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: 's/n', serial: 's/n', capacidad: '-40° F a 500 °F (-40 °C a 260 °C)', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-06-08', nextCalibrationDate: '2026-06-08', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-068', code: 'LSMCH-EM-068', noActivoUtp: 'No Aplica', name: 'Termómetro digital de bolsillo', category: CATEGORIES.MEDICION, fabricante: 'TAYLOR', brand: 'TAYLOR', model: 's/n', serial: 's/n', capacidad: '-40° F a 500 °F (-40 °C a 260 °C)', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'LACOMET', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-10-23', nextCalibrationDate: '2026-10-23', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-069', code: 'LSMCH-EM-069', noActivoUtp: '138860', name: 'Analizador spt', category: CATEGORIES.MEDICION, fabricante: 'PILE DYNAMICS', brand: 'PILE DYNAMICS', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-070', code: 'LSMCH-EM-070', noActivoUtp: '185793', name: 'MARCO DE CARGA O PROBADOR DE ESTABILIDAD MARSHALL', category: CATEGORIES.MEDICION, fabricante: 's/n', brand: 's/n', model: '2108', serial: '2108', capacidad: '10 000 lbf', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-071', code: 'LSMCH-EM-071', noActivoUtp: 'No Aplica', name: 'Equipo de corte directo residual', category: CATEGORIES.MEDICION, fabricante: 'GEOCOMP', brand: 'GEOCOMP', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-072', code: 'LSMCH-EM-072', noActivoUtp: 'No Aplica', name: 'Marco de prueba para cbr, consolidación y compresión uniaxial de suelos', category: CATEGORIES.MEDICION, fabricante: 'GEOCOMP', brand: 'GEOCOMP', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-073', code: 'LSMCH-EM-073', noActivoUtp: 'No Aplica', name: 'REGISTRADOR DE TEMPERATURA Y HUMEDAD', category: CATEGORIES.MEDICION, fabricante: 'LOG TAG', brand: 'LOG TAG', model: 'DOC1001932RS', serial: 'DOC1001932RS', capacidad: '(0 a 100%) RH (-30 a 70) °C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-07-14', nextCalibrationDate: '2026-07-14', calibradoPor: 'METROCONTROL', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-074', code: 'LSMCH-EM-074', noActivoUtp: 'No Aplica', name: 'REGISTRADOR DE TEMPERATURA Y HUMEDAD', category: CATEGORIES.MEDICION, fabricante: 'LOG TAG', brand: 'LOG TAG', model: 'DOC1001917NT', serial: 'DOC1001917NT', capacidad: '(0 a 100%) RH (-30 a 70) °C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-07-15', nextCalibrationDate: '2026-07-15', calibradoPor: 'METROCONTROL', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-075', code: 'LSMCH-EM-075', noActivoUtp: 'No Aplica', name: 'REGISTRADOR DE TEMPERATURA Y HUMEDAD', category: CATEGORIES.MEDICION, fabricante: 'LOG TAG', brand: 'LOG TAG', model: 'DOC1001930TC', serial: 'DOC1001930TC', capacidad: '(0 a 100%) RH (-30 a 70) °C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-07-14', nextCalibrationDate: '2026-07-14', calibradoPor: 'METROCONTROL', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-076', code: 'LSMCH-EM-076', noActivoUtp: 'No Aplica', name: 'REGISTRADOR DE TEMPERATURA Y HUMEDAD', category: CATEGORIES.MEDICION, fabricante: 'LOG TAG', brand: 'LOG TAG', model: 'DOC1001933LS', serial: 'DOC1001933LS', capacidad: '(0 a 100%) RH (-30 a 70) °C', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-07-14', nextCalibrationDate: '2026-07-14', calibradoPor: 'METROCONTROL', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-077', code: 'LSMCH-EM-077', noActivoUtp: 'No Aplica', name: 'REGISTRADOR DE TEMPERATURA Y HUMEDAD', category: CATEGORIES.MEDICION, fabricante: 'LOG TAG', brand: 'LOG TAG', model: 'DOC1001931BT', serial: 'DOC1001931BT', capacidad: '(0 a 100%) RH (-30 a 70) °C', location: 'AREA 2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-07-14', nextCalibrationDate: '2026-07-14', calibradoPor: 'METROCONTROL', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-078', code: 'LSMCH-EM-078', noActivoUtp: 'No Aplica', name: 'REGISTRADOR DE TEMPERATURA Y HUMEDAD', category: CATEGORIES.MEDICION, fabricante: 'LOG TAG', brand: 'LOG TAG', model: 'DOC1001934TG', serial: 'DOC1001934TG', capacidad: '(0 a 100%) RH (-30 a 70) °C', location: 'AREA 2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-07-14', nextCalibrationDate: '2026-07-14', calibradoPor: 'METROCONTROL', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-079', code: 'LSMCH-EM-079', noActivoUtp: '200531', name: 'BALANZA DIGITAL', category: CATEGORIES.MEDICION, fabricante: 'RADWAG BALANCES & Scales', brand: 'RADWAG BALANCES & Scales', model: '849331', serial: '849331', capacidad: '25 kg', location: 'AREA 2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: 'C33,25 pm', metodoCalibracion: 'EURAMET/cg-18/V.02', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-18', nextCalibrationDate: '2026-11-18', calibradoPor: 'IC Metrología, S.A.', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-080', code: 'LSMCH-EM-080', noActivoUtp: '200540', name: 'CONTROLS', category: CATEGORIES.MEDICION, fabricante: 'CONTROLS', brand: 'CONTROLS', model: '25006170', serial: '25006170', capacidad: '50 kN', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-11-19', nextCalibrationDate: '2026-11-19', calibradoPor: 'IC Metrología, S.A.', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-081', code: 'LSMCH-EM-081', noActivoUtp: 'No Aplica', name: 'PENETRÓMETRO', category: CATEGORIES.MEDICION, fabricante: 's/n', brand: 's/n', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-082', code: 'LSMCH-EM-082', noActivoUtp: 'No Aplica', name: 'COMPACTADOR MECÁNICO', category: CATEGORIES.MEDICION, fabricante: 's/n', brand: 's/n', model: 's/n', serial: 's/n', capacidad: 'Estándar', location: 'Área No. 1', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-083', code: 'LSMCH-EM-083', noActivoUtp: 'No Aplica', name: 'VERNIER', category: CATEGORIES.MEDICION, fabricante: 's/n', brand: 's/n', model: 's/n', serial: 's/n', capacidad: '0" a 24"', location: 'AREA-3', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2026-05-14', nextCalibrationDate: '2027-05-14', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-084', code: 'LSMCH-EM-084', noActivoUtp: 'No Aplica', name: 'VERNIER', category: CATEGORIES.MEDICION, fabricante: 's/n', brand: 's/n', model: 's/n', serial: 's/n', capacidad: '0" a 18"', location: 'AREA-3', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'ANUAL', lastCalibrationDate: '2025-10-14', nextCalibrationDate: '2026-10-14', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-085', code: 'LSMCH-EM-085', noActivoUtp: '138538', name: 'BALANZA DIGITAL GBK 70a', category: CATEGORIES.MEDICION, fabricante: 'ADAMS EQUIPMENT', brand: 'ADAMS EQUIPMENT', model: 'AE949221972', serial: 'AE949221972', capacidad: '32000g', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-086', code: 'LSMCH-EM-086', noActivoUtp: '138524', name: 'BALANZA DIGITAL GBK 70a', category: CATEGORIES.MEDICION, fabricante: 'ADAMS EQUIPMENT', brand: 'ADAMS EQUIPMENT', model: 'AE949220091', serial: 'AE949220091', capacidad: '32000g', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-087', code: 'LSMCH-EM-087', noActivoUtp: '138525', name: 'BALANZA DIGITAL GBK 70a', category: CATEGORIES.MEDICION, fabricante: 'ADAMS EQUIPMENT', brand: 'ADAMS EQUIPMENT', model: 'AE94922005', serial: 'AE94922005', capacidad: '32000g', location: 'AREA-2', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: 'DGNTI-COPANIT 37-2022', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-088', code: 'LSMCH-EM-088', noActivoUtp: '138258', name: 'TERMÓMETRO INFRARROJO', category: CATEGORIES.MEDICION, fabricante: 'GLOBAL ELITE CORPORATION', brand: 'GLOBAL ELITE CORPORATION', model: 's/n', serial: 's/n', capacidad: '(-50 °F HASTA 1436 °F)', location: 'AREA-3', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-089', code: 'LSMCH-EM-089', noActivoUtp: 'N/A', name: 'MANÓMETRO DE PRESIÓN RESIDUAL MA-170', category: CATEGORIES.MEDICION, fabricante: 'GILSON', brand: 'GILSON', model: '10327', serial: '10327', capacidad: '0 mmg a 1000 mm Hg absoluto', location: 'AREA-3', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-090', code: 'LSMCH-EM-090', noActivoUtp: 'N/A', name: 'DURÓMETRO DE BRINELL', category: CATEGORIES.MEDICION, fabricante: 'RUEDA DE 12"', brand: 'RUEDA DE 12"', model: 's/n', serial: 's/n', capacidad: '0.1g en la pesada menor', location: 'AREA-3', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-091', code: 'LSMCH-EM-091', noActivoUtp: 'N/A', name: 'REGISTRADOR DE TEMPERATURA', category: CATEGORIES.MEDICION, fabricante: 'OMEGA ENGINEERING', brand: 'OMEGA ENGINEERING', model: 's/n', serial: 's/n', capacidad: '(-10 °C a 50 °C / 14 °F a 122 °F)', location: 'AREA-3', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },
  { id: 'EQ-EM-092', code: 'LSMCH-EM-092', noActivoUtp: 'N/A', name: 'REGISTRADOR DE TEMPERATURA', category: CATEGORIES.MEDICION, fabricante: 'OMEGA ENGINEERING', brand: 'OMEGA ENGINEERING', model: 's/n', serial: 's/n', capacidad: '(-10 °C a 50 °C / 14 °F a 122 °F)', location: 'AREA-3', responsible: 'Licdo. Juan Quiel (Responsable Técnico)', metodoMantenimiento: '-', metodoCalibracion: '-', periodoCalibracion: 'Anual', lastCalibrationDate: '1900-01-00', nextCalibrationDate: '', calibradoPor: 'LABM', materialReferencia: 'NA', status: EQUIPMENT_STATUS.OPERATIVO, photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', specifications: {} },

  // --- HERRAMIENTAS (HE) ---
  {
    id: 'EQ-HE-001',
    code: 'LSMCH-HE-001', // Prefijo Oficial HE
    noActivoUtp: 'UTP-HER-012',
    name: 'Juego de Moldes CBR 6" con Disco Espaciador y Trípode',
    softwareVersion: 'N/A',
    category: CATEGORIES.HERRAMIENTAS,
    fabricante: 'Soiltest / ELE',
    brand: 'Soiltest',
    model: 'M-104',
    serial: 'SET-CBR-01',
    capacidad: 'Diámetro 6.0" (152.4 mm)',
    rangos: 'Diámetro 6.0" (152.4 mm)',
    status: EQUIPMENT_STATUS.OPERATIVO,
    location: 'AREA-2 (Almacén de Suelos)',
    responsible: 'Licdo. Juan Quiel',
    metodoMantenimiento: 'Engrase protector anti-corrosión',
    metodoCalibracion: 'Verificación dimensional vernier patrón',
    periodoCalibracion: '12 meses',
    lastCalibrationDate: '2026-01-20',
    nextCalibrationDate: '2027-01-20',
    calibradoPor: 'METROLOGÍA UTP',
    materialReferencia: 'Pie de Rey Patrón Calibrado',
    photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
    specifications: {
      rangos: '6 pulg',
    },
  }
];

export const INITIAL_CALIBRATIONS = [
  {
    id: 'CAL-001',
    equipmentId: 'EQ-EM-001',
    equipmentCode: 'LSMCH-EM-001',
    noActivoUtp: 'UTP-ACT-2019-881',
    brandModel: 'ELE International / ADR-Auto 2000',
    equipmentName: 'Prensa Digital de Compresión 2000 kN',
    rangoPuntosCalibracion: '100 kN - 2000 kN (5 puntos)',
    calibradoPor: 'METROLOGÍA & CALIBRACIÓN S.A.',
    frequencyMonths: 12,
    date: '2025-10-10',
    nextDate: '2026-10-10',
    type: 'Calibración Externa',
    certificateNo: 'CERT-UTP-2025-8831',
    result: 'Aprobado',
    uncertainty: '± 0.45%',
    status: CALIBRATION_STATUS.VIGENTE,
  }
];

export const INITIAL_ACQUISITIONS = [
  {
    id: 'ACQ-2023-01',
    fechaRecepcion: '2023-01-05',
    nombreEquipoBien: 'Matraz Volumétrico 500ml',
    noActivoUtp: 'No Aplica',
    fondosDe: 'FONDOS INSTITUCIONALES UTP',
    especificacionMarca: 'POBEL inc.',
    especificacionDescripcion: 'Matraz graduado Clase A Borosilicato 3.3',
    especificacionCatalogo: 'CAT-POBEL-500',
    especificacionProveedor: 'PROVEEDORA CIENTÍFICA DE PANAMÁ',
    evaluadoPor: 'LICDO. JUAN QUIEL (RESPONSABLE TÉCNICO)',
    areaAlmacenaje: 'AREA-1 (Estante Cristalería)',
    noIdAsignado: 'LSMCH-CR-001',
    recibidoPor: 'ING. AMIR ATENCIO (JEFE DE LABORATORIO)',
    generadoPor: 'LICDO. JUAN QUIEL',
    revisadoPor: 'ING. AMIR ATENCIO',
    aprobadoPor: 'ING. AMIR ATENCIO',
  }
];

export const INITIAL_MAINTENANCES = [
  {
    id: 'MNT-2026-001',
    equipmentId: 'EQ-EM-001',
    equipmentCode: 'LSMCH-EM-001',
    equipmentName: 'Prensa Digital de Compresión 2000 kN',
    type: 'Preventivo',
    date: '2026-02-14',
    technician: 'Ing. Fernando Castro (Service Oficial ELE)',
    provider: 'ELE International Service',
    description: 'Mantenimiento preventivo anual, purga de aceite hidráulico ISO VG 46 y ajuste de sellos.',
    partsReplaced: 'Filtro de aceite 10 micras, O-Rings de pistón',
    cost: '$ 450.00 USD',
    nextDate: '2026-08-14',
    status: 'Completado',
  }
];

export const INITIAL_VERIFICATIONS_RT008 = [
  {
    id: 'VER-RT008-001',
    tipoFondo: 'Funcionamiento',
    ordenCompraNo: 'OC-UTP-2023-045',
    solicitudNo: 'SOL-LSMCH-012',
    tipoBienAdquirido: 'Equipo de Medición',
    nombreBienAdquirido: 'Prensa Digital de Compresión 2000 kN',
    marca: 'ELE International',
    modelo: 'ADR-Auto 2000',
    serie: 'ELE-2019-881',
    proveedor: 'EQUIPOS CIENTÍFICOS S.A.',
    fechaRecibido: '2023-01-05',
    idAsignado: 'LSMCH-EM-001',
    checklist: {
      1: 'SI',
      2: 'SI',
      3: 'SI',
      4: 'SI',
      5: 'SI',
      6: 'SI',
      7: 'SI',
      8: 'SI',
      9: 'SI',
      10: 'SI',
      11: 'SI',
      12: 'SI',
      13: 'SI',
      14: 'SI',
    },
    dictamen: 'Aprobado para Uso',
    observaciones: 'Equipo cumple a satisfacción todas las especificaciones técnicas solicitadas en la Orden de Compra.',
    verificadoPor: 'LICDO. JUAN QUIEL',
    fechaVerificado: '2023-01-06',
    revisadoPor: 'ING. AMIR ATENCIO',
    fechaRevisado: '2023-01-06',
  },
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: 'LOG-001',
    timestamp: '2026-09-22 10:15:30',
    user: 'Licdo. Juan Quiel',
    role: 'Responsable Técnico (Metrología)',
    action: 'CREAR_CALIBRACION',
    details: 'Registrada calibración anual conforme a formato DT-LSMCH-008 para Prensa LSMCH-EM-001.',
  }
];

export const SAMPLE_STATUS = {
  RECIBIDA: 'Recibida',
  EN_ENSAYO: 'En Ensayo',
  COMPLETADA: 'Completada',
  ENTREGADA: 'Entregada',
  RETENIDA: 'Retenida',
};

export const INITIAL_SAMPLES = [
  {
    id: 'SMP-2026-001',
    code: 'LSMCH-MUE-2026-001',
    fechaRecepcion: '2026-09-18',
    fechaEstimadaEntrega: '2026-09-25',
    cliente: 'Ministerio de Obras Públicas (MOP)',
    proyecto: 'Ampliación Carretera David - Boquete (Tramo 2)',
    tipoMaterial: 'Suelos',
    ensayoSolicitado: 'Proctor Modificado & Granulometría (ASTM D698 / D422)',
    cantidad: '2 Sacos de 25 kg',
    ubicacionLab: 'Área 2 - Estante de Suelos A-3',
    tecnicoAsignado: 'Licdo. Juan Quiel',
    responsableRecepcion: 'Ing. Amir Atencio',
    status: 'En Ensayo',
    observaciones: 'Muestra de subrasante extraída en estaca 14+500.',
    cadenaCustodia: [
      { fecha: '2026-09-18 08:30', accion: 'Ingreso a laboratorio y pesaje inicial', usuario: 'Ing. Amir Atencio' },
      { fecha: '2026-09-19 10:15', accion: 'Secado en horno a 110°C (LSMCH-EM-002)', usuario: 'Licdo. Juan Quiel' },
      { fecha: '2026-09-20 14:00', accion: 'Tamizado para Granulometría', usuario: 'Licdo. Juan Quiel' }
    ]
  },
  {
    id: 'SMP-2026-002',
    code: 'LSMCH-MUE-2026-002',
    fechaRecepcion: '2026-09-20',
    fechaEstimadaEntrega: '2026-09-27',
    cliente: 'Constructora Urbina S.A.',
    proyecto: 'Edificio Residencial Las Mesas - Paso Ancho',
    tipoMaterial: 'Concreto',
    ensayoSolicitado: 'Resistencia a la Compresión de Cilindros (ASTM C39)',
    cantidad: '6 Cilindros 4x8"',
    ubicacionLab: 'Cuarto de Curado (Tanque B-1)',
    tecnicoAsignado: 'Ing. Amir Atencio',
    responsableRecepcion: 'Licdo. Juan Quiel',
    status: 'En Ensayo',
    observaciones: 'Resistencia especificada f\'c = 280 kg/cm² (4000 psi). Edad de ensaye 7 y 28 días.',
    cadenaCustodia: [
      { fecha: '2026-09-20 09:00', accion: 'Recepción e identificación de cilindros en molde', usuario: 'Licdo. Juan Quiel' },
      { fecha: '2026-09-21 08:00', accion: 'Desmolde y sumersión en pileta de curado de cal', usuario: 'Ing. Amir Atencio' }
    ]
  },
  {
    id: 'SMP-2026-003',
    code: 'LSMCH-MUE-2026-003',
    fechaRecepcion: '2026-09-15',
    fechaEstimadaEntrega: '2026-09-22',
    cliente: 'Pavimentos de Chiriquí R.L.',
    proyecto: 'Planta de Asfalto Los Anastacios',
    tipoMaterial: 'Asfalto',
    ensayoSolicitado: 'Contenido de Asfalto e Extracción por Centrífuga (ASTM D2172)',
    cantidad: '1 Balde de 5 galones',
    ubicacionLab: 'Área 1 - Laboratorio de Asfaltos',
    tecnicoAsignado: 'Licdo. Juan Quiel',
    responsableRecepcion: 'Ing. Amir Atencio',
    status: 'Completada',
    observaciones: 'Mezcla asfáltica en caliente tipo IV. Informe de laboratorio emitido.',
    cadenaCustodia: [
      { fecha: '2026-09-15 11:20', accion: 'Recepción de muestra caliente', usuario: 'Ing. Amir Atencio' },
      { fecha: '2026-09-16 09:30', accion: 'Extracción de ligante asfáltico y granulometría de agregado recuperado', usuario: 'Licdo. Juan Quiel' },
      { fecha: '2026-09-21 16:00', accion: 'Emisión de informe final de resultados', usuario: 'Licdo. Juan Quiel' }
    ]
  },
  {
    id: 'SMP-2026-004',
    code: 'LSMCH-MUE-2026-004',
    fechaRecepcion: '2026-09-22',
    fechaEstimadaEntrega: '2026-09-29',
    cliente: 'Agregados San José',
    proyecto: 'Cantera Río Caldera - Boquete',
    tipoMaterial: 'Agregados',
    ensayoSolicitado: 'Desgaste Los Ángeles & Gravedad Específica (ASTM C131 / C127)',
    cantidad: '3 Sacos de 30 kg',
    ubicacionLab: 'Depósito Muestras - Área Exterior',
    tecnicoAsignado: 'Ing. Amir Atencio',
    responsableRecepcion: 'Licdo. Juan Quiel',
    status: 'Recibida',
    observaciones: 'Agregado grueso clasificación 3/4". En espera de acondicionamiento de muestra.',
    cadenaCustodia: [
      { fecha: '2026-09-22 14:15', accion: 'Ingreso y rotulado de sacos', usuario: 'Licdo. Juan Quiel' }
    ]
  }
];

// --- BASE DE DATOS DE CLIENTES DE LSMCH ---
export const INITIAL_CLIENTS = [
  {
    id: 'CLI-001',
    nombreEmpresa: 'Constructora Chiriquí, S.A.',
    ruc: '1556942-1-654892 DV 45',
    contactoNombre: 'Ing. Carlos Mendoza',
    cargo: 'Gerente de Calidad',
    telefono: '+507 774-2580',
    celular: '+507 6612-3456',
    email: 'cmendoza@constructorachiriqui.com',
    direccion: 'David, Chiriquí, Vía Boquete Km 3, Edif. Chiriquí Plaza',
    tipoCliente: 'Empresa Privada',
    categoria: 'Frecuente',
    fechaRegistro: '2024-01-15',
    notas: 'Cliente preferencial de proyectos viales y puentes en la provincia.'
  },
  {
    id: 'CLI-002',
    nombreEmpresa: 'Ministerio de Obras Públicas (MOP - Chiriquí)',
    ruc: '8-NT-1-2000 DV 00',
    contactoNombre: 'Ing. Elena Morales',
    cargo: 'Inspectora de Proyectos Viales',
    telefono: '+507 775-4100',
    celular: '+507 6598-1122',
    email: 'elena.morales@mop.gob.pa',
    direccion: 'Calle 3ra Este, Edificio MOP, David, Chiriquí',
    tipoCliente: 'Gubernamental',
    categoria: 'VIP',
    fechaRegistro: '2023-05-10',
    notas: 'Entidad gubernamental. Exonerado de ITBMS según resolución oficial.'
  },
  {
    id: 'CLI-003',
    nombreEmpresa: 'Pavimentos de Chiriquí R.L.',
    ruc: '984521-1-532109 DV 12',
    contactoNombre: 'Licdo. Roberto Samudio',
    cargo: 'Jefe de Operaciones de Planta',
    telefono: '+507 770-8899',
    celular: '+507 6789-4455',
    email: 'rsamudio@pavimentoschiriqui.com',
    direccion: 'Los Anastacios, Dolega, Chiriquí',
    tipoCliente: 'Empresa Privada',
    categoria: 'Frecuente',
    fechaRegistro: '2024-03-22',
    notas: 'Servicios de análisis de mezclas asfálticas y núcleos en caliente.'
  },
  {
    id: 'CLI-004',
    nombreEmpresa: 'Agregados San José S.A.',
    ruc: '458921-2-412589',
    dv: '88',
    contactoNombre: 'Ing. Fernando Ríos',
    responsableProyecto: 'Ing. Fernando Ríos',
    cargo: 'Administrador de Cantera',
    telefono: '+507 720-1450',
    celular: '+507 6412-9988',
    email: 'frios@agregadossanjose.com',
    direccion: 'Boquete, Chiriquí, Sector Río Caldera',
    tipoCliente: 'Empresa Privada',
    categoria: 'Ocasional',
    fechaRegistro: '2024-06-05',
    notas: 'Solicitan caracterización de agregados finos y gruesos periódicamente.'
  },
  {
    id: 'CLI-005',
    nombreEmpresa: 'Proyecto Residencia Unifamiliar',
    ruc: '#N/D',
    dv: '#N/D',
    contactoNombre: 'Cliente Particular',
    responsableProyecto: 'Responsable del proyecto',
    cargo: 'Propietario',
    telefono: '#N/D',
    celular: '#N/D',
    email: '#N/D',
    direccion: 'Casa 27, Palmira Arriba, Boquete Chiriquí',
    tipoCliente: 'Particular',
    categoria: 'Estándar',
    fechaRegistro: '2026-09-23',
    notas: 'Estudio de percolación para sistema sanitario unifamiliar.'
  }
];

// --- CATÁLOGO DE SERVICIOS Y ENSAYOS DE LABORATORIO ---
export const INITIAL_SERVICES_CATALOG = [
  {
    "id": "SRV-0001",
    "codigoEnsayo": "0001",
    "nombre": "Peso unitario por varillado de agregado grueso",
    "area": "Agregados",
    "norma": "ASTM C29/C29M / AASHTO T19/T19M",
    "normas": [
      "ASTM C29/C29M",
      "AASHTO T19/T19M"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 90,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 80,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0002",
    "codigoEnsayo": "0002",
    "nombre": "Prueba de colorimetría (Impurezas orgánicas)",
    "area": "Agregados",
    "norma": "ASTM C40/C40M / AASHTO T21/T21M",
    "normas": [
      "ASTM C40/C40M",
      "AASHTO T21/T21M"
    ],
    "precioUnitario": 35,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 35,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 30,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 25,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0003",
    "codigoEnsayo": "0003",
    "nombre": "Humedad superficial en agregados finos",
    "area": "Agregados",
    "norma": "ASTM C70",
    "normas": [
      "ASTM C70"
    ],
    "precioUnitario": 15,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 15,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 12.5,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 10,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0004",
    "codigoEnsayo": "0004",
    "nombre": "Prueba de desgaste por sulfatos",
    "area": "Agregados",
    "norma": "ASTM C88/C88M / AASHTO T104",
    "normas": [
      "ASTM C88/C88M",
      "AASHTO T104"
    ],
    "precioUnitario": 80,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 80,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 75,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 70,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0005",
    "codigoEnsayo": "0005",
    "nombre": "Densidad específica y porcentaje de absorción en agregado grueso",
    "area": "Agregados",
    "norma": "ASTM C127 / AASHTO T85",
    "normas": [
      "ASTM C127",
      "AASHTO T85"
    ],
    "precioUnitario": 80,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 80,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 70,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 60,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0006",
    "codigoEnsayo": "0006",
    "nombre": "Densidad específica y porcentaje de absorción en agregado fino",
    "area": "Agregados",
    "norma": "ASTM C128 / AASHTO T84",
    "normas": [
      "ASTM C128",
      "AASHTO T84"
    ],
    "precioUnitario": 80,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 80,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 70,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 60,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0007",
    "codigoEnsayo": "0007",
    "nombre": "Desgastes de Los Ángeles",
    "area": "Agregados",
    "norma": "ASTM C131/C131M / AASHTO T96",
    "normas": [
      "ASTM C131/C131M",
      "AASHTO T96"
    ],
    "precioUnitario": 120,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 120,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 100,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 80,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0008",
    "codigoEnsayo": "0008",
    "nombre": "Análisis granulométrico de agregado fino",
    "area": "Agregados",
    "norma": "ASTM C136/C136M / AASHTO T27",
    "normas": [
      "ASTM C136/C136M",
      "AASHTO T27"
    ],
    "precioUnitario": 50,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 50,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 45,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 40,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0009",
    "codigoEnsayo": "0009",
    "nombre": "Prueba para determinar los terrones de arcilla y partículas desmenuzables en agregados",
    "area": "Agregados",
    "norma": "ASTM C142/C142M / AASHTO T112",
    "normas": [
      "ASTM C142/C142M",
      "AASHTO T112"
    ],
    "precioUnitario": 50,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 50,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 45,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 40,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0010",
    "codigoEnsayo": "0010",
    "nombre": "Desgastes de Los Ángeles para agregados de gran tamaño",
    "area": "Agregados",
    "norma": "ASTM C535",
    "normas": [
      "ASTM C535"
    ],
    "precioUnitario": 200,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 200,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 150,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 125,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0011",
    "codigoEnsayo": "0011",
    "nombre": "Contenido total de agua evaporable del agregado mediante secado",
    "area": "Agregados",
    "norma": "ASTM C566 / AASHTO T255",
    "normas": [
      "ASTM C566",
      "AASHTO T255"
    ],
    "precioUnitario": 20,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 20,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 17.5,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 15,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0012",
    "codigoEnsayo": "0012",
    "nombre": "Contenido de vacíos no compactados en agregado fino",
    "area": "Agregados",
    "norma": "ASTM C1252",
    "normas": [
      "ASTM C1252"
    ],
    "precioUnitario": 50,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 50,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 45,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 40,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0013",
    "codigoEnsayo": "0013",
    "nombre": "Muestreo de Agregados",
    "area": "Agregados",
    "norma": "ASTM D75/D75M",
    "normas": [
      "ASTM D75/D75M"
    ],
    "precioUnitario": 40,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 40,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 35,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 30,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0014",
    "codigoEnsayo": "0014",
    "nombre": "Proctor estándar",
    "area": "Suelos",
    "norma": "ASTM D698 / AASHTO T99",
    "normas": [
      "ASTM D698",
      "AASHTO T99"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 90,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 80,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0015",
    "codigoEnsayo": "0015",
    "nombre": "Densidad específica de los sólidos de un suelo",
    "area": "Suelos",
    "norma": "ASTM D854 / AASHTO T100",
    "normas": [
      "ASTM D854",
      "AASHTO T100"
    ],
    "precioUnitario": 50,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 50,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 45,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 40,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0016",
    "codigoEnsayo": "0016",
    "nombre": "Cantidad de material más fino que el tamiz de 0,075 mm (tamiz No. 200) en suelos por lavado",
    "area": "Suelos",
    "norma": "ASTM D1140",
    "normas": [
      "ASTM D1140"
    ],
    "precioUnitario": 50,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 50,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 45,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 35,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0017",
    "codigoEnsayo": "0017",
    "nombre": "Muestreo de suelos mediante perforaciones con barreno",
    "area": "Suelos",
    "norma": "ASTM D1452/D1452M",
    "normas": [
      "ASTM D1452/D1452M"
    ],
    "precioUnitario": 40,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 40,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 35,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 30,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0018",
    "codigoEnsayo": "0018",
    "nombre": "Práctica estándar para especificar color por el Sistema Munsell",
    "area": "Suelos / Agregados",
    "norma": "ASTM D1535",
    "normas": [
      "ASTM D1535"
    ],
    "precioUnitario": 10,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 10,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 7.5,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 5,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0019",
    "codigoEnsayo": "0019",
    "nombre": "Densidad de campo método de cono de arena",
    "area": "Suelos",
    "norma": "ASTM D1556/D1556M / AASHTO T191",
    "normas": [
      "ASTM D1556/D1556M",
      "AASHTO T191"
    ],
    "precioUnitario": 45,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 45,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 40,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 35,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0020",
    "codigoEnsayo": "0020",
    "nombre": "Proctor Modificado",
    "area": "Suelos",
    "norma": "ASTM D1557 / AASHTO T180",
    "normas": [
      "ASTM D1557",
      "AASHTO T180"
    ],
    "precioUnitario": 120,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 120,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 100,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 80,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0021",
    "codigoEnsayo": "0021",
    "nombre": "Prueba de CBR",
    "area": "Suelos",
    "norma": "ASTM D1883 / AASHTO T193",
    "normas": [
      "ASTM D1883",
      "AASHTO T193"
    ],
    "precioUnitario": 200,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 200,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 180,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 160,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0022",
    "codigoEnsayo": "0022",
    "nombre": "Prueba de compresión no confinada de suelos cohesivos",
    "area": "Suelos",
    "norma": "ASTM D2166 / AASHTO T208",
    "normas": [
      "ASTM D2166",
      "AASHTO T208"
    ],
    "precioUnitario": 65,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 65,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 58,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 50,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0023",
    "codigoEnsayo": "0023",
    "nombre": "Contenido de Humedad",
    "area": "Suelos / Agregados / Roca",
    "norma": "ASTM D2216 / AASHTO T265",
    "normas": [
      "ASTM D2216",
      "AASHTO T265"
    ],
    "precioUnitario": 10,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 10,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 7.5,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 5,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0024",
    "codigoEnsayo": "0024",
    "nombre": "Equivalente de arena",
    "area": "Agregados",
    "norma": "ASTM D2419 / AASHTO T176",
    "normas": [
      "ASTM D2419",
      "AASHTO T176"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 75,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 50,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0025",
    "codigoEnsayo": "0025",
    "nombre": "Permeabilidad de Suelos Granulares (Cabeza Constante)",
    "area": "Agregados",
    "norma": "ASTM D2434 / AASHTO T215",
    "normas": [
      "ASTM D2434",
      "AASHTO T215"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 90,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 75,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0026",
    "codigoEnsayo": "0026",
    "nombre": "Consolidación unidimensional de suelos utilizando incrementos de carga",
    "area": "Suelos",
    "norma": "ASTM D2435 / AASHTO T216",
    "normas": [
      "ASTM D2435",
      "AASHTO T216"
    ],
    "precioUnitario": 180,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 180,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 150,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 120,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0027",
    "codigoEnsayo": "0027",
    "nombre": "Prueba estándar de clasificación de suelos (Granulometría, Límites de Atterberg)",
    "area": "Suelos / Agregados",
    "norma": "ASTM D2487",
    "normas": [
      "ASTM D2487"
    ],
    "precioUnitario": 120,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 120,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 100,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 80,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0028",
    "codigoEnsayo": "0028",
    "nombre": "Prueba de corte directo",
    "area": "Suelos",
    "norma": "ASTM D3080 / AASHTO T236",
    "normas": [
      "ASTM D3080",
      "AASHTO T236"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 80,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 70,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0029",
    "codigoEnsayo": "0029",
    "nombre": "Muestreo aleatorio de materiales de construcción (por muestra)",
    "area": "Suelos",
    "norma": "ASTM D3665 / AASHTO R9",
    "normas": [
      "ASTM D3665",
      "AASHTO R9"
    ],
    "precioUnitario": 75,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 75,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 70,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 65,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0030",
    "codigoEnsayo": "0030",
    "nombre": "Prueba de Atterberg (Límite Líquido, Límite Plástico e Índice de Plasticidad)",
    "area": "Suelos",
    "norma": "ASTM D4318 / AASHTO T89, T90",
    "normas": [
      "ASTM D4318",
      "AASHTO T89, T90"
    ],
    "precioUnitario": 60,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 60,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 55,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 50,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0031",
    "codigoEnsayo": "0031",
    "nombre": "Consolidación unidimensional de suelos",
    "area": "Suelos",
    "norma": "ASTM D4546",
    "normas": [
      "ASTM D4546"
    ],
    "precioUnitario": 150,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 150,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 140,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 120,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0032",
    "codigoEnsayo": "0032",
    "nombre": "Porcentaje de partículas fracturadas en el agregado grueso",
    "area": "Agregados",
    "norma": "ASTM D5821",
    "normas": [
      "ASTM D5821"
    ],
    "precioUnitario": 70,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 70,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 60,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 50,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0033",
    "codigoEnsayo": "0033",
    "nombre": "Análisis granulométrico de suelos completo (Tarifa 1 — Base B/.80.00)",
    "area": "Suelos",
    "norma": "ASTM D6913 / AASHTO T311",
    "normas": [
      "ASTM D6913",
      "AASHTO T311"
    ],
    "precioUnitario": 80,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 80,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 50,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 35,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0034",
    "codigoEnsayo": "0034",
    "nombre": "Análisis granulométrico de suelos completo (Tarifa 2 — Base B/.150.00)",
    "area": "Suelos",
    "norma": "ASTM D6913 / AASHTO T311",
    "normas": [
      "ASTM D6913",
      "AASHTO T311"
    ],
    "precioUnitario": 150,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 150,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 100,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 75,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0035",
    "codigoEnsayo": "0035",
    "nombre": "Ensayo DCP (Penetrómetro de cono dinámico para pavimentos poco profundos)",
    "area": "Suelos",
    "norma": "ASTM D6951/D6951M",
    "normas": [
      "ASTM D6951/D6951M"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 85,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 75,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0036",
    "codigoEnsayo": "0036",
    "nombre": "Muestreo de suelos en bloques intactos (cúbicos y cilíndricos)",
    "area": "Suelos",
    "norma": "ASTM D7015/D7015M",
    "normas": [
      "ASTM D7015/D7015M"
    ],
    "precioUnitario": 80,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 80,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 75,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 70,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0037",
    "codigoEnsayo": "0037",
    "nombre": "Densidad (peso unitario) de especímenes de suelo",
    "area": "Suelos",
    "norma": "ASTM D7263 / AASHTO T233",
    "normas": [
      "ASTM D7263",
      "AASHTO T233"
    ],
    "precioUnitario": 90,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 90,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 80,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 70,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0038",
    "codigoEnsayo": "0038",
    "nombre": "Análisis de tamaño de partículas (Hidrometría)",
    "area": "Suelos",
    "norma": "ASTM D7928 / AASHTO T88",
    "normas": [
      "ASTM D7928",
      "AASHTO T88"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 87.5,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 75,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0039",
    "codigoEnsayo": "0039",
    "nombre": "Prueba de percolación (2 hoyos)",
    "area": "Suelos",
    "norma": "No normada",
    "normas": [
      "No normada"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 100,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0040",
    "codigoEnsayo": "0040",
    "nombre": "Evaluación de especificaciones - Agregado fino para el concreto",
    "area": "Agregados",
    "norma": "ETG MOP, Cap. 13",
    "normas": [
      "ETG MOP, Cap. 13"
    ],
    "precioUnitario": 450,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 450,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 400,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 350,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0041",
    "codigoEnsayo": "0041",
    "nombre": "Evaluación de especificaciones - Agregado grueso para el concreto",
    "area": "Agregados",
    "norma": "ETG MOP, Cap. 13",
    "normas": [
      "ETG MOP, Cap. 13"
    ],
    "precioUnitario": 650,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 650,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 600,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 550,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0042",
    "codigoEnsayo": "0042",
    "nombre": "Evaluación de especificaciones - Material selecto o subbase",
    "area": "Suelos",
    "norma": "ETG MOP, Cap. 21",
    "normas": [
      "ETG MOP, Cap. 21"
    ],
    "precioUnitario": 670,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 670,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 550,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 500,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0043",
    "codigoEnsayo": "0043",
    "nombre": "Evaluación de especificaciones - Agregados pétreos",
    "area": "Suelos",
    "norma": "ETG MOP, Cap. 22",
    "normas": [
      "ETG MOP, Cap. 22"
    ],
    "precioUnitario": 800,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 800,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 700,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 600,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0044",
    "codigoEnsayo": "0044",
    "nombre": "Evaluación de especificaciones - Material secante para riego de imprimación",
    "area": "Agregados",
    "norma": "ETG MOP, Cap. 23",
    "normas": [
      "ETG MOP, Cap. 23"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 100,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 90,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 80,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0045",
    "codigoEnsayo": "0045",
    "nombre": "Evaluación de especificaciones - Agregado fino para pavimento de cemento Portland",
    "area": "Agregados",
    "norma": "ETG MOP, Cap. 31",
    "normas": [
      "ETG MOP, Cap. 31"
    ],
    "precioUnitario": 450,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 450,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 425,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 400,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0046",
    "codigoEnsayo": "0046",
    "nombre": "Evaluación de especificaciones - Agregado grueso para pavimento de cemento Portland",
    "area": "Agregados",
    "norma": "ETG MOP, Cap. 31",
    "normas": [
      "ETG MOP, Cap. 31"
    ],
    "precioUnitario": 500,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 500,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 400,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 300,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0047",
    "codigoEnsayo": "0047",
    "nombre": "Prueba a Cilindros de Concreto (7 y 28 días de ensayo, incluye: muestreo, temperatura, Asentamiento, toma de cilindros, curado y compresión)",
    "area": "Concreto",
    "norma": "ASTM C172, ASTM C143, ASTM C1064, ASTM C31, ASTM C39",
    "normas": [
      "ASTM C172, ASTM C143, ASTM C1064, ASTM C31, ASTM C39"
    ],
    "precioUnitario": 145,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 145,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 135,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 130,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0048",
    "codigoEnsayo": "0048",
    "nombre": "Prueba a Cilindros de Concreto (7, 14 y 28 días de ensayo, incluye: muestreo, temperatura, Asentamiento, toma de cilindros, curado y compresión)",
    "area": "Concreto",
    "norma": "ASTM C172, ASTM C143, ASTM C1064, ASTM C31, ASTM C39",
    "normas": [
      "ASTM C172, ASTM C143, ASTM C1064, ASTM C31, ASTM C39"
    ],
    "precioUnitario": 195,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 195,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 180,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 170,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0049",
    "codigoEnsayo": "0049",
    "nombre": "Control de Calidad (Temperatura y Asentamiento)",
    "area": "Concreto",
    "norma": "ASTM C1064, ASTM C143",
    "normas": [
      "ASTM C1064, ASTM C143"
    ],
    "precioUnitario": 15,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 15,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 12,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 10,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0050",
    "codigoEnsayo": "0050",
    "nombre": "Peso Unitario en laboratorio",
    "area": "Concreto",
    "norma": "ASTM C138",
    "normas": [
      "ASTM C138"
    ],
    "precioUnitario": 50,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 50,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0051",
    "codigoEnsayo": "0051",
    "nombre": "Peso Unitario en campo",
    "area": "Concreto",
    "norma": "ASTM C138",
    "normas": [
      "ASTM C138"
    ],
    "precioUnitario": 75,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 75,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0052",
    "codigoEnsayo": "0052",
    "nombre": "Contenido de aire por el método de presión en laboratorio",
    "area": "Concreto",
    "norma": "ASTM C231",
    "normas": [
      "ASTM C231"
    ],
    "precioUnitario": 75,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 75,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0053",
    "codigoEnsayo": "0053",
    "nombre": "Contenido de aire por el método de presión en campo",
    "area": "Concreto",
    "norma": "ASTM C21",
    "normas": [
      "ASTM C21"
    ],
    "precioUnitario": 100,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 100,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0054",
    "codigoEnsayo": "0054",
    "nombre": "Prueba a Viguetas de Concreto (7 y 28 días de ensayo, incluye: muestreo, temperatura, revenimiento, toma de vigueta, curado y módulo de rotura)",
    "area": "Concreto",
    "norma": "ASTM C172, ASTM C143, ASTM C1064, ASTM C31, ASTM C78",
    "normas": [
      "ASTM C172, ASTM C143, ASTM C1064, ASTM C31, ASTM C78"
    ],
    "precioUnitario": 200,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 200,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 190,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 180,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0055",
    "codigoEnsayo": "0055",
    "nombre": "Diseño de Mezcla según ACI (sin aditivos)*",
    "area": "Concreto",
    "norma": "ACI 211",
    "normas": [
      "ACI 211"
    ],
    "precioUnitario": 2000,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 2000,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": null,
        "precio": 1800,
        "etiqueta": "2 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0056",
    "codigoEnsayo": "0056",
    "nombre": "Diseño de Mezcla según ACI (con aditivos)*",
    "area": "Concreto",
    "norma": "ACI 211",
    "normas": [
      "ACI 211"
    ],
    "precioUnitario": 2500,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 2500,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": null,
        "precio": 2000,
        "etiqueta": "2 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0057",
    "codigoEnsayo": "0057",
    "nombre": "Verificación de dosificación de diseño de concreto normal",
    "area": "Concreto",
    "norma": "ASTM C172, ASTM C1064, ASTM C143, ASTM C31, ASTM C39",
    "normas": [
      "ASTM C172, ASTM C1064, ASTM C143, ASTM C31, ASTM C39"
    ],
    "precioUnitario": 500,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 500,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0058",
    "codigoEnsayo": "0058",
    "nombre": "Verificación de dosificación de diseño de concreto a flexión**",
    "area": "Concreto",
    "norma": "ASTM C172, ASTM C1064, ASTM C143, ASTM C31, ASTM C78",
    "normas": [
      "ASTM C172, ASTM C1064, ASTM C143, ASTM C31, ASTM C78"
    ],
    "precioUnitario": 750,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 750,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0059",
    "codigoEnsayo": "0059",
    "nombre": "Prueba a compresión de Bloques de Concreto (Bloques 4\")",
    "area": "Concreto",
    "norma": "COPANIT 48-2001/ COPANIT 163-2001",
    "normas": [
      "COPANIT 48-2001/ COPANIT 163-2001"
    ],
    "precioUnitario": 110,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 110,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 105,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 100,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0060",
    "codigoEnsayo": "0060",
    "nombre": "Prueba a compresión de Bloques de Concreto (Bloques 6\")",
    "area": "Concreto",
    "norma": "COPANIT 48-2001/ COPANIT 163-2001",
    "normas": [
      "COPANIT 48-2001/ COPANIT 163-2001"
    ],
    "precioUnitario": 110,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 110,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 105,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 100,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0061",
    "codigoEnsayo": "0061",
    "nombre": "Prueba a compresión de Bloques de Concreto (Bloques 8\")",
    "area": "Concreto",
    "norma": "COPANIT 48-2001/ COPANIT 163-2001",
    "normas": [
      "COPANIT 48-2001/ COPANIT 163-2001"
    ],
    "precioUnitario": 120,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 120,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 115,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 110,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0062",
    "codigoEnsayo": "0062",
    "nombre": "Evaluación bloques de arcilla para Mampostería (10 unidades)",
    "area": "Concreto",
    "norma": "ASTM C140, COPANIT No.230, COPANIT No.229. ASTM C56, ASTM C67",
    "normas": [
      "ASTM C140, COPANIT No.230, COPANIT No.229. ASTM C56, ASTM C67"
    ],
    "precioUnitario": 175,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 175,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 160,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 150,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0063",
    "codigoEnsayo": "0063",
    "nombre": "Evaluación de la Resistencia a compresión de Bloques Lincoln",
    "area": "Concreto",
    "norma": "ASTM C140, ASTM C497",
    "normas": [
      "ASTM C140, ASTM C497"
    ],
    "precioUnitario": 1060,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 1060,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0064",
    "codigoEnsayo": "0064",
    "nombre": "Evaluación de la Resistencia a flexión de Bloques Lincoln",
    "area": "Concreto",
    "norma": "ASTM C140, ASTM C497",
    "normas": [
      "ASTM C140, ASTM C497"
    ],
    "precioUnitario": 580,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 580,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0065",
    "codigoEnsayo": "0065",
    "nombre": "Evaluación de calidad de adoquines sin flexión",
    "area": "Concreto",
    "norma": "ASTM C140, ASTM C902, ASTM C936, ASTM C1272",
    "normas": [
      "ASTM C140, ASTM C902, ASTM C936, ASTM C1272"
    ],
    "precioUnitario": 350,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 350,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0066",
    "codigoEnsayo": "0066",
    "nombre": "Evaluación de calidad de adoquines compresión y flexión",
    "area": "Concreto",
    "norma": "ASTM C140, ASTM C902, ASTM C936, ASTM C1272",
    "normas": [
      "ASTM C140, ASTM C902, ASTM C936, ASTM C1272"
    ],
    "precioUnitario": 455,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 455,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0067",
    "codigoEnsayo": "0067",
    "nombre": "Extracción, corte y compresión a núcleo de diámetro externo de 3\" y 4\", hasta 8\" de largo",
    "area": "Concreto",
    "norma": "ACI 318S, ASTM C42",
    "normas": [
      "ACI 318S, ASTM C42"
    ],
    "precioUnitario": 175,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 175,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": null,
        "precio": 105,
        "etiqueta": "2 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0068",
    "codigoEnsayo": "0068",
    "nombre": "Extracción, corte y compresión a núcleo de diámetro externo de 3\" y 4\", hasta 17\" de largo",
    "area": "Concreto",
    "norma": "ASTM C140, ASTM C902, ASTM C936, ASTM C1272",
    "normas": [
      "ASTM C140, ASTM C902, ASTM C936, ASTM C1272"
    ],
    "precioUnitario": 250,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 250,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0069",
    "codigoEnsayo": "0069",
    "nombre": "Dimensionamiento de núcleo",
    "area": "Concreto",
    "norma": "ASTM C42",
    "normas": [
      "ASTM C42"
    ],
    "precioUnitario": 10,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 10,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0070",
    "codigoEnsayo": "0070",
    "nombre": "Compresión de cilindros de concreto",
    "area": "Concreto",
    "norma": "ASTM C39",
    "normas": [
      "ASTM C39"
    ],
    "precioUnitario": 15,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 15,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0071",
    "codigoEnsayo": "0071",
    "nombre": "Compresión simple de núcleo de concreto",
    "area": "Concreto",
    "norma": "ACI 318, ASTM C617, ASTM C42",
    "normas": [
      "ACI 318, ASTM C617, ASTM C42"
    ],
    "precioUnitario": 20,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 20,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0072",
    "codigoEnsayo": "0072",
    "nombre": "Reparación de la perforación con reparador tipo mortero (uso general)",
    "area": "Concreto",
    "norma": "No normada",
    "normas": [
      "No normada"
    ],
    "precioUnitario": 20,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 20,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0073",
    "codigoEnsayo": "0073",
    "nombre": "Prueba brasileña (tensión directa)",
    "area": "Concreto",
    "norma": "ASTM C496",
    "normas": [
      "ASTM C496"
    ],
    "precioUnitario": 25,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 25,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0074",
    "codigoEnsayo": "0074",
    "nombre": "Determinación de espesor de elemento de concreto por núcleo extraído",
    "area": "Concreto",
    "norma": "No normada",
    "normas": [
      "No normada"
    ],
    "precioUnitario": 15,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 15,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0075",
    "codigoEnsayo": "0075",
    "nombre": "Determinación de espesor de capa base por núcleo extraído",
    "area": "Concreto",
    "norma": "No normada",
    "normas": [
      "No normada"
    ],
    "precioUnitario": 15,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 15,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0076",
    "codigoEnsayo": "0076",
    "nombre": "Preparación de superficie para ensayo de esclerómetro",
    "area": "Concreto",
    "norma": "ASTM C805",
    "normas": [
      "ASTM C805"
    ],
    "precioUnitario": 12.5,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 12.5,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0077",
    "codigoEnsayo": "0077",
    "nombre": "Ensayo de esclerómetro o martillo de rebote*",
    "area": "Concreto",
    "norma": "ASTM C805",
    "normas": [
      "ASTM C805"
    ],
    "precioUnitario": 75,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 75,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0078",
    "codigoEnsayo": "0078",
    "nombre": "Compresión de Tubo de concreto de 30 a 60 cm – Clase III",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 250,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 250,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0079",
    "codigoEnsayo": "0079",
    "nombre": "Compresión de Tubo de concreto de 75 a 105 cm – Clase III",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 300,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 300,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0080",
    "codigoEnsayo": "0080",
    "nombre": "Compresión de Tubo de 120 a 150 cm – Clase III",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 350,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 350,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0081",
    "codigoEnsayo": "0081",
    "nombre": "Compresión de Tubo de concreto de 180 a 210 cm – Clase III",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 1050,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 1050,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0082",
    "codigoEnsayo": "0082",
    "nombre": "Compresión de Tubo de concreto de 230 a 250 cm – Clase III",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 1200,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 1200,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0083",
    "codigoEnsayo": "0083",
    "nombre": "Compresión de Tubo de concreto de 30 a 60 cm – Clase IV - V",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 670,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 670,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0084",
    "codigoEnsayo": "0084",
    "nombre": "Compresión de Tubo de concreto de 75 a 105 cm – Clase IV - V",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 890,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 890,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0085",
    "codigoEnsayo": "0085",
    "nombre": "Compresión de Tubo de 120 a 150 cm – Clase IV - V",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 1050,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 1050,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0086",
    "codigoEnsayo": "0086",
    "nombre": "Compresión de Tubo de concreto de 180 a 210 cm – Clase IV - V",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 1150,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 1150,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0087",
    "codigoEnsayo": "0087",
    "nombre": "Compresión de Tubo de concreto de 230 a 250 cm – Clase IV - V",
    "area": "Concreto",
    "norma": "ASTM C497",
    "normas": [
      "ASTM C497"
    ],
    "precioUnitario": 1300,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 1300,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0088",
    "codigoEnsayo": "0088",
    "nombre": "Prueba de percusión mecánica de suelos a 6 mts de profundidad o rechazo. Incluye pruebas de penetración estándar (SPT), contenido de agua, clasificación de suelos (Límites de Atterberg, granulometría de las muestras del SPT)",
    "area": "Suelos",
    "norma": "ASTM D1586, ASTM D4318, ASTM D6913, ASTM D2216, ASTM D2487",
    "normas": [
      "ASTM D1586, ASTM D4318, ASTM D6913, ASTM D2216, ASTM D2487"
    ],
    "precioUnitario": 660,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 660,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0089",
    "codigoEnsayo": "0089",
    "nombre": "Prueba de percusión mecánica de suelos a 8 mts de profundidad o rechazo. Incluye pruebas de penetración estándar (SPT), contenido de agua, clasificación de suelos (Límites de Atterberg, granulometría de las muestras del SPT)",
    "area": "Suelos",
    "norma": "ASTM D1586, ASTM D4318, ASTM D6913, ASTM D854, ASTM D2216, ASTM D2487",
    "normas": [
      "ASTM D1586, ASTM D4318, ASTM D6913, ASTM D854, ASTM D2216, ASTM D2487"
    ],
    "precioUnitario": 800,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 800,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0090",
    "codigoEnsayo": "0090",
    "nombre": "Prueba de percusión mecánica de suelos a 10 mts de profundidad o rechazo. Incluye pruebas de penetración estándar (SPT), contenido de agua, clasificación de suelos (Límites de Atterberg, granulometría de las muestras del SPT)",
    "area": "Suelos",
    "norma": "ASTM D1586, ASTM D4318, ASTM D6913, ASTM D854, ASTM D2216, ASTM D2487",
    "normas": [
      "ASTM D1586, ASTM D4318, ASTM D6913, ASTM D854, ASTM D2216, ASTM D2487"
    ],
    "precioUnitario": 940,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 940,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0091",
    "codigoEnsayo": "0091",
    "nombre": "Prueba de percusión mecánica de suelos a 6 mts de profundidad o rechazo. Incluye pruebas de penetración estándar (SPT), contenido de agua, clasificación visual de suelos",
    "area": "Suelos",
    "norma": "ASTM D1586, ASTM D2216, ASTM D2488",
    "normas": [
      "ASTM D1586, ASTM D2216, ASTM D2488"
    ],
    "precioUnitario": 420,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 420,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0092",
    "codigoEnsayo": "0092",
    "nombre": "Prueba de percusión mecánica de suelos a 8 mts de profundidad o rechazo. Incluye pruebas de penetración estándar (SPT), contenido de agua, clasificación visual de suelos",
    "area": "Suelos",
    "norma": "ASTM D1586, ASTM D2216, ASTM D2488",
    "normas": [
      "ASTM D1586, ASTM D2216, ASTM D2488"
    ],
    "precioUnitario": 560,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 560,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0093",
    "codigoEnsayo": "0093",
    "nombre": "Prueba de percusión mecánica de suelos a 10 mts de profundidad o rechazo. Incluye pruebas de penetración estándar (SPT), contenido de agua, clasificación visual de suelos",
    "area": "Suelos",
    "norma": "ASTM D1586, ASTM D2216, ASTM D2488",
    "normas": [
      "ASTM D1586, ASTM D2216, ASTM D2488"
    ],
    "precioUnitario": 700,
    "preciosEscala": [
      {
        "min": 1,
        "max": null,
        "precio": 700,
        "etiqueta": "Tarifa única"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0094",
    "codigoEnsayo": "0094",
    "nombre": "Análisis granulométrico de agregado grueso",
    "area": "Agregados",
    "norma": "ASTM C136/C136M / AASHTO T27",
    "normas": [
      "ASTM C136/C136M",
      "AASHTO T27"
    ],
    "precioUnitario": 50,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 50,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 45,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 40,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  },
  {
    "id": "SRV-0095",
    "codigoEnsayo": "0095",
    "nombre": "Muestreo inalterado de suelos utilizando tubo de pared delgada para propósitos geotécnicos",
    "area": "Suelos",
    "norma": "ASTM D1587/D1587M / AASHTO T207",
    "normas": [
      "ASTM D1587/D1587M",
      "AASHTO T207"
    ],
    "precioUnitario": 75,
    "preciosEscala": [
      {
        "min": 1,
        "max": 1,
        "precio": 75,
        "etiqueta": "1 ensayo"
      },
      {
        "min": 2,
        "max": 4,
        "precio": 70,
        "etiqueta": "2 a 4 ensayos"
      },
      {
        "min": 5,
        "max": null,
        "precio": 65,
        "etiqueta": "5 o más ensayos"
      }
    ],
    "tiempoEntregaDias": 3,
    "muestraRequerida": "",
    "descripcion": ""
  }
];

// --- TARIFARIO OFICIAL DE MOVILIZACIÓN POR ZONAS (LSMCH UTP) ---
export const MOVILIZACION_ZONAS_CATALOG = [
  { zona: 'Zona No. 1', lugar: 'Las Lomas', precio: 0.00 },
  { zona: 'Zona No. 1', lugar: 'Aguacatal', precio: 0.00 },
  { zona: 'Zona No. 1', lugar: 'Portachuelos', precio: 0.00 },
  { zona: 'Zona No. 1', lugar: 'San José', precio: 0.00 },
  { zona: 'Zona No. 1', lugar: 'Pedregal', precio: 0.00 },
  { zona: 'Zona No. 1', lugar: 'Bágala', precio: 0.00 },
  { zona: 'Zona No. 1', lugar: 'San Pablo Viejo', precio: 0.00 },
  { zona: 'Zona No. 1', lugar: 'San Pablo Nuevo', precio: 0.00 },

  { zona: 'Zona No. 2', lugar: 'Mata del Nance', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'Quiteño', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'Bijagual', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'Corozal', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'Los Algarrobos', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'Chiriquí', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'San Pablo Viejo Arriba', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'San Carlos', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'Dolega', precio: 5.00 },
  { zona: 'Zona No. 2', lugar: 'Los Anastacios', precio: 5.00 },

  { zona: 'Zona No. 3', lugar: 'Boquerón', precio: 10.00 },
  { zona: 'Zona No. 3', lugar: 'Alanje', precio: 10.00 },
  { zona: 'Zona No. 3', lugar: 'Bugaba', precio: 10.00 },
  { zona: 'Zona No. 3', lugar: 'El Francés', precio: 10.00 },
  { zona: 'Zona No. 3', lugar: 'Potrerillos Abajo', precio: 10.00 },

  { zona: 'Zona No. 4', lugar: 'Potrerillos Arriba', precio: 15.00 },
  { zona: 'Zona No. 4', lugar: 'Boquete', precio: 15.00 },
  { zona: 'Zona No. 4', lugar: 'Gualaca', precio: 15.00 },

  { zona: 'Zona No. 5', lugar: 'Horconcitos', precio: 20.00 },
  { zona: 'Zona No. 5', lugar: 'San Lorenzo', precio: 20.00 },

  { zona: 'Zona No. 6', lugar: 'Frontera', precio: 20.00 },
  { zona: 'Zona No. 6', lugar: 'Los Planes (Gualaca)', precio: 20.00 },

  { zona: 'Zona No. 7', lugar: 'Boca Chica', precio: 20.00 },
  { zona: 'Zona No. 7', lugar: 'Volcán', precio: 20.00 },
  { zona: 'Zona No. 7', lugar: 'Progreso', precio: 20.00 },
  { zona: 'Zona No. 7', lugar: 'Cerro Punta', precio: 20.00 },

  { zona: 'Zona No. 8', lugar: 'Manaca Norte', precio: 25.00 },
  { zona: 'Zona No. 8', lugar: 'Fortuna (presa)', precio: 25.00 },

  { zona: 'Zona No. 9', lugar: 'San Félix', precio: 30.00 },
  { zona: 'Zona No. 9', lugar: 'Las Lajas', precio: 30.00 },

  { zona: 'Zona No. 10', lugar: 'Remedios', precio: 35.00 },
  { zona: 'Zona No. 10', lugar: 'Tolé', precio: 35.00 },
  { zona: 'Zona No. 10', lugar: 'Río Sereno', precio: 35.00 },
  { zona: 'Zona No. 10', lugar: 'Puerto Armuelles', precio: 35.00 },

  { zona: 'Otras Zonas', lugar: 'David, Chiriquí', precio: 0.00 },
  { zona: 'Otras Zonas', lugar: 'Chiriquí Grande', precio: 120.00 },
  { zona: 'Otras Zonas', lugar: 'Área Comarcal', precio: 120.00 },
  { zona: 'Otras Zonas', lugar: 'Almirante', precio: 225.00 },
  { zona: 'Otras Zonas', lugar: 'Changuinola', precio: 260.00 },
  { zona: 'Otras Zonas', lugar: 'Isla Colón', precio: 320.00 },
];

// --- COTIZACIONES (COT-LSMCH) ---
export const INITIAL_QUOTATIONS = [
  {
    id: 'COT-2026-001',
    numeroCotizacion: 'COT-LSMCH-2026-001',
    clientId: 'CLI-001',
    clientNombre: 'Constructora Chiriquí, S.A.',
    clientRuc: '1556942-1-654892 DV 45',
    clientContacto: 'Ing. Carlos Mendoza',
    clientEmail: 'cmendoza@constructorachiriqui.com',
    proyecto: 'Construcción de Puente sobre Río Chiriquí Viejo',
    fecha: '2026-09-18',
    validezDias: 30,
    items: [
      {
        serviceId: 'SRV-SU-003',
        codigoEnsayo: 'ENS-SU-003',
        nombre: 'Compactación Proctor Modificado',
        norma: 'ASTM D1557',
        cantidad: 2,
        precioUnitario: 95.00,
        subtotal: 190.00
      },
      {
        serviceId: 'SRV-SU-004',
        codigoEnsayo: 'ENS-SU-004',
        nombre: 'Razón de Soporte de California (CBR) en Laboratorio',
        norma: 'ASTM D1883',
        cantidad: 2,
        precioUnitario: 180.00,
        subtotal: 360.00
      }
    ],
    subtotal: 550.00,
    itbmsAplica: false,
    itbmsMonto: 0.00,
    total: 550.00,
    status: 'Aprobada',
    observaciones: 'Tiempo estimado de ejecución: 7 días hábiles tras recibir las muestras en laboratorio. Muestras entregadas por el cliente.',
    creadoPor: 'Ing. Amir Atencio'
  },
  {
    id: 'COT-2026-002',
    numeroCotizacion: 'COT-LSMCH-2026-002',
    clientId: 'CLI-002',
    clientNombre: 'Ministerio de Obras Públicas (MOP - Chiriquí)',
    clientRuc: '8-NT-1-2000 DV 00',
    clientContacto: 'Ing. Elena Morales',
    clientEmail: 'elena.morales@mop.gob.pa',
    proyecto: 'Rehabilitación Carretera David - Boquete (Tramo 2)',
    fecha: '2026-09-20',
    validezDias: 60,
    items: [
      {
        serviceId: 'SRV-AG-001',
        codigoEnsayo: 'ENS-AG-001',
        nombre: 'Desgaste Los Ángeles (Resistencia a la Abrasión)',
        norma: 'ASTM C131',
        cantidad: 3,
        precioUnitario: 140.00,
        subtotal: 420.00
      },
      {
        serviceId: 'SRV-CO-001',
        codigoEnsayo: 'ENS-CO-001',
        nombre: 'Resistencia a la Compresión de Cilindros de Concreto',
        norma: 'ASTM C39',
        cantidad: 12,
        precioUnitario: 18.00,
        subtotal: 216.00
      }
    ],
    subtotal: 636.00,
    itbmsAplica: false, // Exonerado gubernamental
    itbmsMonto: 0.00,
    total: 636.00,
    status: 'Enviada',
    observaciones: 'Cotización exonerada de ITBMS por ser entidad estatal. Tarifas institucionales UTP.',
    creadoPor: 'Licdo. Juan Quiel'
  },
  {
    id: 'COT-2026-093',
    numeroCotizacion: 'COT-LSMCH-2026-093',
    numeroCorto: '093',
    anio: '2026',
    clientId: 'CLI-005',
    clientNombre: 'Proyecto Residencia Unifamiliar',
    clientRuc: '#N/D',
    clientDv: '#N/D',
    clientContacto: 'Cliente Particular',
    clientResponsable: 'Responsable del proyecto',
    clientTelefono: '#N/D',
    clientEmail: '#N/D',
    clientDireccion: 'Casa 27, Palmira Arriba, Boquete Chiriquí',
    proyecto: 'Construcción de Residencia Unifamiliar',
    ubicacion: 'Casa 27, Palmira Arriba, Boquete Chiriquí',
    fecha: '2026-09-23',
    validezDias: 30,
    items: [
      {
        norma: 'No normada',
        muestra: 'Suelo',
        cantidad: 1,
        descripcion: 'Prueba de percolación ( 2 hoyos)',
        precioUnitario: 100.00,
        subtotal: 100.00
      }
    ],
    subtotal: 100.00,
    movilizacionLugar: 'Boquete',
    movilizacionMonto: 15.00,
    viaticosMonto: 0.00,
    itbmsAplica: false,
    itbmsMonto: 0.00,
    total: 115.00,
    cotizadoPor: 'Licdo. Ricardo Montero',
    status: 'Enviada',
    observaciones: 'El área donde se realizaran los estudios debe estar libre de escombros y limpio de malezas. De igual forma el cliente de ubicar de ser posible los dos puntos donde sea las percolaciones, o bien indicarnos el recorrido del sistema sanitario de acuerdo a los planos.',
    creadoPor: 'Licdo. Ricardo Montero'
  }
];

// --- ÓRDENES DE SERVICIO (OS-LSMCH) ---
export const INITIAL_SERVICE_ORDERS = [
  {
    id: 'OS-2026-001',
    numeroOrden: 'OS-LSMCH-2026-001',
    cotizacionId: 'COT-2026-001',
    numeroCotizacion: 'COT-LSMCH-2026-001',
    clientId: 'CLI-001',
    clientNombre: 'Constructora Chiriquí, S.A.',
    clientRuc: '1556942-1-654892 DV 45',
    clientContacto: 'Ing. Carlos Mendoza',
    proyecto: 'Construcción de Puente sobre Río Chiriquí Viejo',
    fechaOrden: '2026-09-19',
    fechaEntregaEstimada: '2026-09-26',
    montoTotal: 588.50,
    estado: 'En Proceso',
    responsableTecnico: 'Licdo. Juan Quiel',
    aprobadoPor: 'Ing. Amir Atencio',
    cantidadInformes: 1,
    informeLsmch: 'INF-LSMCH-001-2026',
    informesList: ['INF-LSMCH-001-2026'],
    muestrasAsociadas: ['LSMCH-MUE-2026-001'],
    items: [
      { codigoEnsayo: 'ENS-SU-003', nombre: 'Compactación Proctor Modificado', cantidad: 2 },
      { codigoEnsayo: 'ENS-SU-004', nombre: 'Razón de Soporte de California (CBR)', cantidad: 2 }
    ],
    observaciones: 'Muestras recibidas en buenas condiciones. Ensayos en ejecución.'
  }
];

// --- PEDIDOS DE CLIENTES (RA-LSMCH-037) ---
export const INITIAL_CLIENT_ORDERS = [
  {
    id: 'PED-2026-001',
    numeroPedido: 'PED-LSMCH-2026-001',
    fechaPedido: '2026-09-18',
    cotizacionId: 'COT-2026-001',
    numeroCotizacion: 'COT-LSMCH-2026-001',
    pasaACotizacion: 'Sí',
    clientNombre: 'Constructora Chiriquí, S.A.',
    clientDireccion: 'David, Chiriquí, Vía Boquete',
    clientRuc: '1556942-1-654892',
    clientDv: '45',
    proyecto: 'Construcción de Puente sobre Río Chiriquí Viejo',
    ubicacionProyecto: 'David, Chiriquí',
    clientTelefono: '775-4321',
    clientContacto: 'Ing. Carlos Mendoza / Arq. Elena Morales',
    clientCelular: '6677-8899',
    clientEmail: 'cmendoza@constructorachiriqui.com',
    observaciones: 'El cliente requiere ensayos de percolación y granulometría para diseño de pavimentos.',
    atendidoPor: 'Licdo. Ricardo Montero',
    items: [
      { id: 'ITEM-1', ensayoNombre: 'Prueba de percolación (2 hoyos)', tipoMuestra: 'Suelo', cantidad: 2, normaMetodo: 'No normada' },
      { id: 'ITEM-2', ensayoNombre: 'Análisis Granulométrico por Tamizado', tipoMuestra: 'Agregado', cantidad: 1, normaMetodo: 'ASTM C136' }
    ]
  }
];

// --- REGISTRO DE ENTRADA DE CERTIFICADOS DE CALIBRACIÓN AL LSMCH (RT-LSMCH-056) ---
export const INITIAL_CALIBRATION_REPORTS = [
  {
    id: 'CR-2023-001',
    equipmentId: 'EQ-EM-001',
    internalId: 'LSMCH-EM-001',
    equipmentName: 'Maquina de compresión Forney',
    noActivoUtp: '1827',
    fechaRecepcion: '2023-11-01',
    certificateNo: '03-SI-248-2023',
    fechaCalibracion: '2023-10-23',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: 'Certificado conforme a ASTM E4-20 y criterios ISO/IEC 17025.',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado para uso en ensayos oficiales. Se actualiza ficha de inventario y etiqueta QR del equipo.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-02',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-03',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-002',
    equipmentId: 'EQ-EM-003',
    internalId: 'LSMCH-EM-003',
    equipmentName: 'Anillo de carga',
    noActivoUtp: '33252',
    fechaRecepcion: '2023-11-01',
    certificateNo: '03-SI-249-2023',
    fechaCalibracion: '2023-10-23',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: 'Calibración conforme a norma ASTM E74-18e1.',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado para uso en ensayo Marshall.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-02',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-03',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-003',
    equipmentId: 'EQ-EM-036',
    internalId: 'LSMCH-EM-036',
    equipmentName: 'Balanza digital TP8200',
    noActivoUtp: '171106',
    fechaRecepcion: '2023-11-02',
    certificateNo: '03-SI-277-2023',
    fechaCalibracion: '2023-10-24',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: 'Calibración conforme a DGNTI-COPANIT 37-2022.',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-03',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-04',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-004',
    equipmentId: 'EQ-EM-037',
    internalId: 'LSMCH-EM-037',
    equipmentName: 'Balanza digital TP820',
    noActivoUtp: '171107',
    fechaRecepcion: '2023-11-02',
    certificateNo: '03-SI-278-2023',
    fechaCalibracion: '2023-10-24',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: 'Calibración conforme.',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-03',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-04',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-005',
    equipmentId: 'EQ-EM-038',
    internalId: 'LSMCH-EM-038',
    equipmentName: 'Balanza digital TP820',
    noActivoUtp: '171108',
    fechaRecepcion: '2023-11-02',
    certificateNo: '03-SI-279-2023',
    fechaCalibracion: '2023-10-24',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: 'Calibración conforme.',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-03',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-04',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-006',
    equipmentId: 'EQ-EM-039',
    internalId: 'LSMCH-EM-039',
    equipmentName: 'Balanza digital 10 000 g',
    noActivoUtp: 'No Aplica',
    fechaRecepcion: '2023-11-02',
    certificateNo: '03-SI-280-2023',
    fechaCalibracion: '2023-10-25',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: 'Calibración conforme.',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-03',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-04',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-007',
    equipmentId: 'EQ-EM-012',
    internalId: 'LSMCH-EM-012',
    equipmentName: 'Balanza 20 kg',
    noActivoUtp: '93092',
    fechaRecepcion: '2023-11-03',
    certificateNo: '03-SI-281-2023',
    fechaCalibracion: '2023-10-25',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: '',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado para uso en laboratorio.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-04',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-05',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-008',
    equipmentId: 'EQ-EM-009',
    internalId: 'LSMCH-EM-009',
    equipmentName: 'Balanza 2610 g',
    noActivoUtp: '13894',
    fechaRecepcion: '2023-11-03',
    certificateNo: '03-SI-282-2023',
    fechaCalibracion: '2023-10-26',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: '',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-04',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-05',
      estadoRevision: 'Aceptado'
    }
  },
  {
    id: 'CR-2023-009',
    equipmentId: 'EQ-EM-011',
    internalId: 'LSMCH-EM-011',
    equipmentName: 'Balanza 20 kg',
    noActivoUtp: '93093',
    fechaRecepcion: '2023-11-03',
    certificateNo: '03-SI-283-2023',
    fechaCalibracion: '2023-10-26',
    recibidoPor: 'Amir Atencio',
    calibradoPor: 'CEI-LABM',
    revisionRt056: {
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
      observaciones: '',
      seAceptaCertificado: 'SÍ',
      accionATomar: 'Aceptado.',
      revisadoPor: 'Amir Atencio',
      fechaRevision: '2023-11-04',
      aprobadoPor: 'Licdo. Juan Quiel (Responsable Técnico)',
      fechaAprobacion: '2023-11-05',
      estadoRevision: 'Aceptado'
    }
  }
];

export const SGC_DOCUMENT_TYPES = {
  DG: { code: 'DG', label: 'Documentos de Gestión', prefix: 'DG-LSMCH', color: '#0284c7' },
  DT: { code: 'DT', label: 'Documentos Técnicos', prefix: 'DT-LSMCH', color: '#0ea5e9' },
  MI: { code: 'MI', label: 'Manuales Instructivos', prefix: 'MI-LSMCH', color: '#8b5cf6' },
  RT: { code: 'RT', label: 'Registros Técnicos', prefix: 'RT-LSMCH', color: '#f59e0b' },
  RA: { code: 'RA', label: 'Registros Administrativos', prefix: 'RA-LSMCH', color: '#ec4899' },
  FT: { code: 'FT', label: 'Formatos de Trabajo', prefix: 'FT-LSMCH', color: '#10b981' },
  HC: { code: 'HC', label: 'Hojas de Cálculo', prefix: 'HC-LSMCH', color: '#14b8a6' },
  MSG: { code: 'MSG', label: 'Manual del Sistema de Gestión', prefix: 'MSG-LSMCH', color: '#6366f1' },
};

export const INITIAL_SGC_DOCUMENTS = [
  // --- DOCUMENTOS DE GESTIÓN (DG-LSMCH) ---
  {
    id: 'DOC-DG-001',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-001',
    title: 'Programa Anual de Auditoría Interna de LSMCH Periodo XXXX',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-05-22',
    fechaAprobacion: '2022-05-22',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DG-LSMCH-001_Programa_Auditoria_Interna.docx',
    fileSize: '340 KB',
    fileData: '',
    description: 'Programa anual y cronograma para la planificación y ejecución de auditorías internas del SGC conforme a la norma ISO/IEC 17025:2017.',
    revisionsHistory: [
      { revision: '01', date: '2022-05-22', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-002',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-002',
    title: 'Organización Estructural del LSMCH',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2023-01-10',
    fechaAprobacion: '2023-01-10',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'DG-LSMCH-002_Organizacion_Estructural.pdf',
    fileSize: '512 KB',
    fileData: '',
    description: 'Organigrama institucional, líneas de autoridad, responsabilidad e independencia técnica del laboratorio dentro de la Universidad Tecnológica de Panamá.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-10', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-003',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-003',
    title: 'Confección y revisión de cotizaciones, solicitudes de trabajo, solicitudes internas y proyectos especiales',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2014-04-30',
    fechaAprobacion: '2026-04-30',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DG-LSMCH-003_Confeccion_Cotizaciones.docx',
    fileSize: '410 KB',
    fileData: '',
    description: 'Procedimiento de gestión para la elaboración, revisión técnica y emisión de cotizaciones y solicitudes de trabajo en el laboratorio.',
    revisionsHistory: [
      { revision: '01', date: '2014-04-30', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2026-04-30', reason: 'Actualización de tarifas y formatos.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-004',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-004',
    title: 'Estructura de Personal Clave del Laboratorio',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-01-28',
    fechaAprobacion: '2024-09-19',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'DG-LSMCH-004_Personal_Clave.pdf',
    fileSize: '620 KB',
    fileData: '',
    description: 'Definición de puestos clave, perfiles de competencia y personal responsable de la gestión y operación técnica.',
    revisionsHistory: [
      { revision: '01', date: '2022-01-28', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2024-09-19', reason: 'Actualización de cargos y suplentes.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-005',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-005',
    title: 'Procedimiento para El Registro de los Clientes',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-05-25',
    fechaAprobacion: '2022-05-25',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DG-LSMCH-005_Registro_Clientes.docx',
    fileSize: '290 KB',
    fileData: '',
    description: 'Directrices para dar de alta a nuevos clientes, recopilar datos fiscales y registrar solicitudes en el sistema.',
    revisionsHistory: [
      { revision: '01', date: '2022-05-25', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-008',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-008',
    title: 'Política de Calidad',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-01-24',
    fechaAprobacion: '2022-01-24',
    revision: '03',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'DG-LSMCH-008_Politica_Calidad.pdf',
    fileSize: '450 KB',
    fileData: '',
    description: 'Declaración formal del compromiso de la alta dirección y el personal con las buenas prácticas profesionales y la calidad de los ensayos.',
    revisionsHistory: [
      { revision: '01', date: '2018-03-10', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2020-02-15', reason: 'Alineación ISO 17025:2017.', approvedBy: 'LSMCH' },
      { revision: '03', date: '2022-01-24', reason: 'Ratificación oficial.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-011',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-011',
    title: 'Compromiso de Confidencialidad e Imparcialidad',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-01-24',
    fechaAprobacion: '2022-01-24',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DG-LSMCH-011_Confidencialidad_Imparcialidad.docx',
    fileSize: '310 KB',
    fileData: '',
    description: 'Acuerdo firmado por todo el personal para garantizar la confidencialidad, imparcialidad e integridad en los ensayos.',
    revisionsHistory: [
      { revision: '01', date: '2022-01-24', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-014',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-014',
    title: 'Matriz de Riesgos de LSMCH',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-01-22',
    fechaAprobacion: '2022-06-10',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'DG-LSMCH-014_Matriz_Riesgos.xlsx',
    fileSize: '680 KB',
    fileData: '',
    description: 'Identificación, análisis, valoración y planes de acción para mitigar riesgos e identificar oportunidades en el LSMCH.',
    revisionsHistory: [
      { revision: '01', date: '2022-01-22', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2022-06-10', reason: 'Revisión y actualización semestral.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-019',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-019',
    title: 'Lista Maestra de documentos y Registros internos del LSMCH',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-01-22',
    fechaAprobacion: '2022-01-22',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'DG-LSMCH-019_Lista_Maestra_Documentos_Rev02.pdf',
    fileSize: '1.2 MB',
    fileData: '',
    description: 'Catálogo oficial y controlado de todos los documentos y registros vigentes del Sistema de Gestión del LSMCH conforme a la Cláusula 8.3.',
    revisionsHistory: [
      { revision: '01', date: '2022-01-22', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2026-02-09', reason: 'Actualización general e incorporación de nuevos formatos y registros.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-027',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-027',
    title: 'Control de los documentos del sistema de gestión',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-01-22',
    fechaAprobacion: '2026-02-09',
    revision: '03',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DG-LSMCH-027_Control_Documentos.docx',
    fileSize: '480 KB',
    fileData: '',
    description: 'Procedimiento general para la elaboración, codificación, revisión, aprobación, distribución y retiro de documentos obsoletos.',
    revisionsHistory: [
      { revision: '01', date: '2022-01-22', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2024-01-15', reason: 'Revisión periódica.', approvedBy: 'LSMCH' },
      { revision: '03', date: '2026-02-09', reason: 'Transición digital de archivo.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DG-034',
    tipoDocReg: 'FA',
    code: 'DG-LSMCH-034',
    title: 'Procedimiento para Auditorías Internas',
    type: 'DG',
    typeName: 'Documentos de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-07-25',
    fechaAprobacion: '2022-07-25',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DG-LSMCH-034_Procedimiento_Auditorias_Internas.docx',
    fileSize: '420 KB',
    fileData: '',
    description: 'Metodología para planificar y conducir auditorías internas anuales al SGC del LSMCH.',
    revisionsHistory: [
      { revision: '01', date: '2022-07-25', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },

  // --- DOCUMENTOS TÉCNICOS (DT-LSMCH) ---
  {
    id: 'DOC-DT-001',
    tipoDocReg: 'FA',
    code: 'DT-LSMCH-001',
    title: 'Hoja de vida del personal',
    type: 'DT',
    typeName: 'Documentos Técnicos',
    status: 'V',
    fechaEmisionInicial: '2022-10-03',
    fechaAprobacion: '2022-10-03',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DT-LSMCH-001_Hoja_Vida_Personal.docx',
    fileSize: '310 KB',
    fileData: '',
    description: 'Expediente técnico con formación académica, experiencia, capacitaciones y autorizaciones del analista.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-03', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DT-008',
    tipoDocReg: 'FA',
    code: 'DT-LSMCH-008',
    title: 'Programa de Verificación y/o Calibración de Equipos e Instrumentos de Ensayo',
    type: 'DT',
    typeName: 'Documentos Técnicos',
    status: 'V',
    fechaEmisionInicial: '2022-10-03',
    fechaAprobacion: '2022-10-03',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DT-LSMCH-008_Programa_Calibracion_Equipos.docx',
    fileSize: '580 KB',
    fileData: '',
    description: 'Planificación anual y frecuencias de calibración externa y comprobaciones intermedias de los equipos del laboratorio.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-03', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DT-009',
    tipoDocReg: 'FA',
    code: 'DT-LSMCH-009',
    title: 'Inventario de Equipos de Medición',
    type: 'DT',
    typeName: 'Documentos Técnicos',
    status: 'V',
    fechaEmisionInicial: '2022-10-03',
    fechaAprobacion: '2022-10-03',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'DT-LSMCH-009_Inventario_Equipos.xlsx',
    fileSize: '740 KB',
    fileData: '',
    description: 'Inventario detallado de máquinas de ensayo, balanzas, termohigrómetros y sensores de medición.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-03', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DT-014',
    tipoDocReg: 'FA',
    code: 'DT-LSMCH-014',
    title: 'Procedimiento para la calibración de los equipos e instrumentos del LSMCH',
    type: 'DT',
    typeName: 'Documentos Técnicos',
    status: 'V',
    fechaEmisionInicial: '2022-10-05',
    fechaAprobacion: '2022-10-05',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DT-LSMCH-014_Calibracion_Equipos.docx',
    fileSize: '490 KB',
    fileData: '',
    description: 'Requisitos técnicos para la selección de laboratorios de calibración acreditados bajo ISO/IEC 17025 y criterios de aceptación metrológica.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-05', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DT-023',
    tipoDocReg: 'FA',
    code: 'DT-LSMCH-023',
    title: 'Procedimiento para el Muestreo de Concreto Recién Mezclado',
    type: 'DT',
    typeName: 'Documentos Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-08-23',
    fechaAprobacion: '2023-08-23',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DT-LSMCH-023_Muestreo_Concreto_Fresco.docx',
    fileSize: '530 KB',
    fileData: '',
    description: 'Metodología de toma de muestras representativas de concreto fresco en obra conforme a la norma ASTM C172.',
    revisionsHistory: [
      { revision: '01', date: '2023-08-23', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-DT-024',
    tipoDocReg: 'FA',
    code: 'DT-LSMCH-024',
    title: 'Procedimiento para el muestreo de suelos',
    type: 'DT',
    typeName: 'Documentos Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-09-04',
    fechaAprobacion: '2025-03-26',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'DT-LSMCH-024_Muestreo_Suelos.docx',
    fileSize: '460 KB',
    fileData: '',
    description: 'Procedimiento técnico para la obtención de muestras alteradas e inalteradas de suelos en campo y proyectos geotécnicos.',
    revisionsHistory: [
      { revision: '01', date: '2023-09-04', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2025-03-26', reason: 'Revisión y mejoras en cadena de custodia.', approvedBy: 'LSMCH' },
    ],
  },

  // --- MANUALES INSTRUCTIVOS (MI-LSMCH) ---
  {
    id: 'DOC-MI-001',
    tipoDocReg: 'FA',
    code: 'MI-LSMCH-001',
    title: 'Manual para la determinación del asentamiento del concreto de cemento hidráulico',
    type: 'MI',
    typeName: 'Manuales Instructivos',
    status: 'V',
    fechaEmisionInicial: '2024-01-11',
    fechaAprobacion: '2024-01-11',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'MI-LSMCH-001_Asentamiento_Concreto.pdf',
    fileSize: '820 KB',
    fileData: '',
    description: 'Instructivo paso a paso para la prueba de revenimiento (cono de Abrams) según norma ASTM C143.',
    revisionsHistory: [
      { revision: '01', date: '2024-01-11', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-MI-004',
    tipoDocReg: 'FA',
    code: 'MI-LSMCH-004',
    title: 'Manual para la determinación de la resistencia a la compresión de cilindros de concreto',
    type: 'MI',
    typeName: 'Manuales Instructivos',
    status: 'V',
    fechaEmisionInicial: '2024-01-11',
    fechaAprobacion: '2024-01-11',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'MI-LSMCH-004_Compresion_Cilindros.pdf',
    fileSize: '1.1 MB',
    fileData: '',
    description: 'Instructivo para la ejecución del ensayo de compresión axial en máquina universal según ASTM C39.',
    revisionsHistory: [
      { revision: '01', date: '2024-01-11', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-MI-008',
    tipoDocReg: 'FA',
    code: 'MI-LSMCH-008',
    title: 'Instructivo para la granulometría de suelos mediante tamizado',
    type: 'MI',
    typeName: 'Manuales Instructivos',
    status: 'V',
    fechaEmisionInicial: '2023-05-15',
    fechaAprobacion: '2023-05-15',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'MI-LSMCH-008_Granulometria_Suelos_Tamizado.docx',
    fileSize: '650 KB',
    fileData: '',
    description: 'Instrucción técnica para la determinación de la distribución de tamaños de partículas en suelos según ASTM D6913.',
    revisionsHistory: [
      { revision: '01', date: '2023-05-15', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-MI-011',
    tipoDocReg: 'FA',
    code: 'MI-LSMCH-011',
    title: 'Instrucción para determinar Limites de Atterberg',
    type: 'MI',
    typeName: 'Manuales Instructivos',
    status: 'V',
    fechaEmisionInicial: '2023-09-04',
    fechaAprobacion: '2023-09-04',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'MI-LSMCH-011_Limites_Atterberg.pdf',
    fileSize: '890 KB',
    fileData: '',
    description: 'Guía de laboratorio para límite líquido (cazuela de Casagrande), límite plástico e índice de plasticidad según ASTM D4318.',
    revisionsHistory: [
      { revision: '01', date: '2023-09-04', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-MI-013',
    tipoDocReg: 'FA',
    code: 'MI-LSMCH-013',
    title: 'Instrucción para realizar el ensayo Proctor estándar',
    type: 'MI',
    typeName: 'Manuales Instructivos',
    status: 'V',
    fechaEmisionInicial: '2023-09-04',
    fechaAprobacion: '2023-09-04',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'MI-LSMCH-013_Proctor_Estandar.docx',
    fileSize: '540 KB',
    fileData: '',
    description: 'Metodología para la curva de compactación y determinación de humedad óptima y peso unitario seco máximo según ASTM D698.',
    revisionsHistory: [
      { revision: '01', date: '2023-09-04', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-MI-015',
    tipoDocReg: 'FA',
    code: 'MI-LSMCH-015',
    title: 'Instructivo para el ensayo de CBR en laboratorio',
    type: 'MI',
    typeName: 'Manuales Instructivos',
    status: 'V',
    fechaEmisionInicial: '2024-09-16',
    fechaAprobacion: '2024-09-16',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'MI-LSMCH-015_CBR_Laboratorio.pdf',
    fileSize: '950 KB',
    fileData: '',
    description: 'Instructivo técnico para ensayo de relación de soporte de California (CBR) en especímenes compactados según ASTM D1883.',
    revisionsHistory: [
      { revision: '01', date: '2024-09-16', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },

  // --- REGISTROS TÉCNICOS (RT-LSMCH) ---
  {
    id: 'DOC-RT-001',
    tipoDocReg: 'FA',
    code: 'RT-LSMCH-001',
    title: 'Hoja de vida de los Equipos',
    type: 'RT',
    typeName: 'Registros Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-01-05',
    fechaAprobacion: '2023-01-05',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'RT-LSMCH-001_Hoja_Vida_Equipos.pdf',
    fileSize: '480 KB',
    fileData: '',
    description: 'Ficha técnica individual por equipo con datos de placa, historial de calibraciones, mantenimientos preventivos y correctivos.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-05', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RT-006',
    tipoDocReg: 'FA',
    code: 'RT-LSMCH-006',
    title: 'Registro de Adquisición, Inspección, Evaluación y almacenaje de Equipos de Medición, auxiliares y de campo',
    type: 'RT',
    typeName: 'Registros Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-01-05',
    fechaAprobacion: '2023-01-05',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'RT-LSMCH-006_Adquisicion_Equipos.docx',
    fileSize: '360 KB',
    fileData: '',
    description: 'Control documentado de ingreso, desembalaje e inspección inicial de equipos nuevos recibidos en el laboratorio.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-05', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RT-010',
    tipoDocReg: 'FA',
    code: 'RT-LSMCH-010',
    title: 'Registro de Recepción y Revisión de Certificados de Calibración',
    type: 'RT',
    typeName: 'Registros Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-01-05',
    fechaAprobacion: '2024-10-08',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'RT-LSMCH-010_Recepcion_Certificados_Calibracion.docx',
    fileSize: '410 KB',
    fileData: '',
    description: 'Evaluación técnica de certificados emitidos por proveedores externos de calibración y verificación de cumplimiento de tolerancias.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-05', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2024-10-08', reason: 'Inclusión de criterio de incertidumbre expandida.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RT-014',
    tipoDocReg: 'FA',
    code: 'RT-LSMCH-014',
    title: 'Verificación de cilindros de concreto para ensayo',
    type: 'RT',
    typeName: 'Registros Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-01-05',
    fechaAprobacion: '2023-01-05',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'RT-LSMCH-014_Verificacion_Cilindros_Concreto.docx',
    fileSize: '320 KB',
    fileData: '',
    description: 'Planilla de control dimensional, perpendicularidad y planicidad en los extremos de probetas de concreto antes del ensayo.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-05', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RT-021',
    tipoDocReg: 'FA',
    code: 'RT-LSMCH-021',
    title: 'Informe de Ensayos de Compresión de Cilindros de Concreto',
    type: 'RT',
    typeName: 'Registros Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-03-24',
    fechaAprobacion: '2024-07-18',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'RT-LSMCH-021_Informe_Compresion_Cilindros.pdf',
    fileSize: '650 KB',
    fileData: '',
    description: 'Formato de entrega oficial del informe técnico de ensayo de compresión con firmas autorizadas y cálculo de resistencia.',
    revisionsHistory: [
      { revision: '01', date: '2023-03-24', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2024-07-18', reason: 'Actualización de encabezado institucional y código QR.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RT-056',
    tipoDocReg: 'FA',
    code: 'RT-LSMCH-056',
    title: 'Revisión de certificación de calibración',
    type: 'RT',
    typeName: 'Registros Técnicos',
    status: 'V',
    fechaEmisionInicial: '2023-11-23',
    fechaAprobacion: '2023-11-23',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'RT-LSMCH-056_Revision_Certificacion_Calibracion.docx',
    fileSize: '390 KB',
    fileData: '',
    description: 'Checklist oficial para aprobar certificados de calibración emitidos por laboratorios metrológicos acreditados.',
    revisionsHistory: [
      { revision: '01', date: '2023-11-23', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },

  // --- REGISTROS ADMINISTRATIVOS (RA-LSMCH) ---
  {
    id: 'DOC-RA-001',
    tipoDocReg: 'FA',
    code: 'RA-LSMCH-001',
    title: 'Control de Cotizaciones',
    type: 'RA',
    typeName: 'Registros Administrativos',
    status: 'V',
    fechaEmisionInicial: '2022-10-16',
    fechaAprobacion: '2022-10-16',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'RA-LSMCH-001_Control_Cotizaciones.xlsx',
    fileSize: '512 KB',
    fileData: '',
    description: 'Libro de registro correlativo de cotizaciones emitidas a clientes con estado de aprobación.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-16', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RA-002',
    tipoDocReg: 'FA',
    code: 'RA-LSMCH-002',
    title: 'Cotización',
    type: 'RA',
    typeName: 'Registros Administrativos',
    status: 'V',
    fechaEmisionInicial: '2022-10-16',
    fechaAprobacion: '2023-01-03',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'RA-LSMCH-002_Formato_Cotizacion.docx',
    fileSize: '380 KB',
    fileData: '',
    description: 'Formato estándar UTP para envío de cotizaciones a clientes con tarifas oficiales y términos de servicio.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-16', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2023-01-03', reason: 'Actualización de datos bancarios.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RA-010',
    tipoDocReg: 'FA',
    code: 'RA-LSMCH-010',
    title: 'Control de Número de Muestreo de Concreto',
    type: 'RA',
    typeName: 'Registros Administrativos',
    status: 'V',
    fechaEmisionInicial: '2022-10-16',
    fechaAprobacion: '2022-10-16',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'RA-LSMCH-010_Control_Muestreo_Concreto.xlsx',
    fileSize: '430 KB',
    fileData: '',
    description: 'Registro correlativo para la asignación de números de identificación a muestras de concreto tomadas en campo.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-16', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RA-011',
    tipoDocReg: 'FA',
    code: 'RA-LSMCH-011',
    title: 'Control de Número de muestreo de Suelos',
    type: 'RA',
    typeName: 'Registros Administrativos',
    status: 'V',
    fechaEmisionInicial: '2022-10-16',
    fechaAprobacion: '2022-10-16',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'RA-LSMCH-011_Control_Muestreo_Suelos.xlsx',
    fileSize: '410 KB',
    fileData: '',
    description: 'Registro correlativo para asignación de códigos de muestras de suelos y proyectos geotécnicos.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-16', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RA-012',
    tipoDocReg: 'FA',
    code: 'RA-LSMCH-012',
    title: 'Control de Número de Informe',
    type: 'RA',
    typeName: 'Registros Administrativos',
    status: 'V',
    fechaEmisionInicial: '2022-10-16',
    fechaAprobacion: '2022-10-16',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'RA-LSMCH-012_Control_Numero_Informe.xlsx',
    fileSize: '460 KB',
    fileData: '',
    description: 'Bitácora centralizada de números únicos de informe técnico emitidos por el laboratorio a clientes.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-16', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-RA-037',
    tipoDocReg: 'FA',
    code: 'RA-LSMCH-037',
    title: 'Pedidos de los Clientes',
    type: 'RA',
    typeName: 'Registros Administrativos',
    status: 'V',
    fechaEmisionInicial: '2022-10-16',
    fechaAprobacion: '2023-09-19',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'RA-LSMCH-037_Pedidos_Clientes.docx',
    fileSize: '370 KB',
    fileData: '',
    description: 'Formulario de registro formal de requerimientos de clientes, ensayos solicitados y condiciones pactadas.',
    revisionsHistory: [
      { revision: '01', date: '2022-10-16', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2023-09-19', reason: 'Integración con módulos del SGC.', approvedBy: 'LSMCH' },
    ],
  },

  // --- FORMATOS DE TRABAJO (FT-LSMCH) ---
  {
    id: 'DOC-FT-001',
    tipoDocReg: 'FA',
    code: 'FT-LSMCH-001',
    title: 'Formato de trabajo para el dimensionamiento, masa y compresión de bloques de concreto.',
    type: 'FT',
    typeName: 'Formatos de Trabajo',
    status: 'V',
    fechaEmisionInicial: '2023-01-04',
    fechaAprobacion: '2025-04-03',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'FT-LSMCH-001_Bloques_Concreto.docx',
    fileSize: '320 KB',
    fileData: '',
    description: 'Planilla de toma de datos brutos en mesa de ensayo para dimensiones, peso y carga de rotura de bloques.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-04', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2025-04-03', reason: 'Actualización de celdas de cálculo.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-FT-002',
    tipoDocReg: 'FA',
    code: 'FT-LSMCH-002',
    title: 'Formato de trabajo para Densidad de Campo',
    type: 'FT',
    typeName: 'Formatos de Trabajo',
    status: 'V',
    fechaEmisionInicial: '2023-03-10',
    fechaAprobacion: '2023-03-10',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'FT-LSMCH-002_Densidad_Campo.docx',
    fileSize: '340 KB',
    fileData: '',
    description: 'Hoja de registro de campo para ensayo de densidad in situ mediante método del cono de arena según ASTM D1556.',
    revisionsHistory: [
      { revision: '01', date: '2023-03-10', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-FT-006',
    tipoDocReg: 'FA',
    code: 'FT-LSMCH-006',
    title: 'Formato de trabajo para el ensayo de Limites de Atterberg',
    type: 'FT',
    typeName: 'Formatos de Trabajo',
    status: 'V',
    fechaEmisionInicial: '2023-01-10',
    fechaAprobacion: '2023-01-10',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'FT-LSMCH-006_Limites_Atterberg.docx',
    fileSize: '310 KB',
    fileData: '',
    description: 'Hoja de trabajo de laboratorio para número de golpes, pesadas en húmedo y seco para límites de consistencia.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-10', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-FT-007',
    tipoDocReg: 'FA',
    code: 'FT-LSMCH-007',
    title: 'Formato de trabajo para el ensayo de compactación estándar y modificado',
    type: 'FT',
    typeName: 'Formatos de Trabajo',
    status: 'V',
    fechaEmisionInicial: '2023-01-10',
    fechaAprobacion: '2023-01-10',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'FT-LSMCH-007_Compactacion_Proctor.docx',
    fileSize: '330 KB',
    fileData: '',
    description: 'Planilla de toma de datos brutos para puntos de la curva de compactación Proctor según ASTM D698 / D1557.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-10', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-FT-008',
    tipoDocReg: 'FA',
    code: 'FT-LSMCH-008',
    title: 'Formato de trabajo para la prueba de CBR (California Bearing Ratio)',
    type: 'FT',
    typeName: 'Formatos de Trabajo',
    status: 'V',
    fechaEmisionInicial: '2023-01-10',
    fechaAprobacion: '2023-01-10',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'DOCX',
    fileName: 'FT-LSMCH-008_CBR_Planilla.docx',
    fileSize: '350 KB',
    fileData: '',
    description: 'Hoja de lecturas de penetración con dial micrométrico y expansión durante inmersión para ensayo CBR.',
    revisionsHistory: [
      { revision: '01', date: '2023-01-10', reason: 'Emisión original aprobada.', approvedBy: 'LSMCH' },
    ],
  },

  // --- HOJAS DE CÁLCULO (HC-LSMCH) ---
  {
    id: 'DOC-HC-001',
    tipoDocReg: 'FA',
    code: 'HC-LSMCH-001',
    title: 'Datos de medición y ensayo de compresión de cilindros de concreto – ASTM C39',
    type: 'HC',
    typeName: 'Hojas de Cálculo',
    status: 'V',
    fechaEmisionInicial: '2024-06-12',
    fechaAprobacion: '2024-06-12',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'HC-LSMCH-001_Compresion_Cilindros_ASTM_C39.xlsx',
    fileSize: '620 KB',
    fileData: '',
    description: 'Planilla de cálculo validada para áreas de sección transversal, esfuerzo de rotura a compresión (MPa y psi) y corrección por relación L/D.',
    revisionsHistory: [
      { revision: '01', date: '2024-06-12', reason: 'Validación y aprobación oficial de la hoja de cálculo.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-HC-004',
    tipoDocReg: 'FA',
    code: 'HC-LSMCH-004',
    title: 'Límites de Atterberg – ASTM D4318-17e1',
    type: 'HC',
    typeName: 'Hojas de Cálculo',
    status: 'V',
    fechaEmisionInicial: '2024-06-12',
    fechaAprobacion: '2024-06-12',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'HC-LSMCH-004_Limites_Atterberg.xlsx',
    fileSize: '580 KB',
    fileData: '',
    description: 'Hoja de cálculo automatizada con regresión semilogarítmica para trazar la curva de fluidez y calcular LL, LP e IP.',
    revisionsHistory: [
      { revision: '01', date: '2024-06-12', reason: 'Validación de fórmulas y aprobación.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-HC-006',
    tipoDocReg: 'FA',
    code: 'HC-LSMCH-006',
    title: 'Distribución del tamaño de partículas (gradación) de suelos usando análisis de tamiz – ASTM D6913',
    type: 'HC',
    typeName: 'Hojas de Cálculo',
    status: 'V',
    fechaEmisionInicial: '2024-06-12',
    fechaAprobacion: '2025-04-03',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'HC-LSMCH-006_Granulometria_ASTM_D6913.xlsx',
    fileSize: '790 KB',
    fileData: '',
    description: 'Hoja de cálculo validada con generación de curva granulométrica semilogarítmica, D10, D30, D60, Cu y Cc.',
    revisionsHistory: [
      { revision: '01', date: '2024-06-12', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2025-04-03', reason: 'Optimización de gráfico automático.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-HC-009',
    tipoDocReg: 'FA',
    code: 'HC-LSMCH-009',
    title: 'CBR de laboratorio AASHTO T180',
    type: 'HC',
    typeName: 'Hojas de Cálculo',
    status: 'V',
    fechaEmisionInicial: '2024-06-12',
    fechaAprobacion: '2024-06-12',
    revision: '01',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'HC-LSMCH-009_CBR_Laboratorio.xlsx',
    fileSize: '820 KB',
    fileData: '',
    description: 'Cálculo automatizado de curvas de penetración esfuerzo-deformación, corrección de concavidad y obtención de CBR al 0.1" y 0.2".',
    revisionsHistory: [
      { revision: '01', date: '2024-06-12', reason: 'Validación de fórmulas.', approvedBy: 'LSMCH' },
    ],
  },
  {
    id: 'DOC-HC-014',
    tipoDocReg: 'FA',
    code: 'HC-LSMCH-014',
    title: 'Peso unitario para agregados grueso y fino',
    type: 'HC',
    typeName: 'Hojas de Cálculo',
    status: 'PA',
    fechaEmisionInicial: '2025-08-11',
    fechaAprobacion: '---',
    revision: '01',
    version: '---',
    proximaRevision: 'Pendiente de aprobación',
    responsable: 'LSMCH',
    format: 'XLSX',
    fileName: 'HC-LSMCH-014_Peso_Unitario_Agregados.xlsx',
    fileSize: '430 KB',
    fileData: '',
    description: 'Hoja de cálculo para peso unitario suelto y compactado de agregados según ASTM C29. En proceso de validación metrológica.',
    revisionsHistory: [
      { revision: '01', date: '2025-08-11', reason: 'Versión enviada a validación metrológica.', approvedBy: 'En Revisión' },
    ],
  },

  // --- MANUAL DEL SISTEMA DE GESTIÓN (MSG-LSMCH) ---
  {
    id: 'DOC-MSG-001',
    tipoDocReg: 'FA',
    code: 'MSG-LSMCH-001',
    title: 'Manual del Sistema de Gestión de la Calidad del LSMCH (ISO/IEC 17025:2017)',
    type: 'MSG',
    typeName: 'Manual del Sistema de Gestión',
    status: 'V',
    fechaEmisionInicial: '2022-01-15',
    fechaAprobacion: '2024-01-15',
    revision: '02',
    version: '---',
    proximaRevision: '5 años o hasta su nueva actualización',
    responsable: 'LSMCH',
    format: 'PDF',
    fileName: 'MSG-LSMCH-001_Manual_Sistema_Gestion_Rev02.pdf',
    fileSize: '1.9 MB',
    fileData: '',
    description: 'Documento cúspide del SGC que describe la política, estructura, procesos operativos y cumplimiento de los requisitos de la norma ISO/IEC 17025:2017.',
    revisionsHistory: [
      { revision: '01', date: '2022-01-15', reason: 'Emisión original.', approvedBy: 'LSMCH' },
      { revision: '02', date: '2024-01-15', reason: 'Revisión periódica de la alta dirección.', approvedBy: 'LSMCH' },
    ],
  },
];
