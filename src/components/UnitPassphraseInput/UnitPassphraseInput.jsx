import { useId, useState } from 'react';
import EyeIcon from '../../icons/EyeIcon.jsx';
import EyeOffIcon from '../../icons/EyeOffIcon.jsx';
import KeyIcon from '../../icons/KeyIcon.jsx';
import './UnitPassphraseInput.css';

export default function UnitPassphraseInput({ value, onChange, onBlur, error = '' }) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  return (
    <div className="field-group">
      <label htmlFor={inputId} className="field-label passphrase-label-row">
        <KeyIcon size={16} />
        <span>Palavra-passe do apartamento</span>
      </label>
      <div className="passphrase-wrapper">
        <input
          id={inputId}
          name="unitPassphrase"
          type={visible ? 'text' : 'password'}
          className="passphrase-input"
          value={value}
          onChange={(event) => onChange(event.target.value.slice(0, 40))}
          onBlur={onBlur}
          minLength={4}
          maxLength={40}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="Ex.: sol-azul-2026 (mín. 4 caracteres)"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : hintId}
          required
        />
        <button
          type="button"
          className="passphrase-toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-label={visible ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
        >
          {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
        </button>
      </div>
      {error ? (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      ) : (
        <span id={hintId} className="field-hint">
          No 1º cadastro, crie uma palavra-passe. Para adicionar outros celulares ou computadores no
          mesmo apartamento, informe a mesma.
        </span>
      )}
    </div>
  );
}
