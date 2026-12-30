import UsersIcon from '../../icons/UsersIcon.jsx';
import './NotFoundNotice.css';

export default function NotFoundNotice({ active }) {
  if (!active) {
    return null;
  }

  return (
    <div className="broadcast-card" role="status" aria-live="polite">
      <div className="broadcast-card-head">
        <UsersIcon size={18} />
        <span>Aviso geral aos moradores</span>
      </div>
      <p className="broadcast-card-text">
        Emitiremos um aviso para os moradores cadastrados para que alguém possa te ajudar.
      </p>
    </div>
  );
}
