export default async function resetAdminUnit(adminCode, block, apartment) {
  const response = await fetch('/api/admin-units', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Code': adminCode,
    },
    body: JSON.stringify({ action: 'reset', block, apartment }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível resetar o apartamento.');
  }

  return data;
}
