import './QuickMessageChips.css';

const PRESET_MESSAGES = [
  'Entrega de comida',
  'Encomenda / Correios',
  'Visita aguardando',
  'Prestador de serviço',
];

export default function QuickMessageChips({ selectedMessage, onSelect }) {
  return (
    <div className="quick-chips" role="group" aria-label="Mensagens rápidas">
      {PRESET_MESSAGES.map((preset) => {
        const isActive = selectedMessage === preset;
        return (
          <button
            key={preset}
            type="button"
            className={isActive ? 'quick-chip quick-chip-active' : 'quick-chip'}
            onClick={() => onSelect(preset)}
            aria-pressed={isActive}
          >
            {preset}
          </button>
        );
      })}
    </div>
  );
}
