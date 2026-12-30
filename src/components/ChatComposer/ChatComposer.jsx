import { useId, useState } from 'react';
import SendIcon from '../../icons/SendIcon.jsx';
import './ChatComposer.css';

const MAX_MESSAGE_LENGTH = 240;

export default function ChatComposer({ disabled, sending, onSend }) {
  const [text, setText] = useState('');
  const inputId = useId();

  const submitMessage = async () => {
    const trimmed = text.trim();
    if (!trimmed || disabled || sending) {
      return;
    }
    const ok = await onSend(trimmed);
    if (ok) {
      setText('');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitMessage();
    }
  };

  return (
    <form className="chat-composer" onSubmit={handleSubmit}>
      <label htmlFor={inputId} className="visually-hidden">
        Escreva uma mensagem
      </label>
      <input
        id={inputId}
        name="chatMessage"
        type="text"
        className="chat-composer-input"
        value={text}
        onChange={(event) => setText(event.target.value.slice(0, MAX_MESSAGE_LENGTH))}
        onKeyDown={handleKeyDown}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder={disabled ? 'Conversa encerrada' : 'Escreva uma mensagem...'}
        enterKeyHint="send"
        disabled={disabled || sending}
      />
      <button
        type="submit"
        className="chat-composer-send"
        aria-label="Enviar mensagem"
        disabled={disabled || sending || !text.trim()}
      >
        <SendIcon size={18} />
      </button>
    </form>
  );
}
