import checkFetchMetadata from './_lib/checkFetchMetadata.js';
import checkRateLimit from './_lib/checkRateLimit.js';
import getBuildingConfig from './_lib/getBuildingConfig.js';
import getClientIp from './_lib/getClientIp.js';
import getRedisClient from './_lib/getRedisClient.js';
import hashValue from './_lib/hashValue.js';
import parseJsonBody from './_lib/parseJsonBody.js';
import sendJson from './_lib/sendJson.js';
import validateUnit from './_lib/validateUnit.js';
import verifySecretEqual from './_lib/verifySecretEqual.js';

const MAX_FAILED_ATTEMPTS = 5;
const FAILED_WINDOW_SECONDS = 900;

export default async function handler(req, res) {
  if (!checkFetchMetadata(req, res)) {
    return sendJson(res, 403, { error: 'Origem da requisição não permitida.' });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const expectedAdminCode = process.env.ADMIN_ACCESS_CODE;
  if (!expectedAdminCode) {
    return sendJson(res, 503, {
      error: 'Senha de administração (ADMIN_ACCESS_CODE) não configurada na Vercel.',
    });
  }

  const parsed = await parseJsonBody(req);
  if (!parsed.ok) {
    return sendJson(res, 400, { error: parsed.error });
  }

  const providedCode = String(
    req.headers['x-admin-code'] || parsed.data.adminCode || ''
  ).trim();
  const action = parsed.data.action || 'list';

  let redis;
  try {
    redis = getRedisClient();
  } catch {
    return sendJson(res, 503, { error: 'Banco de dados temporariamente indisponível.' });
  }

  const ipHash = hashValue(getClientIp(req), process.env.IP_HASH_SALT || '');
  const failedKey = `rl:admin:ip:${ipHash}`;
  const existingFailures = Number(await redis.get(failedKey)) || 0;
  if (existingFailures >= MAX_FAILED_ATTEMPTS) {
    return sendJson(res, 429, {
      error: 'Muitas tentativas incorretas. Aguarde 15 minutos e tente novamente.',
    });
  }

  if (!verifySecretEqual(providedCode, expectedAdminCode)) {
    await checkRateLimit(redis, failedKey, MAX_FAILED_ATTEMPTS, FAILED_WINDOW_SECONDS);
    return sendJson(res, 401, { error: 'Senha de administração incorreta.' });
  }

  await redis.del(failedKey);

  if (action === 'reset') {
    const unitResult = validateUnit(parsed.data.block, parsed.data.apartment);
    if (!unitResult.valid) {
      return sendJson(res, 400, { error: unitResult.error });
    }

    const hashKey = `unit:${unitResult.unitKey}`;
    const subIds = (await redis.hkeys(hashKey)) || [];
    await Promise.all(subIds.map((subId) => redis.del(`sub:${subId}`)));
    await redis.del(hashKey);
    await redis.del(`unit_pass:${unitResult.unitKey}`);
    await redis.srem('registered_units', unitResult.unitKey);

    return sendJson(res, 200, {
      ok: true,
      resetUnitKey: unitResult.unitKey,
    });
  }

  if (action === 'list') {
    const { blocks } = getBuildingConfig();
    const blockMap = new Map(blocks.map((block) => [block.id, block.label]));
    const unitKeys = (await redis.smembers('registered_units')) || [];

    const units = await Promise.all(
      unitKeys
        .filter((key) => typeof key === 'string' && key.includes(':'))
        .map(async (unitKey) => {
          const sepIndex = unitKey.indexOf(':');
          const block = unitKey.slice(0, sepIndex);
          const apartment = unitKey.slice(sepIndex + 1);
          const deviceCount = Number(await redis.hlen(`unit:${unitKey}`)) || 0;

          return {
            unitKey,
            block,
            blockLabel: blockMap.get(block) || `Bloco ${block}`,
            apartment,
            deviceCount,
          };
        })
    );

    units.sort((a, b) => {
      const byBlock = a.blockLabel.localeCompare(b.blockLabel, 'pt-BR', { numeric: true });
      if (byBlock !== 0) {
        return byBlock;
      }
      return a.apartment.localeCompare(b.apartment, 'pt-BR', { numeric: true });
    });

    const requireLocation = Boolean(
      process.env.BUILDING_LAT &&
        process.env.BUILDING_LNG &&
        Number.isFinite(Number(process.env.BUILDING_LAT)) &&
        Number.isFinite(Number(process.env.BUILDING_LNG))
    );
    const requireQrToken = Boolean(process.env.PORTARIA_QR_TOKEN);

    return sendJson(res, 200, {
      ok: true,
      units,
      requireLocation,
      requireQrToken,
    });
  }

  return sendJson(res, 400, { error: 'Ação inválida.' });
}
