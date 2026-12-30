import BellOffIcon from '../../icons/BellOffIcon.jsx';
import CheckCircleIcon from '../../icons/CheckCircleIcon.jsx';
import './PushStatusBanner.css';

export default function PushStatusBanner({ savedUnit, busy, onDeactivate }) {
  const unitDescription = savedUnit
    ? `${savedUnit.blockLabel}, Apto ${savedUnit.apartment}`
    : 'este aparelho';

  const countText =
    savedUnit?.deviceCount > 1
      ? ` · ${savedUnit.deviceCount} dispositivos conectados neste apartamento.`
      : '';

  return (
    <section className="push-banner" aria-label="Status das notificações">
      <div className="push-banner-row">
        <CheckCircleIcon size={22} />
        <div className="push-banner-copy">
          <h2 className="push-banner-title">Notificações ativas</h2>
          <p className="push-banner-detail">
            Você receberá os toques da portaria para <strong>{unitDescription}</strong>
            {countText}
          </p>
        </div>
      </div>
      <button
        type="button"
        className="secondary-button"
        onClick={onDeactivate}
        disabled={busy}
      >
        <BellOffIcon size={18} />
        {busy ? 'Desativando...' : 'Desativar notificações neste aparelho'}
      </button>
    </section>
  );
}
