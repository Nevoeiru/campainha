import { createHash, timingSafeEqual } from 'node:crypto';

export default function verifySecretEqual(candidate, expected) {
  if (typeof candidate !== 'string' || typeof expected !== 'string') {
    return false;
  }
  if (!candidate || !expected) {
    return false;
  }

  const hashA = createHash('sha256').update(candidate, 'utf8').digest();
  const hashB = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(hashA, hashB);
}
