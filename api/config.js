import getBuildingConfig from './_lib/getBuildingConfig.js';
import sendJson from './_lib/sendJson.js';

export default function handler(req, res) {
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

  return sendJson(res, 200, {
    buildingName,
    blocks,
    requireLocation,
    requireQrToken,
    vapidPublicKey,
  });
}
