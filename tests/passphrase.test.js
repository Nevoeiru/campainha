import assert from 'node:assert/strict';
import test from 'node:test';
import hashPassphrase from '../api/_lib/hashPassphrase.js';
import verifyPassphrase from '../api/_lib/verifyPassphrase.js';

test('hashPassphrase uses unique salts and verifyPassphrase validates correctly', () => {
  const hashA = hashPassphrase('minha-palavra-123');
  const hashB = hashPassphrase('minha-palavra-123');

  assert.notEqual(hashA, hashB);
  assert.equal(verifyPassphrase('minha-palavra-123', hashA), true);
  assert.equal(verifyPassphrase('minha-palavra-123', hashB), true);
  assert.equal(verifyPassphrase('outra-palavra', hashA), false);
  assert.equal(verifyPassphrase('', hashA), false);
  assert.equal(verifyPassphrase('minha-palavra-123', ''), false);
  assert.equal(verifyPassphrase('minha-palavra-123', 'sem-separador'), false);
});
