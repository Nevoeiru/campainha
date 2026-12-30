export default async function fetchChatMessages(ringId, token) {
  const url = `/api/chat-messages?id=${encodeURIComponent(ringId)}&t=${encodeURIComponent(token)}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Erro ao carregar mensagens.');
  }

  return data;
}
