import checkFetchMetadata from './_lib/checkFetchMetadata.js';
import getRedisClient from './_lib/getRedisClient.js';
import hashValue from './_lib/hashValue.js';
import parseJsonBody from './_lib/parseJsonBody.js';
import sendJson from './_lib/sendJson.js';

export default async function handler(req, res) {
  if (!checkFetchMetadata(req, res)) {
    return sendJson(res, 403, { error: 'Origem da requisição não permitida.' });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const parsed = await parseJsonBody(req);
  if (!parsed.ok) {
    return sendJson(res, 400, { error: parsed.error });
  }

  const { endpoint } = parsed.data;
  if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) {
    return sendJson(res, 400, { error: 'Endereço de inscrição inválido.' });
  }

  let redis;
  try {
    redis = getRedisClient();
  } catch {
    return sendJson(res, 503, { error: 'Banco de dados temporariamente indisponível.' });
  }

  const subId = hashValue(endpoint);
  const subIndexKey = `sub:${subId}`;
  const unitKey = await redis.get(subIndexKey);

  if (unitKey) {
    const hashKey = `unit:${unitKey}`;
    await redis.hdel(hashKey, subId);
    const remaining = await redis.hlen(hashKey);
    if (remaining === 0) {
      await redis.srem('registered_units', unitKey);
      await redis.del(`unit_pass:${unitKey}`);
    }
  }
  await redis.del(subIndexKey);

  return sendJson(res, 200, { ok: true });
}
