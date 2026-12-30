import checkFetchMetadata from './_lib/checkFetchMetadata.js';
import checkRateLimit from './_lib/checkRateLimit.js';
import getClientIp from './_lib/getClientIp.js';
import getRedisClient from './_lib/getRedisClient.js';
import hashValue from './_lib/hashValue.js';
import parseJsonBody from './_lib/parseJsonBody.js';
import sendJson from './_lib/sendJson.js';
import validatePushSubscription from './_lib/validatePushSubscription.js';
import validateUnit from './_lib/validateUnit.js';
import verifySecretEqual from './_lib/verifySecretEqual.js';

const MAX_DEVICES_PER_UNIT = 10;
const MAX_FAILED_CODE_ATTEMPTS = 5;
const FAILED_WINDOW_SECONDS = 900;

export default async function handler(req, res) {
  if (!checkFetchMetadata(req, res)) {
    return sendJson(res, 403, { error: 'Origem da requisição não permitida.' });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const expectedCode = process.env.RESIDENT_ACCESS_CODE;
  if (!expectedCode) {
    return sendJson(res, 503, { error: 'Senha do condomínio ainda não configurada no servidor.' });
  }

  const parsed = await parseJsonBody(req);
  if (!parsed.ok) {
    return sendJson(res, 400, { error: parsed.error });
  }

  const { accessCode, block, apartment, subscription } = parsed.data;
  const ipHash = hashValue(getClientIp(req), process.env.IP_HASH_SALT || '');

  let redis;
  try {
    redis = getRedisClient();
  } catch {
    return sendJson(res, 503, { error: 'Banco de dados temporariamente indisponível.' });
  }

  const failedKey = `rl:sub:ip:${ipHash}`;
  const existingFailures = Number(await redis.get(failedKey)) || 0;
  if (existingFailures >= MAX_FAILED_CODE_ATTEMPTS) {
    return sendJson(res, 429, {
      error: 'Muitas tentativas incorretas. Aguarde 15 minutos e tente novamente.',
    });
  }

  if (!verifySecretEqual(String(accessCode ?? '').trim(), expectedCode)) {
    await checkRateLimit(redis, failedKey, MAX_FAILED_CODE_ATTEMPTS, FAILED_WINDOW_SECONDS);
    return sendJson(res, 401, { error: 'Código do condomínio incorreto.' });
  }

  const unitResult = validateUnit(block, apartment);
  if (!unitResult.valid) {
    return sendJson(res, 400, { error: unitResult.error });
  }

  const subResult = validatePushSubscription(subscription);
  if (!subResult.valid) {
    return sendJson(res, 400, { error: subResult.error });
  }

  const subId = hashValue(subResult.subscription.endpoint);
  const targetHashKey = `unit:${unitResult.unitKey}`;
  const subIndexKey = `sub:${subId}`;

  const previousUnitKey = await redis.get(subIndexKey);
  if (previousUnitKey && previousUnitKey !== unitResult.unitKey) {
    const prevHashKey = `unit:${previousUnitKey}`;
    await redis.hdel(prevHashKey, subId);
    const remainingPrev = await redis.hlen(prevHashKey);
    if (remainingPrev === 0) {
      await redis.srem('registered_units', previousUnitKey);
    }
  }

  const currentCount = await redis.hlen(targetHashKey);
  const alreadyExists = await redis.hexists(targetHashKey, subId);
  if (!alreadyExists && currentCount >= MAX_DEVICES_PER_UNIT) {
    return sendJson(res, 409, {
      error: 'Limite máximo de aparelhos atingido para este apartamento.',
    });
  }

  const record = JSON.stringify({
    ...subResult.subscription,
    createdAt: Date.now(),
  });

  await redis.hset(targetHashKey, { [subId]: record });
  await redis.sadd('registered_units', unitResult.unitKey);
  await redis.set(subIndexKey, unitResult.unitKey);
  await redis.del(failedKey);

  return sendJson(res, 200, {
    ok: true,
    block: unitResult.block,
    blockLabel: unitResult.blockLabel,
    apartment: unitResult.apartment,
  });
}
