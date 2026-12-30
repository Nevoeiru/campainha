import { scryptSync, timingSafeEqual } from 'node:crypto';

export default function verifyPassphrase(passphrase, storedHash) {
  if (typeof passphrase !== 'string' || typeof storedHash !== 'string') {
    return false;
  }
  if (!passphrase || !storedHash.includes(':')) {
    return false;
  }

  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) {
    return false;
  }

  const expected = Buffer.from(keyHex, 'hex');
  const actual = scryptSync(passphrase, salt, expected.length);
  if (expected.length !== actual.length) {
    return false;
  }

  return timingSafeEqual(actual, expected);
}
