import { blockCriteria, evaluateBlocks, newBlockAssay } from './concreteBlockAssay.js';
import { CATEGORIES } from './initialData.js';
import { formatLabNumber, parseLabNumber } from './labNumbers.js';

export const blockWorksheetCode = 'HC-LSMCH-002';
export const blockWorksheetTitle = 'Dimensiones, propiedades físicas y resistencia a compresión de bloques de concreto';
export const blockReferences = 'ASTM C140-21 · COPANIT No. 163-2001 · COPANIT No. 48-2001 · ASTM C90-21 · ASTM C129-17';

export function isCompressionMachine(equipment) {
  const name = String(equipment.name ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  return (equipment.category === CATEGORIES.MEDICION || /^LSMCH-EM-/i.test(equipment.code ?? '')) &&
    /\b(?:maquina|prensa)\b/.test(name) && /\bcompresion\b/.test(name) &&
    !/\b(?:suelos?|uniaxial|cbr)\b/.test(name);
}

export function compressionMachineLabel(equipment) {
  return [equipment.code, equipment.name, equipment.fabricante || equipment.brand, equipment.model].filter(Boolean).join(' · ');
}

export function describeBlockSample(worksheet, dimensionUnit = 'cm') {
  const nominal = blockCriteria[worksheet.uso]?.sizes[worksheet.medida];
  const details = worksheet.descripcion?.trim();
  const dimensions = nominal?.map((millimeters) => (
    formatLabNumber(dimensionUnit === 'mm' ? millimeters : millimeters / 10)
  )).join(' × ');
  const description = nominal
    ? `Seis (6) bloques huecos de concreto de uso ${worksheet.uso.toLowerCase()}, medida comercial ${worksheet.medida} pulg, dimensiones de referencia ${dimensions} ${dimensionUnit} (ancho × alto × largo).`
    : '';
  const firstId = worksheet.fisicos?.[0]?.codigo;
  const lastId = worksheet.compresion?.[2]?.codigo;
  const specimenIds = worksheet.identificacionMadre?.trim() && firstId && lastId
    ? `Especímenes identificados del ${firstId} al ${lastId}.`
    : '';
  return [description, specimenIds, details].filter(Boolean).join(' ');
}

export function identifyBlockSpecimens(worksheet, parentCode) {
  const prefix = parentCode.trim();
  return {
    ...worksheet,
    identificacionMadre: parentCode,
    fisicos: worksheet.fisicos.map((row, index) => ({ ...row, codigo: prefix ? `${prefix}-${index + 1}` : '' })),
    compresion: worksheet.compresion.map((row, index) => ({ ...row, codigo: prefix ? `${prefix}-${index + 4}` : '' })),
  };
}

export function newBlockWorksheet() {
  return { unidadDimensiones: 'mm', unidadEspesores: 'mm', unidadCarga: 'kN', uso: '', medida: '', fisicos: [{}, {}, {}], compresion: [{}, {}, {}] };
}

const positive = (value) => parseLabNumber(value) > 0;
const dimensionReadings = ['anchoSuperior', 'anchoInferior', 'largoCara1', 'largoCara2', 'altoCara1', 'altoCara2'];
const thicknessReadings = ['pared1', 'pared2', 'tabique1', 'tabique2'];

export function normalizeBlockWorksheetUnits(worksheet) {
  const legacyReadings = [
    ...(worksheet.unidadDimensiones === 'mm' ? [] : dimensionReadings),
    ...(worksheet.unidadEspesores === 'mm' ? [] : thicknessReadings),
  ];
  const loadsInKgf = worksheet.unidadCarga === 'kgf';
  if (legacyReadings.length === 0 && worksheet.unidadCarga === 'kN') return worksheet;
  return {
    ...worksheet,
    unidadDimensiones: 'mm',
    unidadEspesores: 'mm',
    unidadCarga: 'kN',
    fisicos: worksheet.fisicos.map((specimen) => {
      const readings = { ...specimen };
      for (const dimension of legacyReadings) {
        if (positive(specimen[dimension])) {
          readings[dimension] = Number((parseLabNumber(specimen[dimension]) * 10).toPrecision(15));
        }
      }
      return readings;
    }),
    compresion: loadsInKgf ? worksheet.compresion.map((specimen) => ({
      ...specimen,
      carga: positive(specimen.carga) ? loadInKilonewtons(specimen.carga, worksheet.unidadCarga) : specimen.carga,
    })) : worksheet.compresion,
  };
}
const mean = (values) => values.every((value) => value !== null)
  ? values.reduce((sum, value) => sum + value, 0) / values.length
  : null;
const pair = (first, second) => first > 0 && second > 0 ? mean([first, second]) : null;
const kgfToNewton = 9.80665;
const mpaToPsi = 145.03773773;

function loadInKilonewtons(value, unit) {
  const load = parseLabNumber(value);
  if (load === null) return null;
  return unit === 'kgf' ? load * kgfToNewton / 1000 : load;
}

export function calculateBlockWorksheet(data) {
  // Retain calculated averages in cm for area conversions and saved results.
  const toCentimeters = (value, unit) => parseLabNumber(value) / (unit === 'mm' ? 10 : 1);
  const dimension = (value) => toCentimeters(value, data.unidadDimensiones);
  const thickness = (value) => toCentimeters(value, data.unidadEspesores);
  const fisicos = data.fisicos.map((specimen) => {
    const ancho = pair(dimension(specimen.anchoSuperior), dimension(specimen.anchoInferior));
    const largo = pair(dimension(specimen.largoCara1), dimension(specimen.largoCara2));
    const alto = pair(dimension(specimen.altoCara1), dimension(specimen.altoCara2));
    const pared = pair(thickness(specimen.pared1), thickness(specimen.pared2));
    const tabique = pair(thickness(specimen.tabique1), thickness(specimen.tabique2));
    const areaBruta = ancho !== null && largo !== null ? ancho * largo : null;
    const seca = parseLabNumber(specimen.seca);
    const sumergida = parseLabNumber(specimen.sumergida);
    const saturada = parseLabNumber(specimen.saturada);
    const validMasses = [seca, sumergida, saturada].every(positive) && saturada > sumergida && saturada >= seca;
    const volumen = validMasses ? (saturada - sumergida) / 1000 : null;
    const densidad = volumen === null ? null : seca / volumen;
    const netArea = volumen !== null && alto !== null ? volumen * 1e6 / alto : null;
    const areaNeta = netArea !== null && (areaBruta === null || netArea <= areaBruta) ? netArea : null;
    const absorcion = volumen === null ? null : (saturada - seca) / volumen;
    const absorcionPct = volumen === null ? null : (saturada - seca) / seca * 100;
    const recibida = positive(specimen.recibida) ? parseLabNumber(specimen.recibida) : null;
    return { ancho, largo, alto, pared, tabique, recibida, areaBruta, volumen, densidad, areaNeta, absorcion, absorcionPct };
  });
  const promedios = Object.fromEntries(Object.keys(fisicos[0]).map((key) => (
    [key, mean(fisicos.map((specimen) => specimen[key]))]
  )));
  const criteria = blockCriteria[data.uso];
  const compresion = data.compresion.map(({ carga, areaNeta }) => {
    let area = promedios.areaNeta;
    if (areaNeta != null && areaNeta !== '') {
      area = positive(areaNeta) ? parseLabNumber(areaNeta) : null;
    }
    const cargaKn = loadInKilonewtons(carga, data.unidadCarga);
    const mpa = area !== null && cargaKn > 0 ? cargaKn * 10 / area : null;
    const psi = mpa === null ? null : mpa * mpaToPsi;
    return { cargaKn, area, mpa, psi, cumple: psi !== null && criteria ? psi >= criteria.individual : null };
  });
  const promedioMpa = mean(compresion.map(({ mpa }) => mpa));
  const promedioPsi = mean(compresion.map(({ psi }) => psi));
  const cumpleCompresion = promedioPsi !== null && criteria
    ? promedioPsi >= criteria.average && compresion.every(({ cumple }) => cumple)
    : null;
  const physicalChecks = criteria ? evaluateBlocks({
    ...newBlockAssay(),
    uso: data.uso,
    medida: data.medida,
    grado: data.grado,
    densidad: promedios.densidad === null ? null : promedios.densidad * 0.0624,
    absorciones: fisicos.map(({ absorcion }) => absorcion === null ? '' : absorcion * 0.0624),
    unidades: fisicos.map(({ ancho, alto, largo, pared, tabique }, index) => ({
      ancho: ancho * 10,
      alto: alto * 10,
      largo: largo * 10,
      paredExterna: pared === null ? null : Math.min(thickness(data.fisicos[index].pared1), thickness(data.fisicos[index].pared2)) * 10,
      paredInterna: tabique === null ? null : Math.min(thickness(data.fisicos[index].tabique1), thickness(data.fisicos[index].tabique2)) * 10,
    })),
  }) : null;
  return { fisicos, promedios, compresion, promedioMpa, promedioPsi, cumpleCompresion, physicalChecks };
}
