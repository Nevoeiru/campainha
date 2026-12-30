export default async function sendChatMessage({ ringId, token, text }) {
  const response = await fetch('/api/chat-messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ringId, token, text }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível enviar a mensagem.');
  }

  return data;
}
