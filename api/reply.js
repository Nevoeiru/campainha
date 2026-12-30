import checkFetchMetadata from './_lib/checkFetchMetadata.js';
import getRedisClient from './_lib/getRedisClient.js';
import hashValue from './_lib/hashValue.js';
import parseJsonBody from './_lib/parseJsonBody.js';
import sanitizeMessage from './_lib/sanitizeMessage.js';
import sendJson from './_lib/sendJson.js';
import verifySecretEqual from './_lib/verifySecretEqual.js';

const RING_ID_PATTERN = /^[a-f0-9]{32}$/;
const REPLY_TTL_SECONDS = 180;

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

  if (typeof replyToken !== 'string' || replyToken.trim().length < 16) {
    return sendJson(res, 403, { error: 'Token de resposta inválido.' });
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

  const key = `ring:${ringId.trim()}`;
  const rawRing = await redis.get(key);
  if (!rawRing) {
    return sendJson(res, 410, { error: 'Esta chamada já expirou.' });
  }

  const ring = typeof rawRing === 'string' ? JSON.parse(rawRing) : rawRing;
  const candidateHash = hashValue(replyToken.trim());
  if (!verifySecretEqual(candidateHash, ring.replyTokenHash)) {
    return sendJson(res, 403, { error: 'Sem permissão para responder esta chamada.' });
  }

  const updated = {
    ...ring,
    status: 'replied',
    replyText: cleanReply,
    repliedAt: Date.now(),
  };

  await redis.set(key, JSON.stringify(updated), { ex: REPLY_TTL_SECONDS });

  return sendJson(res, 200, {
    ok: true,
    status: 'replied',
    replyText: cleanReply,
  });
}
