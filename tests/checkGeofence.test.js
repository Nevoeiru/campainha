import assert from 'node:assert/strict';
import test from 'node:test';
import checkGeofence from '../api/_lib/checkGeofence.js';

test('allows any ring when geofence env vars are not configured', () => {
  const result = checkGeofence(null, {});
  assert.equal(result.allowed, true);
  assert.equal(result.enabled, false);
});

test('rejects missing location when geofence is enabled', () => {
  const env = { BUILDING_LAT: '-23.55052', BUILDING_LNG: '-46.633308', BUILDING_RADIUS_METERS: '150' };
  const result = checkGeofence(null, env);
  assert.equal(result.allowed, false);
  assert.equal(result.enabled, true);
});

test('allows visitor within building radius', () => {
  const env = { BUILDING_LAT: '-23.55052', BUILDING_LNG: '-46.633308', BUILDING_RADIUS_METERS: '150' };
  const result = checkGeofence({ lat: -23.5508, lng: -46.6333, accuracy: 20 }, env);
  assert.equal(result.allowed, true);
  assert.equal(result.enabled, true);
});

test('blocks visitor far away from building radius', () => {
  const env = { BUILDING_LAT: '-23.55052', BUILDING_LNG: '-46.633308', BUILDING_RADIUS_METERS: '150' };
  const result = checkGeofence({ lat: -23.56, lng: -46.65, accuracy: 15 }, env);
  assert.equal(result.allowed, false);
  assert.equal(result.enabled, true);
});

test('caps accuracy allowance at 80 meters', () => {
  const env = { BUILDING_LAT: '-23.55052', BUILDING_LNG: '-46.633308', BUILDING_RADIUS_METERS: '100' };
  // ~500m away with huge fake accuracy must still be rejected
  const result = checkGeofence({ lat: -23.555, lng: -46.633308, accuracy: 5000 }, env);
  assert.equal(result.allowed, false);
});
