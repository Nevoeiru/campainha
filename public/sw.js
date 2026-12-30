const QUICK_ACTION_MESSAGES = {
  coming: 'Já estou indo',
  neighbor: 'Um vizinho irá receber',
};

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { body: event.data.text() };
    }
  }

  const title = payload.title || 'Campainha tocando';
  const body = payload.body || 'Alguém está chamando na portaria.';
  const url = payload.url || '/imaculadaconceicao/responder';
  const ringId = payload.ringId || '';
  const replyToken = payload.replyToken || '';

  const options = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: ringId ? `campainha-${ringId}` : 'campainha-geral',
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200, 100, 250],
    data: { url, ringId, replyToken },
    actions: [
      { action: 'coming', title: 'Já estou indo' },
      { action: 'neighbor', title: 'Um vizinho irá receber' },
    ],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

async function openReplyPage(targetPath) {
  const safePath = targetPath && targetPath.startsWith('/') ? targetPath : '/imaculadaconceicao/responder';
  const targetUrl = new URL(safePath, self.location.origin).href;
  const windowClients = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });

  for (const client of windowClients) {
    if ('focus' in client && client.url.startsWith(self.location.origin)) {
      await client.navigate(targetUrl);
      return client.focus();
    }
  }

  return self.clients.openWindow(targetUrl);
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const actionMessage = QUICK_ACTION_MESSAGES[event.action];

  if (actionMessage && data.ringId && data.replyToken) {
    event.waitUntil(
      fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ringId: data.ringId,
          replyToken: data.replyToken,
          replyText: actionMessage,
        }),
      })
        .then((response) => {
          if (!response.ok) {
            return openReplyPage(data.url);
          }
          return self.registration.showNotification('Resposta enviada', {
            body: `Aviso enviado para a portaria: "${actionMessage}"`,
            icon: '/icons/icon-192.png',
            tag: `campainha-reply-${data.ringId}`,
          });
        })
        .catch(() => openReplyPage(data.url))
    );
    return;
  }

  event.waitUntil(openReplyPage(data.url));
});
