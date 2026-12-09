export function parseLabNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const text = String(value ?? '').trim();
  if (!/^[+-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.]\d+)?$/.test(text)) return null;
  const number = Number(text.replace(/[ \u00a0\u202f]/g, '').replace(',', '.'));
  return Number.isFinite(number) ? number : null;
}

const formatters = new Map();

export function formatLabNumber(value, maximumFractionDigits = 3, minimumFractionDigits = 0) {
  const number = parseLabNumber(value);
  if (number === null) return '—';
  const key = `${minimumFractionDigits}-${maximumFractionDigits}`;
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat('es-ES', {
      useGrouping: 'always',
      maximumFractionDigits,
      minimumFractionDigits,
    }));
  }
  return formatters.get(key).formatToParts(number).map(({ type, value: part }) => type === 'group' ? '\u00a0' : part).join('');
}

export function formatFixedNumber(value, digits) {
  return formatLabNumber(value, digits, digits);
}
