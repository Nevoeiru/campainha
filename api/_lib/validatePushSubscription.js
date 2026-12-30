const ALLOWED_EXACT_HOSTS = new Set([
  'fcm.googleapis.com',
  'android.googleapis.com',
  'web.push.apple.com',
  'updates.push.services.mozilla.com',
  'updates-autopush.stage.mozaws.net',
]);

const ALLOWED_HOST_SUFFIXES = ['.notify.windows.com', '.push.apple.com'];

const MAX_ENDPOINT_LENGTH = 2048;
const MAX_KEY_LENGTH = 512;

export default function validatePushSubscription(subscription) {
  if (!subscription || typeof subscription !== 'object') {
    return { valid: false, error: 'Inscrição push inválida.' };
  }

  const { endpoint, keys } = subscription;
  if (typeof endpoint !== 'string' || endpoint.length === 0 || endpoint.length > MAX_ENDPOINT_LENGTH) {
    return { valid: false, error: 'Endereço push inválido.' };
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(endpoint);
  } catch {
    return { valid: false, error: 'URL de inscrição push inválida.' };
  }

  if (parsedUrl.protocol !== 'https:' || parsedUrl.port) {
    return { valid: false, error: 'Endereço push deve usar HTTPS padrão.' };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const isAllowedHost =
    ALLOWED_EXACT_HOSTS.has(hostname) ||
    ALLOWED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix));

  if (!isAllowedHost) {
    return { valid: false, error: 'Servidor de notificações não permitido.' };
  }

  if (!keys || typeof keys !== 'object') {
    return { valid: false, error: 'Chaves de criptografia ausentes.' };
  }

  const { p256dh, auth } = keys;
  if (
    typeof p256dh !== 'string' ||
    p256dh.length < 16 ||
    p256dh.length > MAX_KEY_LENGTH ||
    typeof auth !== 'string' ||
    auth.length < 8 ||
    auth.length > MAX_KEY_LENGTH
  ) {
    return { valid: false, error: 'Chaves de criptografia inválidas.' };
  }

  return {
    valid: true,
    subscription: {
      endpoint,
      keys: {
        p256dh,
        auth,
      },
    },
  };
}
