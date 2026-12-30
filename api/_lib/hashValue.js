import { createHash } from 'node:crypto';

export default function hashValue(value, salt = '') {
  return createHash('sha256')
    .update(`${salt}:${String(value ?? '')}`, 'utf8')
    .digest('hex');
}
