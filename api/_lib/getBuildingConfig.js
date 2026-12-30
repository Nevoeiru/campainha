const DEFAULT_APARTMENTS = [
  '101',
  '102',
  '103',
  '104',
  '201',
  '202',
  '203',
  '204',
  '301',
  '302',
  '303',
  '304',
  '401',
  '402',
  '403',
  '404',
];

const DEFAULT_BLOCKS = [
  { id: 'A', label: 'Bloco A', apartments: DEFAULT_APARTMENTS },
  { id: 'B', label: 'Bloco B', apartments: DEFAULT_APARTMENTS },
];

export default function getBuildingConfig() {
  const buildingName = (process.env.BUILDING_NAME || 'Condomínio Imaculada Conceição').trim();
  const rawConfig = process.env.BUILDING_CONFIG;

  if (!rawConfig) {
    return { buildingName, blocks: DEFAULT_BLOCKS };
  }

  try {
    const parsed = JSON.parse(rawConfig);
    if (!Array.isArray(parsed?.blocks) || parsed.blocks.length === 0) {
      return { buildingName, blocks: DEFAULT_BLOCKS };
    }

    const sanitizedBlocks = parsed.blocks
      .filter(
        (block) =>
          block &&
          typeof block.id === 'string' &&
          block.id.trim().length > 0 &&
          Array.isArray(block.apartments) &&
          block.apartments.length > 0
      )
      .map((block) => ({
        id: block.id.trim().slice(0, 20),
        label: typeof block.label === 'string' && block.label.trim() ? block.label.trim().slice(0, 40) : block.id.trim(),
        apartments: block.apartments
          .map((apt) => String(apt).trim().slice(0, 20))
          .filter(Boolean),
      }));

    if (sanitizedBlocks.length === 0) {
      return { buildingName, blocks: DEFAULT_BLOCKS };
    }

    return { buildingName, blocks: sanitizedBlocks };
  } catch {
    return { buildingName, blocks: DEFAULT_BLOCKS };
  }
}
