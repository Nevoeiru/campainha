export default async function fetchRingStatus(ringId) {
  const response = await fetch(`/api/ring-status?id=${encodeURIComponent(ringId)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Erro ao verificar resposta.');
  }

  return data;
}
