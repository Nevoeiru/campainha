import { randomBytes } from 'node:crypto';
import checkFetchMetadata from './_lib/checkFetchMetadata.js';
import getChatRole from './_lib/getChatRole.js';
import getRedisClient from './_lib/getRedisClient.js';
import parseJsonBody from './_lib/parseJsonBody.js';
import sanitizeMessage from './_lib/sanitizeMessage.js';
import sendJson from './_lib/sendJson.js';

const RING_ID_PATTERN = /^[a-f0-9]{32}$/;
const CHAT_TTL_SECONDS = 600;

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

  const { ringId, replyToken, replyText } = parsed.data;
  if (typeof ringId !== 'string' || !RING_ID_PATTERN.test(ringId.trim())) {
    return sendJson(res, 400, { error: 'Chamada inválida.' });
  }

  const cleanReply = sanitizeMessage(replyText, 120);
  if (!cleanReply) {
    return sendJson(res, 400, { error: 'Digite ou escolha uma resposta.' });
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
    return sendJson(res, 410, { error: 'Esta chamada já expirou.' });
  }

  const ring = typeof rawRing === 'string' ? JSON.parse(rawRing) : rawRing;
  if (getChatRole(ring, replyToken) !== 'resident') {
    return sendJson(res, 403, { error: 'Sem permissão para responder esta chamada.' });
  }

  const now = Date.now();
  const chatMessage = {
    id: randomBytes(6).toString('hex'),
    sender: 'resident',
    text: cleanReply,
    createdAt: now,
  };

  const updated = {
    ...ring,
    status: 'active',
    replyText: cleanReply,
    repliedAt: now,
  };

  await redis.set(ringKey, JSON.stringify(updated), { ex: CHAT_TTL_SECONDS });
  await redis.rpush(chatKey, JSON.stringify(chatMessage));
  await redis.expire(chatKey, CHAT_TTL_SECONDS);

  return sendJson(res, 200, {
    ok: true,
    status: 'active',
    replyText: cleanReply,
    message: chatMessage,
  });
}
