import { useEffect, useState } from 'react';
import detectIosStandalone from '../utils/detectIosStandalone.js';

export default function useIosInstallGuide() {
  const [state, setState] = useState(() => detectIosStandalone());

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    if (!mediaQuery) {
      return undefined;
    }

    const handleChange = () => {
      setState(detectIosStandalone());
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return state;
}
