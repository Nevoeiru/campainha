import assert from 'node:assert/strict';
import test from 'node:test';
import detectDeviceEnvironment from '../src/utils/detectDeviceEnvironment.js';

test('detects Windows Chrome with chrome://settings/system shortcut', () => {
  const env = detectDeviceEnvironment(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
    'Win32',
    0
  );
  assert.equal(env.os, 'windows');
  assert.equal(env.browser, 'chrome');
  assert.equal(env.isDesktop, true);
  assert.equal(env.backgroundSettingsUrl, 'chrome://settings/system');
});

test('detects Windows Edge with edge://settings/system shortcut', () => {
  const env = detectDeviceEnvironment(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
    'Win32',
    0
  );
  assert.equal(env.os, 'windows');
  assert.equal(env.browser, 'edge');
  assert.equal(env.backgroundSettingsUrl, 'edge://settings/system');
});

test('detects Android Chrome without desktop background URL', () => {
  const env = detectDeviceEnvironment(
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36',
    'Linux armv8l',
    5
  );
  assert.equal(env.os, 'android');
  assert.equal(env.isDesktop, false);
  assert.equal(env.backgroundSettingsUrl, '');
});

test('detects iPhone Safari and iPadOS desktop UA', () => {
  const iphone = detectDeviceEnvironment(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Version/17.4 Mobile/15E148 Safari/604.1',
    'iPhone',
    5
  );
  assert.equal(iphone.os, 'ios');
  assert.equal(iphone.browser, 'safari');
  assert.equal(iphone.isDesktop, false);

  const ipad = detectDeviceEnvironment(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.4 Safari/605.1.15',
    'MacIntel',
    5
  );
  assert.equal(ipad.os, 'ios');
  assert.equal(ipad.isDesktop, false);
});
