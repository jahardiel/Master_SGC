import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { blockCriteria, dimensionTolerance } from '../data/concreteBlockAssay';
import { describeBlockSample } from '../data/concreteBlockWorksheet';
import { formatLabNumber } from '../data/labNumbers';
import './ConcreteBlockReport.css';

const service = 'Ensayo de dimensión, absorción y compresión a bloques de concreto.';
const reportStandards = 'DGNTI-COPANIT 48-2001 y 163-2001 · ASTM C140-23a / ASTM C90-23 / ASTM C129-23';
const metadata = [
  ['numero', 'Número de informe'],
  ['fecha', 'Fecha de informe', 'date'],
  ['servicio', 'Tipo de servicio', 'text', service],
  ['contacto', 'Responsable del cliente'],
  ['direccion', 'Dirección del cliente'],
  ['telefono', 'Teléfono del cliente'],
  ['proyecto', 'Proyecto'],
  ['ubicacion', 'Ubicación del proyecto'],
  ['muestreador', 'Muestreo efectuado por'],
  ['metodo', 'Método de muestreo'],
  ['normas', 'Normas utilizadas en el informe', 'text', reportStandards],
  ['responsable', 'Responsable técnico'],
  ['jefatura', 'Jefe de laboratorio'],
  ['direccionRegional', 'Dirección del Centro Regional'],
];
const format = (value, digits = 2) => formatLabNumber(value, digits, digits);
const present = (value) => value?.trim() || '—';
const check = (value) => value == null ? 'Pendiente' : value ? 'Cumple' : 'No cumple';

export function BlockReportFields({ info, onChange, saving }) {
  return (
    <details>
      <summary>Datos del informe RT-LSMCH-022</summary>
      <fieldset disabled={saving} className="block-report-fields">
        {metadata.map(([key, label, type = 'text', defaultValue = '']) => (
          <label key={key} className="form-group">
            {label}
            <input className="form-input" type={type} value={info[key] ?? defaultValue} onChange={(event) => onChange({ ...info, [key]: event.target.value })} />
          </label>
        ))}
      </fieldset>
    </details>
  );
}

function ReportTable({ caption, headers, rows }) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead><tr>{headers.map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => (
        <tr key={index}>{row.map((value, column) => <td key={column}>{value}</td>)}</tr>
      ))}</tbody>
    </table>
  );
}

const dimensionColumns = [
  ['ancho', 'Ancho', 'cm'],
  ['alto', 'Alto', 'cm'],
  ['largo', 'Largo', 'cm'],
  ['pared', 'Espesor de pared', 'mm'],
  ['tabique', 'Espesor de tabique', 'mm'],
];

