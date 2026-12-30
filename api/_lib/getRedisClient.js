import { Redis } from '@upstash/redis';

let cachedClient = null;

export default function getRedisClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    throw new Error('Configuração do Redis ausente no servidor.');
  }

  cachedClient = new Redis({ url, token });
  return cachedClient;
}
