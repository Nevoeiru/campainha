import { useId } from 'react';
import './ApartmentSelector.css';

export default function ApartmentSelector({
  apartments,
  value,
  onChange,
  onBlur,
  error = '',
  disabled = false,
}) {
  const selectId = useId();
  const errorId = useId();

  return (
    <div className="field-group">
      <label htmlFor={selectId} className="field-label">
        Apartamento
      </label>
      <select
        id={selectId}
        name="apartment"
        className="apt-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        disabled={disabled}
        required
      >
        <option value="">Selecione o apartamento</option>
        {apartments.map((apartment) => (
          <option key={apartment} value={apartment}>
            Apto {apartment}
          </option>
        ))}
      </select>
      {error ? (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
