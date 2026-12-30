import { randomBytes, scryptSync } from 'node:crypto';

export default function hashPassphrase(passphrase) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(String(passphrase), salt, 32).toString('hex');
  return `${salt}:${derived}`;
}
