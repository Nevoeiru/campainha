const MAX_BODY_BYTES = 8192;

export default async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    const serialized = JSON.stringify(req.body);
    if (serialized.length > MAX_BODY_BYTES) {
      return { ok: false, error: 'Requisição muito grande.' };
    }
    return { ok: true, data: req.body };
  }

  if (typeof req.body === 'string') {
    if (req.body.length > MAX_BODY_BYTES) {
      return { ok: false, error: 'Requisição muito grande.' };
    }
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object'
        ? { ok: true, data: parsed }
        : { ok: false, error: 'Formato JSON inválido.' };
    } catch {
      return { ok: false, error: 'Formato JSON inválido.' };
    }
  }

  const chunks = [];
  let total = 0;

  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      return { ok: false, error: 'Requisição muito grande.' };
    }
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return { ok: true, data: {} };
  }

  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return parsed && typeof parsed === 'object'
      ? { ok: true, data: parsed }
      : { ok: false, error: 'Formato JSON inválido.' };
  } catch {
    return { ok: false, error: 'Formato JSON inválido.' };
  }
}
