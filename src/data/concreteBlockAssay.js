import { parseLabNumber } from './labNumbers.js';

export const blockAssayType = 'Ensayo de bloques';

export const blockCriteria = {
  'No estructural': {
    individual: 500,
    average: 600,
    sizes: {
      '3 × 18': [67, 194, 448],
      '4 × 18': [92, 194, 448],
      '4 × 16': [92, 194, 397],
      '6 × 18': [143, 194, 448],
      '6 × 16': [143, 194, 397],
    },
  },
  Estructural: {
    individual: 1600,
    average: 1900,
    sizes: {
      '4 × 16': [92, 194, 397],
      '6 × 16': [143, 194, 397],
      '6 × 8': [143, 194, 194],
      '8 × 16': [194, 194, 397],
      '12 × 16': [295, 194, 397],
      '12 × 8': [295, 194, 194],
      '8 × 8': [194, 194, 194],
    },
  },
};

export const blockDimensions = ['ancho', 'alto', 'largo'];
export const dimensionTolerance = 3;

export function newBlockAssay() {
  return { uso: 'No estructural', medida: '', unidades: [{}, {}, {}], absorciones: ['', '', ''] };
}

const positive = (value) => Number.isFinite(value) && value > 0;
const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

export function evaluateBlocks(data) {
  const criteria = blockCriteria[data.uso];
  const nominal = criteria.sizes[data.medida];
  const structural = data.uso === 'Estructural';
  const width = nominal?.[0];
  const internalMin = structural ? { 92: 22.2, 143: 25.4, 194: 32, 295: 29 }[width] : 16;
  const externalMin = structural && width === 295 ? null : internalMin;
  const unidades = data.unidades.map((unit) => {
    const areaTotal = parseLabNumber(unit.areaTotal);
    const areaHueca = parseLabNumber(unit.areaHueca);
    const carga = parseLabNumber(unit.carga);
    const areaNeta = positive(areaTotal) && positive(areaHueca) && areaHueca < areaTotal
      ? areaTotal - areaHueca
      : null;
    const psi = areaNeta !== null && positive(carga) ? carga / areaNeta : null;
    const dimensiones = nominal && blockDimensions.every((key) => positive(parseLabNumber(unit[key])))
      ? blockDimensions.every((key, i) => (
        parseLabNumber(unit[key]) >= nominal[i] - dimensionTolerance &&
        parseLabNumber(unit[key]) <= nominal[i] + dimensionTolerance
      ))
      : null;
    const checkWall = (value, minimum) => minimum != null && positive(parseLabNumber(value)) ? parseLabNumber(value) >= minimum : null;
    return {
      areaNeta,
      psi,
      compresion: psi === null ? null : psi >= criteria.individual,
      dimensiones,
      paredInterna: checkWall(unit.paredInterna, internalMin),
      paredExterna: checkWall(unit.paredExterna, externalMin),
    };
  });

  const promedioPsi = unidades.every((unit) => unit.psi !== null) ? average(unidades.map((unit) => unit.psi)) : null;
  const density = parseLabNumber(data.densidad);
  const densidad = positive(density)
    ? density >= 125 ? 'Normal' : density >= 105 ? 'Medio' : 'Liviano'
    : null;
  const readings = data.absorciones.map(parseLabNumber);
  const promedioAbsorcion = structural && data.absorciones.every((value, i) => (
    String(value ?? '').trim() !== '' && Number.isFinite(readings[i]) && readings[i] >= 0
  )) ? average(readings) : null;
  let limiteAbsorcion = null;
  if (structural && densidad && data.grado === 'N.1' && density >= 85) {
    limiteAbsorcion = { Liviano: 18, Medio: 15, Normal: 12 }[densidad];
  }
  if (structural && densidad && data.grado === 'S.1' && density < 85) {
    limiteAbsorcion = 20;
  }

  return {
    unidades,
    promedioPsi,
    compresion: promedioPsi === null ? null : promedioPsi >= criteria.average && unidades.every((unit) => unit.compresion),
    densidad,
    promedioAbsorcion,
    limiteAbsorcion,
    absorcion: promedioAbsorcion === null || limiteAbsorcion === null ? null : promedioAbsorcion <= limiteAbsorcion,
  };
}