export function ConcreteBlockReport({ worksheet, results, assay, onClose }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current?.showModal(); }, []);

  const info = worksheet.informe ?? {};
  const criteria = blockCriteria[worksheet.uso];
  const nominal = criteria?.sizes[worksheet.medida];
  const { promedios: avg, physicalChecks: physical } = results;
  const use = worksheet.uso || 'Pendiente';
  const nonStructural = worksheet.uso === 'No estructural';
  const dimensionChecks = physical?.unidades.flatMap(({ dimensiones, paredInterna, paredExterna }) => [dimensiones, paredInterna, paredExterna]) ?? [];
  const dimensions = dimensionChecks.includes(false) ? false : dimensionChecks.length && !dimensionChecks.includes(null) ? true : null;
  const absorption = nonStructural ? 'No aplica' : check(physical?.absorcion);
  const ambient = [
    ['Temperatura', worksheet.temperaturaCompresion || worksheet.temperatura, '°C'],
    ['H.R.', worksheet.humedadCompresion || worksheet.humedad, '%'],
  ].map(([label, value, unit]) => `${label} ${value ? `${formatLabNumber(value)} ${unit}` : '—'}`).join(' · ');
  const identification = [
    ['Fecha de muestreo', worksheet.muestreo],
    ['Fecha de recepción de la muestra', worksheet.recepcion],
    ['Fecha de producción', worksheet.produccion],
    ['Fecha de ensayo', assay.fechaEnsayo],
    ['Fecha de informe', info.fecha],
    ['Tipo de servicio', info.servicio ?? service],
    ['Orden de servicio No.', info.orden ?? (assay.numeroOrden || worksheet.solicitud)],
    ['Solicitado por / responsable / dirección / teléfono', [worksheet.cliente, info.contacto, info.direccion, info.telefono].map(present).join(' / ')],
    ['Proyecto', info.proyecto || assay.proyecto],
    ['Ubicación del proyecto', info.ubicacion || assay.ubicacion],
    ['Muestreo efectuado por', info.muestreador],
    ['Método de muestreo', info.metodo],
    ['Descripción de la muestra', describeBlockSample(worksheet)],
    ['Norma utilizada', info.normas ?? reportStandards],
    ['Máquina de ensayo', worksheet.maquina],
  ];
  const signatures = [
    [info.responsable || assay.responsable, 'Responsable técnico', 'LSMCH'],
    [info.jefatura, 'Jefe de laboratorio', 'LSMCH'],
    [info.direccionRegional, 'Dirección', 'UTP · Centro Regional de Chiriquí'],
  ];

  const reportContent = (
      <article className="block-report">
        <div className="block-report-letterhead">
          <img src="/utp-logo.png" alt="Universidad Tecnológica de Panamá" />
          <div>
            <strong>LABORATORIO DE SUELOS Y MATERIALES (LSMCH)</strong>
            <div>Edificio C, Barrio Lassonde, David · Tel. 728-3805 · lsmch@utp.ac.pa</div>
            <div>RT-LSMCH-022 (Rev. 03)</div>
          </div>
          <img src="/lsmch-logo.png" alt="Laboratorio de Suelos y Materiales" />
        </div>
        <h1>Informe de resultados de compresión a bloques de concreto</h1>
        <p><strong>Informe No.</strong> {present(info.numero)}</p>
        <dl className="block-report-identification">
          {identification.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{present(value)}</dd></div>)}
        </dl>
        <p className="block-report-note"><strong>Nota.</strong> Los resultados corresponden únicamente a las muestras indicadas. Este documento es confidencial y su divulgación a terceros requiere autorización escrita del propietario. Su reproducción total o parcial requiere autorización escrita del laboratorio. Quejas o sugerencias a lsmch@utp.ac.pa.</p>

        <h2>1. Requisitos</h2>
        <ReportTable caption="1.1 Dimensionamiento (promedio de 3 unidades)" headers={dimensionColumns.map(([, label, unit]) => `${label} (${unit} / pulg)`)}
          rows={[dimensionColumns.map(([key, , unit]) => avg[key] == null ? '—' : `${format(unit === 'mm' ? avg[key] * 10 : avg[key])} / ${format(avg[key] / 2.54)}`)]} />
        <p>Dimensiones de referencia (ancho × alto × largo) {nominal ? `${nominal.map((value) => format(value / 10, 1)).join(' × ')} cm` : '—'} · Tolerancia ±{dimensionTolerance} mm · Resultado {check(dimensions)}.</p>
        {nonStructural && <p>Espesor mínimo de paredes de 16 mm.</p>}
        {nominal?.[0] === 295 && <p>Espesor exterior para ancho de 12 pulgadas pendiente de revisión manual.</p>}
        <ReportTable caption="1.2 Propiedades físicas (promedio de 3 unidades)"
          headers={['Área bruta (cm²)', 'Densidad (kg/m³ / lb/pie³)', 'Volumen neto (m³ / pie³)', 'Área neta (cm² / pulg²)', 'Absorción (kg/m³ / lb/pie³ / %)']}
          rows={[[format(avg.areaBruta),
            avg.densidad == null ? '—' : `${format(avg.densidad)} / ${format(avg.densidad * 0.0624)}`,
            avg.volumen == null ? '—' : `${format(avg.volumen, 4)} / ${format(avg.volumen * 35.3146667)}`,
            avg.areaNeta == null ? '—' : `${format(avg.areaNeta)} / ${format(avg.areaNeta / 6.4516)}`,
            avg.absorcion == null ? '—' : `${format(avg.absorcion)} / ${format(avg.absorcion * 0.0624)} / ${format(avg.absorcionPct)}`,
          ]]} />
        <p>Densidad · {physical?.densidad ? `Peso ${physical.densidad.toLowerCase()}` : 'Pendiente'}. Absorción · {absorption}{nonStructural ? ' para la evaluación de bloques de uso no estructural' : ''}{!nonStructural && physical?.limiteAbsorcion != null ? ` (máximo ${physical.limiteAbsorcion} lb/pie³)` : ''}.</p>
        <ReportTable caption="1.3 Resistencia a la compresión" headers={['Espécimen', 'Carga (kN)', 'Área neta (cm²)', 'Esfuerzo (psi)', 'Esfuerzo (MPa)']}
          rows={[
            ...results.compresion.map((row, index) => [worksheet.compresion[index].codigo || `Espécimen ${index + 4}`, format(row.cargaKn), format(row.area), format(row.psi), format(row.mpa)]),
            ['Promedio', '—', '—', format(results.promedioPsi), format(results.promedioMpa)],
          ]} />
        <p>{ambient}.</p>
        <p>{criteria && `Mínimo individual ${criteria.individual} psi · Promedio mínimo ${criteria.average} psi · `}Compresión para el uso declarado · {check(results.cumpleCompresion)}.</p>

        <h2>2. Resumen de resultados</h2>
        <ReportTable headers={['Dimensiones y espesores', 'Propiedades físicas', 'Uso declarado', 'Compresión', 'Absorción']}
          rows={[[check(dimensions), physical?.densidad ? `Peso ${physical.densidad.toLowerCase()}` : 'Pendiente', use, check(results.cumpleCompresion), absorption]]} />
        <div className="block-report-signatures">
          {signatures.map(([name, role, institution]) => <div key={role}><strong>{present(name)}</strong><div>{role}</div><div>{institution}</div></div>)}
        </div>
        <p className="block-report-end">Fin del informe</p>
      </article>
  );

  return createPortal(
    <>
      <dialog ref={dialog} className="block-report-dialog" aria-label="Informe de resultados de compresión a bloques de concreto" onClose={onClose}>
        <div className="block-report-actions no-print">
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>Imprimir / Guardar como PDF</button>
          <button type="button" className="btn btn-secondary" onClick={() => dialog.current.close()}>Cerrar</button>
        </div>
        {reportContent}
      </dialog>
      <div className="block-report-print">{reportContent}</div>
    </>, document.body,
  );
}
