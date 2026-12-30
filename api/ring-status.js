import getRedisClient from './_lib/getRedisClient.js';
import sendJson from './_lib/sendJson.js';

const RING_ID_PATTERN = /^[a-f0-9]{32}$/;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const ringId = typeof req.query?.id === 'string' ? req.query.id.trim() : '';
  if (!RING_ID_PATTERN.test(ringId)) {
    return sendJson(res, 400, { error: 'Identificador inválido.' });
  }

  let redis;
  try {
    redis = getRedisClient();
  } catch {
    return sendJson(res, 503, { error: 'Serviço temporariamente indisponível.' });
  }

  const rawRing = await redis.get(`ring:${ringId}`);
  if (!rawRing) {
    return sendJson(res, 200, { status: 'expired', replyText: null });
  }

  const ring = typeof rawRing === 'string' ? JSON.parse(rawRing) : rawRing;
  return sendJson(res, 200, {
    status: ring.status === 'replied' ? 'replied' : 'waiting',
    replyText: ring.replyText || null,
  });
}
