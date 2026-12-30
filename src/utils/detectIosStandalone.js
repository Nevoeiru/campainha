export default function detectIosStandalone() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { isIos: false, isStandalone: false, needsIosInstall: false };
  }

  const userAgent = navigator.userAgent || '';
  const isIosDevice =
    /iPad|iPhone|iPod/.test(userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    window.navigator.standalone === true;

  return {
    isIos: isIosDevice,
    isStandalone,
    needsIosInstall: isIosDevice && !isStandalone,
  };
}
