import { randomBytes } from 'node:crypto';
import checkFetchMetadata from './_lib/checkFetchMetadata.js';
import checkGeofence from './_lib/checkGeofence.js';
import checkRateLimit from './_lib/checkRateLimit.js';
import configureWebPush from './_lib/configureWebPush.js';
import getClientIp from './_lib/getClientIp.js';
import getRedisClient from './_lib/getRedisClient.js';
import hashValue from './_lib/hashValue.js';
import parseJsonBody from './_lib/parseJsonBody.js';
import sanitizeMessage from './_lib/sanitizeMessage.js';
import sendJson from './_lib/sendJson.js';
import validateUnit from './_lib/validateUnit.js';
import verifySecretEqual from './_lib/verifySecretEqual.js';

const RING_TTL_SECONDS = 180;
const IP_COOLDOWN_SECONDS = 30;
const IP_HOURLY_LIMIT = 12;
const IP_HOURLY_WINDOW_SECONDS = 3600;
const UNIT_COOLDOWN_SECONDS = 30;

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

  const { block, apartment, message, qrToken, location } = parsed.data;

  const expectedQrToken = process.env.PORTARIA_QR_TOKEN;
  if (expectedQrToken && !verifySecretEqual(String(qrToken ?? '').trim(), expectedQrToken)) {
    return sendJson(res, 403, { error: 'Escaneie o QR Code da portaria para tocar a campainha.' });
  }

  const unitResult = validateUnit(block, apartment);
  if (!unitResult.valid) {
    return sendJson(res, 400, { error: unitResult.error });
  }

  const geoResult = checkGeofence(location);
  if (!geoResult.allowed) {
    return sendJson(res, 403, { error: geoResult.error });
  }

  let redis;
  let webpush;
  try {
    redis = getRedisClient();
    webpush = configureWebPush();
  } catch {
    return sendJson(res, 503, { error: 'Serviço temporariamente indisponível.' });
  }

  const ipHash = hashValue(getClientIp(req), process.env.IP_HASH_SALT || '');
  const ipCool = await checkRateLimit(
    redis,
    `rl:ring:ip:cool:${ipHash}`,
    1,
    IP_COOLDOWN_SECONDS
  );
  if (!ipCool.allowed) {
    return sendJson(res, 429, {
      error: `Aguarde ${ipCool.retryAfter}s antes de tocar novamente.`,
      retryAfter: ipCool.retryAfter,
    });
  }

  const ipHourly = await checkRateLimit(
    redis,
    `rl:ring:ip:hour:${ipHash}`,
    IP_HOURLY_LIMIT,
    IP_HOURLY_WINDOW_SECONDS
  );
  if (!ipHourly.allowed) {
    return sendJson(res, 429, {
      error: 'Limite de toques atingido. Tente novamente mais tarde.',
      retryAfter: ipHourly.retryAfter,
    });
  }

  const unitCool = await checkRateLimit(
    redis,
    `rl:ring:unit:${unitResult.unitKey}`,
    1,
    UNIT_COOLDOWN_SECONDS
  );
  if (!unitCool.allowed) {
    return sendJson(res, 429, {
      error: `Este apartamento foi chamado recentemente. Aguarde ${unitCool.retryAfter}s.`,
      retryAfter: unitCool.retryAfter,
    });
  }

  const cleanMessage = sanitizeMessage(message, 160);
  const ringId = randomBytes(16).toString('hex');
  const replyToken = randomBytes(32).toString('base64url');
  const replyTokenHash = hashValue(replyToken);

  const ringRecord = {
    status: 'waiting',
    replyText: null,
    replyTokenHash,
    unitLabel: `${unitResult.blockLabel} - Apto ${unitResult.apartment}`,
    createdAt: Date.now(),
  };

  await redis.set(`ring:${ringId}`, JSON.stringify(ringRecord), { ex: RING_TTL_SECONDS });

  const unitHashKey = `unit:${unitResult.unitKey}`;
  const storedSubscriptions = (await redis.hgetall(unitHashKey)) || {};
  const entries = Object.entries(storedSubscriptions);

  if (entries.length > 0) {
    const pushPayload = JSON.stringify({
      title: `Campainha — ${unitResult.blockLabel}, Apto ${unitResult.apartment}`,
      body: cleanMessage || 'Alguém está chamando na portaria.',
      url: `/imaculadaconceicao/responder?id=${ringId}&t=${encodeURIComponent(replyToken)}`,
      ringId,
      replyToken,
    });

    await Promise.allSettled(
      entries.map(async ([subId, rawSub]) => {
        let subscription;
        try {
          subscription = typeof rawSub === 'string' ? JSON.parse(rawSub) : rawSub;
        } catch {
          await redis.hdel(unitHashKey, subId);
          return;
        }

        try {
          await webpush.sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys,
            },
            pushPayload,
            { TTL: RING_TTL_SECONDS }
          );
        } catch (err) {
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            await redis.hdel(unitHashKey, subId);
            await redis.del(`sub:${subId}`);
          }
        }
      })
    );
  }

  // Always return a generic success payload to avoid unit enumeration
  return sendJson(res, 200, {
    ok: true,
    ringId,
    expiresIn: RING_TTL_SECONDS,
  });
}
