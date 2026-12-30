export default async function fetchAdminUnits(adminCode) {
  const response = await fetch('/api/admin-units', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Code': adminCode,
    },
    body: JSON.stringify({ action: 'list' }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível carregar os apartamentos.');
  }

  return data;
}
