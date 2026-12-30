import webpush from 'web-push';

let configured = false;

export default function configureWebPush() {
  if (configured) {
    return webpush;
  }

  const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || 'mailto:contato@exemplo.com';

  if (!publicKey || !privateKey) {
    throw new Error('Chaves VAPID não configuradas no servidor.');
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
  return webpush;
}
