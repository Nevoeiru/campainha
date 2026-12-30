import { randomBytes } from 'node:crypto';
import checkFetchMetadata from './_lib/checkFetchMetadata.js';
import checkRateLimit from './_lib/checkRateLimit.js';
import getChatRole from './_lib/getChatRole.js';
import getRedisClient from './_lib/getRedisClient.js';
import parseJsonBody from './_lib/parseJsonBody.js';
import sanitizeMessage from './_lib/sanitizeMessage.js';
import sendJson from './_lib/sendJson.js';

const RING_ID_PATTERN = /^[a-f0-9]{32}$/;
const SENDER_ID_PATTERN = /^[a-zA-Z0-9_-]{4,24}$/;
const MAX_MESSAGES_PER_CHAT = 40;
const MAX_LIFETIME_MS = 15 * 60 * 1000;
const RATE_LIMIT_MESSAGES = 12;
const RATE_LIMIT_WINDOW_SECONDS = 30;

function parseMessageEntry(entry) {
  if (!entry) {
    return null;
  }
  if (typeof entry === 'string') {
    try {
      return JSON.parse(entry);
    } catch {
      return null;
    }
  }
  return entry;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const ringId = typeof req.query?.id === 'string' ? req.query.id.trim() : '';
    const token = String(req.headers['x-chat-token'] || req.query?.t || '').trim();

    if (!RING_ID_PATTERN.test(ringId) || token.length < 16) {
      return sendJson(res, 400, { error: 'Parâmetros inválidos.' });
    }

    let redis;
    try {
      redis = getRedisClient();
    } catch {
      return sendJson(res, 503, { error: 'Serviço temporariamente indisponível.' });
    }

    const rawRing = await redis.get(`ring:${ringId}`);
    if (!rawRing) {
      return sendJson(res, 200, { status: 'expired', messages: [] });
    }

    const ring = typeof rawRing === 'string' ? JSON.parse(rawRing) : rawRing;
    const role = getChatRole(ring, token);
    if (!role) {
      return sendJson(res, 403, { error: 'Acesso não autorizado para esta conversa.' });
    }

    const rawMessages = (await redis.lrange(`chat:${ringId}`, 0, MAX_MESSAGES_PER_CHAT)) || [];
    const messages = rawMessages.map(parseMessageEntry).filter(Boolean);

    return sendJson(res, 200, {
      status: ring.status === 'active' || ring.status === 'replied' ? 'active' : 'waiting',
      unitLabel: ring.unitLabel || 'Portaria',
      mode: ring.mode || 'unit',
      role,
      messages,
      expiresAt: ring.expiresAt || ring.createdAt + 600000,
    });
  }

  if (req.method === 'POST') {
    if (!checkFetchMetadata(req, res)) {
      return sendJson(res, 403, { error: 'Origem da requisição não permitida.' });
    }

    const parsed = await parseJsonBody(req);
    if (!parsed.ok) {
      return sendJson(res, 400, { error: parsed.error });
    }

    const { ringId, text, senderId } = parsed.data;
    const token = String(req.headers['x-chat-token'] || parsed.data.token || '').trim();
    if (typeof ringId !== 'string' || !RING_ID_PATTERN.test(ringId.trim())) {
      return sendJson(res, 400, { error: 'Conversa inválida.' });
    }

    const cleanText = sanitizeMessage(text, 240);
    if (!cleanText) {
      return sendJson(res, 400, { error: 'Digite uma mensagem antes de enviar.' });
    }

    let redis;
    try {
      redis = getRedisClient();
    } catch {
      return sendJson(res, 503, { error: 'Serviço temporariamente indisponível.' });
    }

    const cleanId = ringId.trim();
    const ringKey = `ring:${cleanId}`;
    const chatKey = `chat:${cleanId}`;

    const rawRing = await redis.get(ringKey);
    if (!rawRing) {
      return sendJson(res, 410, { error: 'Esta conversa já expirou.' });
    }

    const ring = typeof rawRing === 'string' ? JSON.parse(rawRing) : rawRing;
    const role = getChatRole(ring, token);
    if (!role) {
      return sendJson(res, 403, { error: 'Sem permissão para enviar mensagens nesta conversa.' });
    }

    const rl = await checkRateLimit(
      redis,
      `rl:chat:${cleanId}:${role}`,
      RATE_LIMIT_MESSAGES,
      RATE_LIMIT_WINDOW_SECONDS
    );
    if (!rl.allowed) {
      return sendJson(res, 429, {
        error: `Muitas mensagens seguidas. Aguarde ${rl.retryAfter}s.`,
      });
    }

    const count = await redis.llen(chatKey);
    if (count >= MAX_MESSAGES_PER_CHAT) {
      return sendJson(res, 429, {
        error: 'Limite de mensagens atingido para esta chamada.',
      });
    }

    const residentAliases = { ...(ring.residentAliases || {}) };
    let senderTag = null;
    if (role === 'resident' && ring.mode === 'broadcast') {
      const safeSenderId =
        typeof senderId === 'string' && SENDER_ID_PATTERN.test(senderId.trim())
          ? senderId.trim()
          : 'default';
      if (!residentAliases[safeSenderId]) {
        const nextNumber = Object.keys(residentAliases).length + 1;
        residentAliases[safeSenderId] = `Morador ${nextNumber}`;
      }
      senderTag = residentAliases[safeSenderId];
    }

    const now = Date.now();
    const remainingLifetimeMs = Math.max(60000, ring.createdAt + MAX_LIFETIME_MS - now);
    const nextTtlSeconds = Math.min(600, Math.floor(remainingLifetimeMs / 1000));
    const nextExpiresAt = now + nextTtlSeconds * 1000;

    const newMessage = {
      id: randomBytes(6).toString('hex'),
      sender: role,
      ...(senderTag ? { senderTag } : {}),
      text: cleanText,
      createdAt: now,
    };

    const updatedRing = {
      ...ring,
      status: role === 'resident' ? 'active' : ring.status,
      replyText: role === 'resident' ? cleanText : ring.replyText,
      residentAliases,
      expiresAt: nextExpiresAt,
    };

    await redis.rpush(chatKey, JSON.stringify(newMessage));
    await redis.expire(chatKey, nextTtlSeconds);
    await redis.set(ringKey, JSON.stringify(updatedRing), { ex: nextTtlSeconds });

    return sendJson(res, 200, {
      ok: true,
      message: newMessage,
      status: updatedRing.status,
      expiresAt: nextExpiresAt,
    });
  }

  return sendJson(res, 405, { error: 'Método não permitido.' });
}
