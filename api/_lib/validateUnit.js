import getBuildingConfig from './getBuildingConfig.js';

const APARTMENT_PATTERN = /^[A-Za-z0-9-]{1,10}$/;

export default function validateUnit(blockId, apartment) {
  if (typeof blockId !== 'string' || typeof apartment !== 'string') {
    return { valid: false, error: 'Selecione o bloco e informe o apartamento.' };
  }

  const normalizedBlock = blockId.trim();
  const normalizedApartment = apartment.trim().toUpperCase();
  const { blocks } = getBuildingConfig();

  const block = blocks.find((entry) => entry.id === normalizedBlock);
  if (!block) {
    return { valid: false, error: 'Bloco inválido.' };
  }

  if (!APARTMENT_PATTERN.test(normalizedApartment)) {
    return {
      valid: false,
      error: 'Informe um número de apartamento válido (1 a 10 letras ou números).',
    };
  }

  return {
    valid: true,
    block: block.id,
    blockLabel: block.label,
    apartment: normalizedApartment,
    unitKey: `${block.id}:${normalizedApartment}`,
  };
}
