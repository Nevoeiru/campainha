export default async function ringDoorbell(payload) {
  const response = await fetch('/api/ring', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível tocar a campainha agora.');
  }

  return data;
}
