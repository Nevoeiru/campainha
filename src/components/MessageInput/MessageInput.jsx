import { useId } from 'react';
import './MessageInput.css';

const MAX_LENGTH = 160;

export default function MessageInput({ value, onChange, label = 'Mensagem (opcional)' }) {
  const inputId = useId();
  const hintId = useId();

  return (
    <div className="field-group">
      <div className="message-header">
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
        <span id={hintId} className="message-counter">
          {value.length}/{MAX_LENGTH}
        </span>
      </div>
      <textarea
        id={inputId}
        name="message"
        className="message-textarea"
        value={value}
        onChange={(event) => onChange(event.target.value.slice(0, MAX_LENGTH))}
        maxLength={MAX_LENGTH}
        placeholder="Ex.: Estou com uma entrega do iFood na portaria."
        aria-describedby={hintId}
        enterKeyHint="send"
      />
    </div>
  );
}
