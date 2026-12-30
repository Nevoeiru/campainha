import getBuildingConfig from './getBuildingConfig.js';

export default async function getRegisteredUnits(redis) {
  const { blocks } = getBuildingConfig();
  const unitKeys = (await redis.smembers('registered_units')) || [];
  const grouped = new Map();

  for (const rawKey of unitKeys) {
    if (typeof rawKey !== 'string') {
      continue;
    }
    const sepIndex = rawKey.indexOf(':');
    if (sepIndex <= 0) {
      continue;
    }
    const blockId = rawKey.slice(0, sepIndex).trim();
    const apartment = rawKey.slice(sepIndex + 1).trim();
    if (!blockId || !apartment) {
      continue;
    }

    if (!grouped.has(blockId)) {
      grouped.set(blockId, new Set());
    }
    grouped.get(blockId).add(apartment);
  }

  const registeredBlocks = blocks.map((block) => {
    const aptSet = grouped.get(block.id);
    const apartments = aptSet
      ? Array.from(aptSet).sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }))
      : [];

    return {
      id: block.id,
      label: block.label,
      apartments,
    };
  });

  const totalRegisteredUnits = registeredBlocks.reduce(
    (sum, block) => sum + block.apartments.length,
    0
  );

  return { registeredBlocks, totalRegisteredUnits };
}
