import getBuildingConfig from './_lib/getBuildingConfig.js';
import getRedisClient from './_lib/getRedisClient.js';
import getRegisteredUnits from './_lib/getRegisteredUnits.js';
import sendJson from './_lib/sendJson.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const { buildingName, blocks } = getBuildingConfig();
  const requireLocation = Boolean(
    process.env.BUILDING_LAT &&
      process.env.BUILDING_LNG &&
      Number.isFinite(Number(process.env.BUILDING_LAT)) &&
      Number.isFinite(Number(process.env.BUILDING_LNG))
  );

  const requireQrToken = Boolean(process.env.PORTARIA_QR_TOKEN);
  const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY || '';

  let registeredBlocks = blocks.map((block) => ({
    id: block.id,
    label: block.label,
    apartments: [],
  }));
  let totalRegisteredUnits = 0;

  try {
    const redis = getRedisClient();
    const units = await getRegisteredUnits(redis);
    registeredBlocks = units.registeredBlocks;
    totalRegisteredUnits = units.totalRegisteredUnits;
  } catch {
    // Keep empty list when Redis is temporarily unavailable
  }

  return sendJson(res, 200, {
    buildingName,
    blocks,
    registeredBlocks,
    totalRegisteredUnits,
    requireLocation,
    requireQrToken,
    vapidPublicKey,
  });
}
