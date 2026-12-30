import BellIcon from '../../icons/BellIcon.jsx';
import CheckCircleIcon from '../../icons/CheckCircleIcon.jsx';
import ClockIcon from '../../icons/ClockIcon.jsx';
import RefreshIcon from '../../icons/RefreshIcon.jsx';
import './RingStatusCard.css';

function formatCountdown(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function RingStatusCard({ unitLabel, status, replyText, secondsLeft, onReset }) {
  if (status === 'replied') {
    return (
      <div className="ring-status-card" role="status" aria-live="polite">
        <div className="ring-status-circle ring-status-replied">
          <CheckCircleIcon size={32} />
        </div>
        <h2 className="ring-status-title">Resposta de {unitLabel}</h2>
        <div className="ring-reply-bubble">{replyText}</div>
        <button type="button" className="secondary-button" onClick={onReset}>
          <RefreshIcon size={18} />
          Tocar outra vez
        </button>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="ring-status-card" role="status" aria-live="polite">
        <div className="ring-status-circle ring-status-expired">
          <ClockIcon size={30} />
        </div>
        <h2 className="ring-status-title">Tempo de espera encerrado</h2>
        <p className="ring-status-subtitle">
          Não recebemos resposta de {unitLabel} nos últimos minutos. Você pode tentar tocar
          novamente.
        </p>
        <button type="button" className="primary-button" onClick={onReset}>
          <BellIcon size={18} />
          Tocar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="ring-status-card" role="status" aria-live="polite">
      <div className="ring-status-circle ring-status-waiting">
        <BellIcon size={30} />
      </div>
      <h2 className="ring-status-title">Chamando {unitLabel}</h2>
      <p className="ring-status-subtitle">
        A campainha foi acionada. Se o morador responder, o aviso aparecerá aqui automaticamente.
      </p>
      <span className="ring-timer">Aguardando resposta · {formatCountdown(secondsLeft)}</span>
      <button type="button" className="secondary-button" onClick={onReset}>
        Voltar
      </button>
    </div>
  );
}
