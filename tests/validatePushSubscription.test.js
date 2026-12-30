import assert from 'node:assert/strict';
import test from 'node:test';
import validatePushSubscription from '../api/_lib/validatePushSubscription.js';

const VALID_KEYS = {
  p256dh: 'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM',
  auth: 'tBHItJI5svbpez7KI4CCXg',
};

test('accepts official FCM, Apple, Mozilla, and Windows push endpoints', () => {
  const endpoints = [
    'https://fcm.googleapis.com/fcm/send/abc123',
    'https://web.push.apple.com/QAbc123',
    'https://updates.push.services.mozilla.com/wpush/v2/abc',
    'https://wns2-bl2p.notify.windows.com/w/?token=abc',
  ];

  for (const endpoint of endpoints) {
    const result = validatePushSubscription({ endpoint, keys: VALID_KEYS });
    assert.equal(result.valid, true, `Expected ${endpoint} to be valid`);
  }
});

test('blocks non-HTTPS and untrusted hosts (SSRF protection)', () => {
  const blocked = [
    'http://fcm.googleapis.com/fcm/send/abc',
    'https://evil.example.com/push',
    'https://127.0.0.1/internal',
    'https://fcm.googleapis.com.attacker.com/send',
    'https://fcm.googleapis.com:8443/fcm/send/abc',
  ];

  for (const endpoint of blocked) {
    const result = validatePushSubscription({ endpoint, keys: VALID_KEYS });
    assert.equal(result.valid, false, `Expected ${endpoint} to be rejected`);
  }
});

test('rejects missing or short encryption keys', () => {
  const result = validatePushSubscription({
    endpoint: 'https://fcm.googleapis.com/fcm/send/abc123',
    keys: { p256dh: 'short', auth: '123' },
  });
  assert.equal(result.valid, false);
});
