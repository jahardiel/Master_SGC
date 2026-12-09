import React from 'react';

const CATEGORY_BY_PREFIX = {
  RA: 'REGISTROS ADMINISTRATIVOS',
  RT: 'REGISTROS TÉCNICOS',
  DT: 'DOCUMENTOS TÉCNICOS',
  DG: 'DOCUMENTOS DE GESTIÓN',
  MI: 'MANUALES INSTRUCTIVOS',
  FT: 'FORMATOS DE TRABAJO',
  HC: 'HOJAS DE CÁLCULO',
  MSG: 'MANUAL DEL SISTEMA DE GESTIÓN',
};

export const getCategoryFromCode = (code = '') => {
  const prefix = String(code || '').trim().toUpperCase().split('-')[0];
  return CATEGORY_BY_PREFIX[prefix] || 'SISTEMA DE GESTIÓN DE LA CALIDAD';
};

export const OfficialPrintHeader = ({
  code = 'RA-LSMCH-001',
  category,
  revision = 'Revisión 01',
  subtitle = '',
  title = '',
  customCenterLines = null,
  marginBottom = '0.5rem',
}) => {
  const isWorksheet = getCategoryFromCode(code) === CATEGORY_BY_PREFIX.HC;
  const resolvedCategory = category || (isWorksheet ? 'HOJA DE CÁLCULO' : getCategoryFromCode(code));

  return (
    <table
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        border: '1.5px solid #000',
        marginBottom,
        background: '#ffffff',
        color: '#000000',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <tbody>
        <tr>
          {/* Columna izquierda */}
          <td
            style={{
              width: '22%',
              border: '1px solid #000',
              textAlign: 'center',
              padding: '0.35rem 0.4rem',
              verticalAlign: 'middle',
            }}
          >
            <img
              src={isWorksheet ? '/lsmch-logo.png' : '/utp-logo.png'}
              alt={isWorksheet ? 'Logo LSMCH' : 'Logo UTP'}
              style={{
                height: '72px',
                width: 'auto',
                maxWidth: '100%',
                objectFit: 'contain',
                display: 'block',
                margin: '0 auto 0.2rem auto',
              }}
            />
            <div
              style={{
                fontSize: '0.62rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                lineHeight: '1.1',
                color: '#000',
              }}
            >
              {isWorksheet ? 'LABORATORIO DE SUELOS Y MATERIALES' : 'UNIVERSIDAD TECNOLÓGICA DE PANAMÁ'}
            </div>
          </td>

          {/* Columna Centro: Identificación Institucional y Código */}
          <td
            style={{
              width: '56%',
              border: '1px solid #000',
              textAlign: 'center',
              padding: '0.35rem 0.5rem',
              verticalAlign: 'middle',
            }}
          >
            {Array.isArray(customCenterLines) && customCenterLines.length > 0 ? (
              <>
                {customCenterLines.map((line, idx) => (
                  <div
                    key={idx}
                    style={{
                      fontSize: line.fontSize || '14px',
                      fontWeight: line.bold ? 'bold' : 'normal',
                      textTransform: 'uppercase',
                      lineHeight: '1.22',
                      marginTop: idx === 0 ? 0 : '0.08rem',
                      color: line.color || '#000',
                    }}
                  >
                    {line.text}
                  </div>
                ))}
                {code && (
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      lineHeight: '1.22',
                      marginTop: '0.1rem',
                      color: '#000',
                    }}
                  >
                    {code}
                  </div>
                )}
                {revision && (
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      lineHeight: '1.22',
                      color: '#334155',
                      marginTop: '0.06rem',
                    }}
                  >
                    {revision}
                  </div>
                )}
              </>
            ) : (
              <>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    lineHeight: '1.22',
                    color: '#000',
                  }}
                >
                  LABORATORIO DE SUELOS Y MATERIALES DE CHIRIQUÍ
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    lineHeight: '1.22',
                    marginTop: '0.1rem',
                    color: '#000',
                  }}
                >
                  {resolvedCategory}
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    lineHeight: '1.22',
                    marginTop: '0.1rem',
                    color: '#000',
                  }}
                >
                  {code}
                </div>
                {revision && (
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      lineHeight: '1.22',
                      color: '#334155',
                      marginTop: '0.08rem',
                    }}
                  >
                    {revision}
                  </div>
                )}
                {subtitle && (
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      lineHeight: '1.22',
                      color: '#334155',
                      marginTop: '0.06rem',
                    }}
                  >
                    {subtitle}
                  </div>
                )}
              </>
            )}
          </td>

          {/* Columna derecha */}
          <td
            style={{
              width: '22%',
              border: '1px solid #000',
              textAlign: 'center',
              padding: '0.35rem 0.4rem',
              verticalAlign: 'middle',
            }}
          >
            <img
              src={isWorksheet ? '/utp-logo.png' : '/lsmch-logo.png'}
              alt={isWorksheet ? 'Logo UTP' : 'Logo LSMCH'}
              style={{
                width: '100%',
                maxHeight: '68px',
                height: 'auto',
                objectFit: 'contain',
                display: 'block',
                margin: '0 auto 0.2rem auto',
              }}
            />
            <div
              style={{
                fontSize: '0.6rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                lineHeight: '1.1',
                color: '#000',
              }}
            >
              {isWorksheet ? 'UNIVERSIDAD TECNOLÓGICA DE PANAMÁ' : 'LABORATORIO DE SUELOS Y MATERIALES'}
            </div>
          </td>
        </tr>

        {/* Fila 2: Título del Formato */}
        {title && (
          <tr>
            <td
              colSpan="3"
              style={{
                border: '1px solid #000',
                textAlign: 'center',
                padding: '0.4rem 0.5rem',
                background: '#f8fafc',
                fontWeight: 'bold',
                fontSize: '14px',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                color: '#000',
              }}
            >
              {title}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};
