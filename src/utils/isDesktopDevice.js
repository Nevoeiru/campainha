export default function isDesktopDevice() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const ua = navigator.userAgent || '';
  const isMobileUa = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
  if (isMobileUa) {
    return false;
  }

  const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches === true;
  return hasFinePointer || window.innerWidth >= 768;
}
