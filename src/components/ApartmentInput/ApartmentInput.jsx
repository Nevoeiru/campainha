import { useId } from 'react';
import './ApartmentInput.css';

export default function ApartmentInput({ value, onChange, onBlur, error = '' }) {
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  return (
    <div className="field-group">
      <label htmlFor={inputId} className="field-label">
        Número do apartamento
      </label>
      <input
        id={inputId}
        name="apartment"
        type="text"
        inputMode="text"
        className="apt-input"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^A-Za-z0-9-]/g, '').slice(0, 10))}
        onBlur={onBlur}
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={10}
        enterKeyHint="done"
        placeholder="Ex.: 101, 302, 12B"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : hintId}
        required
      />
      {error ? (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      ) : (
        <span id={hintId} className="field-hint">
          Digite apenas o número (ou número + letra) do seu apartamento.
        </span>
      )}
    </div>
  );
}
