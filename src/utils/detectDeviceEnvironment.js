export default function detectDeviceEnvironment(
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '',
  platform = typeof navigator !== 'undefined' ? navigator.platform : '',
  maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0
) {
  const ua = String(userAgent || '');
  const plat = String(platform || '');

  const isIos =
    /iPad|iPhone|iPod/.test(ua) || (plat === 'MacIntel' && maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);

  let os = 'other';
  if (isIos) {
    os = 'ios';
  } else if (isAndroid) {
    os = 'android';
  } else if (/Windows/i.test(ua)) {
    os = 'windows';
  } else if (/Mac OS X|Macintosh/i.test(ua)) {
    os = 'macos';
  } else if (/Linux/i.test(ua)) {
    os = 'linux';
  }

  let browser = 'other';
  if (/Edg\//i.test(ua)) {
    browser = 'edge';
  } else if (/Firefox\//i.test(ua)) {
    browser = 'firefox';
  } else if (/Chrome\//i.test(ua) && !/OPR\//i.test(ua)) {
    browser = 'chrome';
  } else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) {
    browser = 'safari';
  }

  const isDesktop = os === 'windows' || os === 'macos' || os === 'linux';
  let backgroundSettingsUrl = '';
  if (isDesktop && browser === 'edge') {
    backgroundSettingsUrl = 'edge://settings/system';
  } else if (isDesktop && browser === 'chrome') {
    backgroundSettingsUrl = 'chrome://settings/system';
  }

  return {
    os,
    browser,
    isDesktop,
    backgroundSettingsUrl,
  };
}
