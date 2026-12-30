import useRingChat from '../../hooks/useRingChat.js';
import CheckCircleIcon from '../../icons/CheckCircleIcon.jsx';
import ClockIcon from '../../icons/ClockIcon.jsx';
import RefreshIcon from '../../icons/RefreshIcon.jsx';
import ChatComposer from '../ChatComposer/ChatComposer.jsx';
import ChatMessageList from '../ChatMessageList/ChatMessageList.jsx';
import FeedbackAlert from '../FeedbackAlert/FeedbackAlert.jsx';
import './RingChatPanel.css';

const RESIDENT_QUICK_REPLIES = [
  'Já estou descendo',
  'Pode deixar na portaria',
  'Só um momento',
  'Não posso atender agora',
];

function formatCountdown(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function RingChatPanel({
  ringId,
  token,
  role,
  initialUnitLabel = '',
  initialExpiresAt = null,
  onReset = null,
}) {
  const chat = useRingChat(ringId, token, initialExpiresAt);
  const titleLabel = chat.unitLabel || initialUnitLabel || 'Portaria';
  const isExpired = chat.status === 'expired';

  const statusText = isExpired
    ? 'Conversa expirada'
    : chat.status === 'active'
      ? role === 'visitor'
        ? 'Morador respondeu'
        : 'Conversa ativa'
      : role === 'visitor'
        ? 'Aguardando resposta...'
        : 'Visitante aguardando';

  return (
    <div className="chat-panel">
      <div className="chat-panel-header">
        <div className="chat-panel-title-wrap">
          <h2 className="chat-panel-title">{titleLabel}</h2>
          <span className="chat-panel-status">
            {chat.status === 'active' ? <CheckCircleIcon size={15} /> : <ClockIcon size={15} />}
            {statusText}
          </span>
        </div>
        {!isExpired ? (
          <span className="chat-panel-timer">{formatCountdown(chat.secondsLeft)}</span>
        ) : null}
      </div>

      <FeedbackAlert variant="error" message={chat.error} />

      <ChatMessageList messages={chat.messages} currentRole={role} />

      {role === 'resident' && !isExpired ? (
        <div className="chat-quick-row" role="group" aria-label="Respostas rápidas">
          {RESIDENT_QUICK_REPLIES.map((preset) => (
            <button
              key={preset}
              type="button"
              className="chat-quick-btn"
              disabled={chat.sending}
              onClick={() => chat.sendMessage(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
      ) : null}

      <ChatComposer disabled={isExpired} sending={chat.sending} onSend={chat.sendMessage} />

      {onReset ? (
        <button type="button" className="secondary-button" onClick={onReset}>
          <RefreshIcon size={18} />
          {isExpired ? 'Tocar novamente' : 'Encerrar e voltar'}
        </button>
      ) : null}
    </div>
  );
}
