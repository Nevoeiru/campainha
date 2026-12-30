function getSenderId() {
  const key = 'campainha_sender_id';
  try {
    let existing = window.sessionStorage.getItem(key);
    if (!existing) {
      const randomPart = Array.from(crypto.getRandomValues(new Uint8Array(6)))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
      existing = `s_${randomPart}`;
      window.sessionStorage.setItem(key, existing);
    }
    return existing;
  } catch {
    return 's_default';
  }
}

export default async function sendChatMessage({ ringId, token, text }) {
  const response = await fetch('/api/chat-messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Chat-Token': token,
    },
    body: JSON.stringify({ ringId, text, senderId: getSenderId() }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível enviar a mensagem.');
  }

  return data;
}
