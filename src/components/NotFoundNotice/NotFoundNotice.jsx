import UsersIcon from '../../icons/UsersIcon.jsx';
import './NotFoundNotice.css';

export default function NotFoundNotice({ active, onActivate, onCancel, canCancel = true }) {
  if (active) {
    return (
      <div className="broadcast-card" role="status" aria-live="polite">
        <div className="broadcast-card-head">
          <UsersIcon size={18} />
          <span>Aviso geral para todos os moradores</span>
        </div>
        <p className="broadcast-card-text">
          Ao tocar a campainha, todos os moradores cadastrados receberão o aviso para ajudar você.
        </p>
        {canCancel ? (
          <button type="button" className="broadcast-back-btn" onClick={onCancel}>
            Voltar e escolher um apartamento
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <button type="button" className="not-found-toggle" onClick={onActivate}>
      <UsersIcon size={18} />
      Não encontrei o apartamento
    </button>
  );
}
