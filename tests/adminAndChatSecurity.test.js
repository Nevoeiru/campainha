import assert from 'node:assert/strict';
import test from 'node:test';
import getChatRole from '../api/_lib/getChatRole.js';
import hashValue from '../api/_lib/hashValue.js';
import validateUnit from '../api/_lib/validateUnit.js';
import verifySecretEqual from '../api/_lib/verifySecretEqual.js';

test('admin code check rejects invalid values and accepts exact match', () => {
  assert.equal(verifySecretEqual('SINDICO-ABC123', 'SINDICO-ABC123'), true);
  assert.equal(verifySecretEqual('SINDICO-ABC124', 'SINDICO-ABC123'), false);
  assert.equal(verifySecretEqual('', 'SINDICO-ABC123'), false);
});

test('chat token check works with header-provided tokens and rejects tampered ones', () => {
  const ring = {
    visitorTokenHash: hashValue('v_token_secure_1234567890'),
    residentTokenHash: hashValue('r_token_secure_0987654321'),
  };

  assert.equal(getChatRole(ring, 'v_token_secure_1234567890'), 'visitor');
  assert.equal(getChatRole(ring, 'r_token_secure_0987654321'), 'resident');
  assert.equal(getChatRole(ring, 'v_token_secure_tampered00'), null);
});

test('admin reset unit validation normalizes apartment code', () => {
  const result = validateUnit('A', ' 302b ');
  assert.equal(result.valid, true);
  assert.equal(result.unitKey, 'A:302B');
});
