import PackageIcon from '../../icons/PackageIcon.jsx';
import ShoppingBagIcon from '../../icons/ShoppingBagIcon.jsx';
import UserIcon from '../../icons/UserIcon.jsx';
import WrenchIcon from '../../icons/WrenchIcon.jsx';
import './QuickMessageChips.css';

const PRESET_MESSAGES = [
  { label: 'Comida / iFood', message: 'Entrega de comida na portaria.', Icon: ShoppingBagIcon },
  { label: 'Encomenda', message: 'Encomenda / Correios na portaria.', Icon: PackageIcon },
  { label: 'Visita', message: 'Visita aguardando na portaria.', Icon: UserIcon },
  { label: 'Serviço', message: 'Prestador de serviço na portaria.', Icon: WrenchIcon },
];

export default function QuickMessageChips({ selectedMessage, onSelect }) {
  return (
    <div className="quick-chips" role="group" aria-label="Mensagens rápidas">
      {PRESET_MESSAGES.map(({ label, message, Icon }) => {
        const isActive = selectedMessage === message;
        return (
          <button
            key={label}
            type="button"
            className={isActive ? 'quick-chip quick-chip-active' : 'quick-chip'}
            onClick={() => onSelect(message)}
            aria-pressed={isActive}
          >
            <span className="quick-chip-icon" aria-hidden="true">
              <Icon size={18} />
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
