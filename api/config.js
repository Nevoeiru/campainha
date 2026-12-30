import getBuildingConfig from './_lib/getBuildingConfig.js';
import getRedisClient from './_lib/getRedisClient.js';
import getRegisteredUnits from './_lib/getRegisteredUnits.js';
import sendJson from './_lib/sendJson.js';
import verifySecretEqual from './_lib/verifySecretEqual.js';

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

  const expectedQrToken = process.env.PORTARIA_QR_TOKEN || '';
  const requireQrToken = Boolean(expectedQrToken);
  const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY || '';

  const providedQrToken = String(
    req.headers['x-qr-token'] || req.query?.k || ''
  ).trim();
  const qrTokenValid = !requireQrToken || verifySecretEqual(providedQrToken, expectedQrToken);

  let registeredBlocks = blocks.map((block) => ({
    id: block.id,
    label: block.label,
    apartments: [],
  }));
  let totalRegisteredUnits = 0;

  if (qrTokenValid) {
    try {
      const redis = getRedisClient();
      const units = await getRegisteredUnits(redis);
      registeredBlocks = units.registeredBlocks;
      totalRegisteredUnits = units.totalRegisteredUnits;
    } catch {
      // Keep empty list when Redis is temporarily unavailable
    }
  }

  const cacheHeader = requireQrToken
    ? 'no-store'
    : 'public, s-maxage=15, stale-while-revalidate=30';

  res.setHeader('Cache-Control', cacheHeader);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      buildingName,
      blocks,
      registeredBlocks,
      totalRegisteredUnits,
      requireLocation,
      requireQrToken,
      qrTokenValid,
      vapidPublicKey,
    })
  );
}
