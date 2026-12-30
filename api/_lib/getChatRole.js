import hashValue from './hashValue.js';
import verifySecretEqual from './verifySecretEqual.js';

export default function getChatRole(ring, token) {
  if (!ring || typeof token !== 'string' || token.trim().length < 16) {
    return null;
  }

  const candidateHash = hashValue(token.trim());

  if (ring.visitorTokenHash && verifySecretEqual(candidateHash, ring.visitorTokenHash)) {
    return 'visitor';
  }

  const residentHash = ring.residentTokenHash || ring.replyTokenHash;
  if (residentHash && verifySecretEqual(candidateHash, residentHash)) {
    return 'resident';
  }

  return null;
}
