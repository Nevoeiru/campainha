import { useId } from 'react';
import './BlockSelector.css';

export default function BlockSelector({ blocks, value, onChange }) {
  const selectId = useId();
  const groupName = useId();

  if (blocks.length >= 6) {
    return (
      <div className="field-group">
        <label htmlFor={selectId} className="field-label">
          Bloco
        </label>
        <select
          id={selectId}
          name="block"
          className="block-select"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
        >
          <option value="">Selecione o bloco</option>
          {blocks.map((block) => (
            <option key={block.id} value={block.id}>
              {block.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <fieldset className="block-fieldset">
      <legend className="field-label">Bloco</legend>
      <div className="block-grid">
        {blocks.map((block) => {
          const inputId = `${groupName}-${block.id}`;
          return (
            <div key={block.id} className="block-option">
              <input
                type="radio"
                id={inputId}
                name={groupName}
                value={block.id}
                checked={value === block.id}
                onChange={() => onChange(block.id)}
                className="visually-hidden block-radio"
                required
              />
              <label htmlFor={inputId} className="block-pill">
                {block.label}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
