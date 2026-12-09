import { blockCriteria, blockDimensions, dimensionTolerance, evaluateBlocks } from '../data/concreteBlockAssay';
import { formatLabNumber } from '../data/labNumbers';
import { LabNumberInput } from './LabNumberInput';

const fieldGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
  gap: '0.75rem',
};

const unitFields = [
  ['carga', 'Carga máxima (lbf)'],
  ['areaTotal', 'Área total (pulg²)'],
  ['areaHueca', 'Área hueca (pulg²)'],
  ...blockDimensions.map((name) => [name, `${name[0].toUpperCase()}${name.slice(1)} (mm)`]),
  ['paredInterna', 'Espesor mínimo medido de pared interna (mm)'],
  ['paredExterna', 'Espesor mínimo medido de pared externa (mm)'],
];

const number = formatLabNumber;
const check = (value) => value === null ? 'Pendiente' : value ? 'Cumple' : 'No cumple';

function Measurement({ label, value, onChange, min = '0', required = false }) {
  return (
    <label className="form-group">
      {label}
      <LabNumberInput min={Number(min)} required={required} value={value} onChange={onChange} />
    </label>
  );
}

export function ConcreteBlockAssayFields({ data, onChange, saving }) {
  const criteria = blockCriteria[data.uso];
  const nominal = criteria.sizes[data.medida];
  const structural = data.uso === 'Estructural';
  const results = evaluateBlocks(data);

  return (
    <fieldset disabled={saving} style={{ minWidth: 0, display: 'grid', gap: '1rem', padding: '1rem' }}>
      <legend>Bloques huecos de concreto</legend>
      <div style={fieldGrid}>
        <label className="form-group">
          Uso
          <select className="form-select" value={data.uso} onChange={(event) => onChange({ ...data, uso: event.target.value, medida: '' })}>
            {Object.keys(blockCriteria).map((use) => <option key={use}>{use}</option>)}
          </select>
        </label>
        <label className="form-group">
          Medida comercial (pulgadas)
          <select className="form-select" required value={data.medida} onChange={(event) => onChange({ ...data, medida: event.target.value })}>
            <option value="">Seleccionar medida</option>
            {Object.keys(criteria.sizes).map((size) => <option key={size}>{size}</option>)}
          </select>
        </label>
      </div>
      <p>Mínimo de compresión de {criteria.individual} psi por unidad y {criteria.average} psi para el promedio de tres unidades.</p>
      {nominal && <p>Dimensiones de referencia (ancho × alto × largo) de {nominal.join(' × ')} mm, con tolerancia de ±{dimensionTolerance} mm.</p>}
      {!structural && <p>Espesor mínimo de paredes de 16 mm.</p>}
      {structural && nominal?.[0] === 295 && <p>Revisión manual del espesor exterior para 12 pulgadas. La tabla 7 presenta dos mínimos exteriores para ese ancho.</p>}

      {data.unidades.map((unit, index) => {
        const result = results.unidades[index];
        return (
          <fieldset key={index} style={{ minWidth: 0, padding: '0.75rem' }}>
            <legend>Unidad {index + 1}</legend>
            <div style={fieldGrid}>
              {unitFields.map(([name, label]) => (
                <Measurement
                  key={name}
                  label={label}
                  value={unit[name]}
                  required
                  onChange={(value) => onChange({
                    ...data,
                    unidades: data.unidades.map((item, i) => i === index ? { ...item, [name]: value } : item),
                  })}
                />
              ))}
            </div>
            <p>Área neta {number(result.areaNeta)} pulg² · Compresión {number(result.psi)} psi ({check(result.compresion)})</p>
            <p>Dimensiones {check(result.dimensiones)} · Pared interna {check(result.paredInterna)} · Pared externa {check(result.paredExterna)}</p>
          </fieldset>
        );
      })}
      <p><strong>Compresión del grupo</strong> {number(results.promedioPsi)} psi · {check(results.compresion)}</p>
      <div style={fieldGrid}>
        <Measurement label="Densidad seca (lb/pie³)" value={data.densidad} onChange={(densidad) => onChange({ ...data, densidad })} />
        {structural && (
          <label className="form-group">
            Grado para absorción
            <select className="form-select" value={data.grado ?? ''} onChange={(event) => onChange({ ...data, grado: event.target.value })}>
              <option value="">Seleccionar grado</option>
              <option>N.1</option>
              <option>S.1</option>
            </select>
          </label>
        )}
      </div>
      <p>Densidad según el valor registrado · {results.densidad ?? 'Pendiente'}</p>
      {structural && (
        <fieldset style={{ minWidth: 0, padding: '0.75rem' }}>
          <legend>Absorción de agua</legend>
          <div style={fieldGrid}>
            {data.absorciones.map((value, index) => (
              <Measurement
                key={index}
                label={`Absorción unidad ${index + 1} (lb/pie³)`}
                value={value}
                onChange={(reading) => onChange({
                  ...data,
                  absorciones: data.absorciones.map((item, i) => i === index ? reading : item),
                })}
              />
            ))}
          </div>
          <p>Promedio {number(results.promedioAbsorcion)} lb/pie³ · Límite {number(results.limiteAbsorcion)} lb/pie³ · {check(results.absorcion)}</p>
          {data.grado && results.densidad && results.limiteAbsorcion === null && <p>Revisión manual. La tabla 8 no indica un límite para esta combinación de grado y densidad.</p>}
        </fieldset>
      )}
    </fieldset>
  );
}
