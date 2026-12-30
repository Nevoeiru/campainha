import { useId, useState } from 'react';
import MessageIcon from '../../icons/MessageIcon.jsx';
import './QuickReplyButtons.css';

const QUICK_REPLIES = [
  'Já estou descendo',
  'Pode deixar na portaria',
  'Só um momento, por favor',
  'Não posso atender agora',
];

const MAX_REPLY_LENGTH = 120;

export default function QuickReplyButtons({ busy, onSend }) {
  const [customReply, setCustomReply] = useState('');
  const inputId = useId();

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = customReply.trim();
    if (!trimmed) {
      return;
    }
    onSend(trimmed);
  };

  return (
    <div className="app-form">
      <div className="reply-options" role="group" aria-label="Respostas rápidas">
        {QUICK_REPLIES.map((text) => (
          <button
            key={text}
            type="button"
            className="reply-option-btn"
            disabled={busy}
            onClick={() => onSend(text)}
          >
            {text}
          </button>
        ))}
      </div>

      <p className="reply-custom-divider">ou escreva um recado curto</p>

      <form className="app-form" onSubmit={handleSubmit}>
        <div className="field-group">
          <label htmlFor={inputId} className="field-label">
            Resposta personalizada
          </label>
          <input
            id={inputId}
            name="customReply"
            type="text"
            className="reply-custom-input"
            value={customReply}
            onChange={(event) => setCustomReply(event.target.value.slice(0, MAX_REPLY_LENGTH))}
            maxLength={MAX_REPLY_LENGTH}
            placeholder="Ex.: Desço em 2 minutos."
            enterKeyHint="send"
            disabled={busy}
          />
        </div>
        <button
          type="submit"
          className="primary-button"
          disabled={busy || !customReply.trim()}
        >
          <MessageIcon size={18} />
          {busy ? 'Enviando...' : 'Enviar resposta'}
        </button>
      </form>
    </div>
  );
}
