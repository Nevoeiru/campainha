import { useId, useState } from 'react';
import EyeIcon from '../../icons/EyeIcon.jsx';
import EyeOffIcon from '../../icons/EyeOffIcon.jsx';
import './AccessCodeInput.css';

export default function AccessCodeInput({ value, onChange, onBlur, error = '' }) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const warningId = useId();
  const errorId = useId();

  return (
    <div className="field-group">
      <label htmlFor={inputId} className="field-label">
        Código do condomínio
      </label>
      <div className="code-input-wrapper">
        <input
          id={inputId}
          name="accessCode"
          type={visible ? 'text' : 'password'}
          className="code-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          autoComplete="current-password"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          placeholder="Informe a senha do prédio"
          required
        />
        <button
          type="button"
          className="code-toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-label={visible ? 'Ocultar código' : 'Mostrar código'}
          aria-describedby={warningId}
        >
          {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
        </button>
        <span id={warningId} className="visually-hidden">
          Aviso: isto exibirá o código digitado na tela.
        </span>
      </div>
      {error ? (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      ) : (
        <span className="field-hint">
          A senha protege o cadastro para que apenas moradores recebam os avisos.
        </span>
      )}
    </div>
  );
}
