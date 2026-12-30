import MapPinIcon from '../../icons/MapPinIcon.jsx';
import './LocationGateNotice.css';

export default function LocationGateNotice({ enabled }) {
  if (!enabled) {
    return null;
  }

  return (
    <div className="location-notice">
      <span className="location-notice-icon">
        <MapPinIcon size={18} />
      </span>
      <span>
        Ao tocar a campainha, o navegador pedirá sua localização apenas para confirmar que você
        está próximo à portaria. Nenhum endereço é salvo.
      </span>
    </div>
  );
}
