export default async function fetchPublicConfig() {
  const response = await fetch('/api/config', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Não foi possível carregar as informações do condomínio.');
  }

  return response.json();
}
