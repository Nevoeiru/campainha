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

const CHAT_TTL_SECONDS = 600;
const IP_COOLDOWN_SECONDS = 30;
const IP_HOURLY_LIMIT = 12;
const IP_HOURLY_WINDOW_SECONDS = 3600;
const UNIT_COOLDOWN_SECONDS = 30;
const BROADCAST_COOLDOWN_SECONDS = 60;

async function collectSubscriptionsForUnits(redis, unitKeys) {
  const uniqueSubs = new Map();

  await Promise.all(
    unitKeys.map(async (unitKey) => {
      const hashKey = `unit:${unitKey}`;
      const stored = (await redis.hgetall(hashKey)) || {};
      for (const [subId, rawSub] of Object.entries(stored)) {
        if (!uniqueSubs.has(subId)) {
          uniqueSubs.set(subId, { unitKey, subId, rawSub });
        }
      }
    })
  );

  return Array.from(uniqueSubs.values());
}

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

  const { block, apartment, message, qrToken, location, mode } = parsed.data;
  const ringMode = mode === 'broadcast' ? 'broadcast' : 'unit';

  const expectedQrToken = process.env.PORTARIA_QR_TOKEN;
  if (expectedQrToken && !verifySecretEqual(String(qrToken ?? '').trim(), expectedQrToken)) {
    return sendJson(res, 403, { error: 'Escaneie o QR Code da portaria para tocar a campainha.' });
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

  let unitLabel = '';
  let pushTitle = '';
  let defaultBody = '';
  let targetUnitKeys = [];

  if (ringMode === 'broadcast') {
    const broadcastCool = await checkRateLimit(
      redis,
      'rl:ring:broadcast',
      1,
      BROADCAST_COOLDOWN_SECONDS
    );
    if (!broadcastCool.allowed) {
      return sendJson(res, 429, {
        error: `Um aviso geral foi enviado agora há pouco. Aguarde ${broadcastCool.retryAfter}s.`,
        retryAfter: broadcastCool.retryAfter,
      });
    }

    targetUnitKeys = (await redis.smembers('registered_units')) || [];
    unitLabel = 'Todos os moradores';
    pushTitle = 'Campainha · Aviso geral';
    defaultBody = 'Um visitante não encontrou o apartamento na lista.';
  } else {
    const unitResult = validateUnit(block, apartment);
    if (!unitResult.valid) {
      return sendJson(res, 400, { error: unitResult.error });
    }

    const isRegistered = await redis.sismember('registered_units', unitResult.unitKey);
    if (!isRegistered) {
      return sendJson(res, 400, {
        error: "Apartamento não encontrado na lista de registrados. Use a opção 'Não encontrei'.",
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

    targetUnitKeys = [unitResult.unitKey];
    unitLabel = `${unitResult.blockLabel}, Apto ${unitResult.apartment}`;
    pushTitle = `Campainha · ${unitResult.blockLabel}, ${unitResult.apartment}`;
    defaultBody = 'Alguém está chamando na portaria.';
  }

  const cleanMessage = sanitizeMessage(message, 160);
  const now = Date.now();
  const expiresAt = now + CHAT_TTL_SECONDS * 1000;
  const ringId = randomBytes(16).toString('hex');
  const visitorToken = randomBytes(32).toString('base64url');
  const residentToken = randomBytes(32).toString('base64url');

  const ringRecord = {
    status: 'waiting',
    mode: ringMode,
    unitLabel,
    replyText: null,
    visitorTokenHash: hashValue(visitorToken),
    residentTokenHash: hashValue(residentToken),
    createdAt: now,
    expiresAt,
  };

  const initialMessage = {
    id: 'init',
    sender: 'visitor',
    text: cleanMessage || defaultBody,
    createdAt: now,
  };

  const ringKey = `ring:${ringId}`;
  const chatKey = `chat:${ringId}`;
  await redis.set(ringKey, JSON.stringify(ringRecord), { ex: CHAT_TTL_SECONDS });
  await redis.rpush(chatKey, JSON.stringify(initialMessage));
  await redis.expire(chatKey, CHAT_TTL_SECONDS);

  const targets = await collectSubscriptionsForUnits(redis, targetUnitKeys);

  if (targets.length > 0) {
    const pushPayload = JSON.stringify({
      title: pushTitle,
      body: cleanMessage || defaultBody,
      url: `/imaculadaconceicao/responder?id=${ringId}&t=${encodeURIComponent(residentToken)}`,
      ringId,
      replyToken: residentToken,
    });

    await Promise.allSettled(
      targets.map(async ({ unitKey, subId, rawSub }) => {
        const unitHashKey = `unit:${unitKey}`;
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
            { TTL: CHAT_TTL_SECONDS, urgency: 'high' }
          );
        } catch (err) {
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            await redis.hdel(unitHashKey, subId);
            await redis.del(`sub:${subId}`);
            const remaining = await redis.hlen(unitHashKey);
            if (remaining === 0) {
              await redis.srem('registered_units', unitKey);
              await redis.del(`unit_pass:${unitKey}`);
            }
          }
        }
      })
    );
  }

  return sendJson(res, 200, {
    ok: true,
    ringId,
    visitorToken,
    unitLabel,
    expiresIn: CHAT_TTL_SECONDS,
    expiresAt,
  });
}
