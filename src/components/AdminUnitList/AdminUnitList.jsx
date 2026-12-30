import { useState } from 'react';
import TrashIcon from '../../icons/TrashIcon.jsx';
import './AdminUnitList.css';

export default function AdminUnitList({ units, busyKey, onReset }) {
  const [confirmKey, setConfirmKey] = useState('');

  if (units.length === 0) {
    return (
      <p className="admin-unit-empty">
        Nenhum apartamento cadastrado ainda. Quando os moradores ativarem as notificações, eles
        aparecerão aqui.
      </p>
    );
  }

  const handleClick = (unit) => {
    if (confirmKey !== unit.unitKey) {
      setConfirmKey(unit.unitKey);
      return;
    }
    setConfirmKey('');
    onReset(unit);
  };

  return (
    <ul className="admin-units" aria-label="Apartamentos cadastrados">
      {units.map((unit) => {
        const isConfirming = confirmKey === unit.unitKey;
        const isBusy = busyKey === unit.unitKey;
        const deviceText =
          unit.deviceCount === 1
            ? '1 dispositivo ativo'
            : `${unit.deviceCount} dispositivos ativos`;

        return (
          <li key={unit.unitKey} className="admin-unit-row">
            <div className="admin-unit-info">
              <span className="admin-unit-name">
                {unit.blockLabel} · Apto {unit.apartment}
              </span>
              <span className="admin-unit-meta">{deviceText}</span>
            </div>
            <button
              type="button"
              className={
                isConfirming ? 'admin-reset-btn admin-reset-btn-confirm' : 'admin-reset-btn'
              }
              onClick={() => handleClick(unit)}
              disabled={isBusy}
            >
              <TrashIcon size={15} />
              {isBusy ? 'Limpando...' : isConfirming ? 'Confirmar reset' : 'Resetar'}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
