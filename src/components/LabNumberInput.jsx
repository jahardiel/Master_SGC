import { useState } from 'react';
import { formatLabNumber, parseLabNumber } from '../data/labNumbers';

export function LabNumberInput({ value, onChange, min, max, canonical = false, integer = false, ...attributes }) {
  const [focused, setFocused] = useState(false);
  const [editingValue, setEditingValue] = useState('');
  const number = parseLabNumber(value);
  const display = focused
    ? editingValue
    : number === null ? String(value ?? '').replace('.', ',')
    : formatLabNumber(number, 20);
  return (
    <input
      {...attributes}
      className="form-input"
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      value={display}
      onFocus={(event) => {
        setEditingValue(event.currentTarget.value);
        setFocused(true);
      }}
      onBlur={() => setFocused(false)}
      onChange={(event) => {
        const input = event.currentTarget;
        const parsed = parseLabNumber(input.value);
        const invalid = input.value.trim() && (
          parsed === null || (integer && !Number.isInteger(parsed)) || parsed < (min ?? -Infinity) || parsed > (max ?? Infinity)
        );
        input.setCustomValidity(invalid ? 'Ingresa un número válido dentro del rango permitido. Usa coma decimal y espacio para los miles.' : '');
        setEditingValue(input.value);
        onChange(canonical ? (invalid || parsed === null ? '' : String(parsed)) : input.value);
      }}
    />
  );
}
