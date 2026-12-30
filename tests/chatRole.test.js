import assert from 'node:assert/strict';
import test from 'node:test';
import getChatRole from '../api/_lib/getChatRole.js';
import hashValue from '../api/_lib/hashValue.js';

test('getChatRole distinguishes visitor and resident tokens and rejects invalid tokens', () => {
  const visitorToken = 'visitor_token_1234567890';
  const residentToken = 'resident_token_0987654321';
  const ring = {
    visitorTokenHash: hashValue(visitorToken),
    residentTokenHash: hashValue(residentToken),
  };

  assert.equal(getChatRole(ring, visitorToken), 'visitor');
  assert.equal(getChatRole(ring, residentToken), 'resident');
  assert.equal(getChatRole(ring, 'wrong_token_1234567890'), null);
  assert.equal(getChatRole(ring, ''), null);
  assert.equal(getChatRole(null, visitorToken), null);
});
