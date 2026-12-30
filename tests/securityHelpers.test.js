import assert from 'node:assert/strict';
import test from 'node:test';
import sanitizeMessage from '../api/_lib/sanitizeMessage.js';
import validateUnit from '../api/_lib/validateUnit.js';
import verifySecretEqual from '../api/_lib/verifySecretEqual.js';

test('verifySecretEqual matches identical secrets and rejects mismatches or empties', () => {
  assert.equal(verifySecretEqual('segredo-123', 'segredo-123'), true);
  assert.equal(verifySecretEqual('segredo-123', 'segredo-124'), false);
  assert.equal(verifySecretEqual('', ''), false);
  assert.equal(verifySecretEqual('abc', null), false);
});

test('validateUnit accepts any valid apartment number inside configured block', () => {
  const valid = validateUnit('A', '101');
  assert.equal(valid.valid, true);
  assert.equal(valid.unitKey, 'A:101');

  const custom = validateUnit('B', '12b');
  assert.equal(custom.valid, true);
  assert.equal(custom.apartment, '12B');
  assert.equal(custom.unitKey, 'B:12B');

  assert.equal(validateUnit('Z', '101').valid, false);
  assert.equal(validateUnit('A', '').valid, false);
  assert.equal(validateUnit('A', '101!@#').valid, false);
});

test('sanitizeMessage strips control characters, collapses spaces, and trims length', () => {
  const raw = '  Entrega\n\t\u0007do   iFood   ';
  assert.equal(sanitizeMessage(raw, 160), 'Entrega do iFood');
  assert.equal(sanitizeMessage('a'.repeat(200), 50).length, 50);
});
