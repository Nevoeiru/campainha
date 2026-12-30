export default async function fetchPublicConfig(qrToken = '') {
  const headers = { Accept: 'application/json' };
  if (qrToken) {
    headers['X-Qr-Token'] = qrToken;
  }

  const response = await fetch('/api/config', {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error('Não foi possível carregar as informações do condomínio.');
  }

  return response.json();
}
