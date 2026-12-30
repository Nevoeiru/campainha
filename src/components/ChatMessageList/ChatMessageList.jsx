import { useEffect, useRef } from 'react';
import './ChatMessageList.css';

function formatTime(timestamp) {
  if (!timestamp) {
    return '';
  }
  try {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function ChatMessageList({ messages, currentRole }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  return (
    <div className="chat-list" role="log" aria-live="polite" aria-label="Mensagens da conversa">
      {messages.length === 0 ? (
        <p className="chat-empty">Nenhuma mensagem ainda.</p>
      ) : (
        messages.map((msg) => {
          const isMine = msg.sender === currentRole;
          const senderLabel = isMine
            ? 'Você'
            : msg.sender === 'resident'
              ? 'Morador'
              : 'Visitante';

          return (
            <div
              key={msg.id}
              className={isMine ? 'chat-bubble chat-bubble-mine' : 'chat-bubble chat-bubble-other'}
            >
              <span className="chat-meta">
                {senderLabel} · {formatTime(msg.createdAt)}
              </span>
              <span className="chat-text">{msg.text}</span>
            </div>
          );
        })
      )}
      <div ref={endRef} />
    </div>
  );
}
