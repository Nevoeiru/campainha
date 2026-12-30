import getBuildingConfig from './getBuildingConfig.js';

export default function validateUnit(blockId, apartment) {
  if (typeof blockId !== 'string' || typeof apartment !== 'string') {
    return { valid: false, error: 'Selecione o bloco e o apartamento.' };
  }

  const normalizedBlock = blockId.trim();
  const normalizedApartment = apartment.trim();
  const { blocks } = getBuildingConfig();

  const block = blocks.find((entry) => entry.id === normalizedBlock);
  if (!block) {
    return { valid: false, error: 'Bloco inválido.' };
  }

  if (!block.apartments.includes(normalizedApartment)) {
    return { valid: false, error: 'Apartamento inválido para o bloco selecionado.' };
  }

  return {
    valid: true,
    block: block.id,
    blockLabel: block.label,
    apartment: normalizedApartment,
    unitKey: `${block.id}:${normalizedApartment}`,
  };
}
