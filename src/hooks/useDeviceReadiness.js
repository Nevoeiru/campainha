import { useCallback, useEffect, useState } from 'react';
import detectDeviceEnvironment from '../utils/detectDeviceEnvironment.js';

export default function useDeviceReadiness() {
  const [env] = useState(() => detectDeviceEnvironment());
  const [permission, setPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [swReady, setSwReady] = useState(false);
  const [isStandalone, setIsStandalone] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia?.('(display-mode: standalone)').matches === true ||
        window.navigator.standalone === true
      : false
  );
  const [installPrompt, setInstallPrompt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    let permissionStatus = null;
    const syncSw = () => {
      if (!('serviceWorker' in navigator)) {
        return;
      }
      navigator.serviceWorker
        .getRegistration('/sw.js')
        .then((registration) => {
          setSwReady(Boolean(registration));
        })
        .catch(() => {
          setSwReady(false);
        });
    };

    syncSw();

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'notifications' })
        .then((status) => {
          permissionStatus = status;
          setPermission(status.state === 'prompt' ? 'default' : status.state);
          status.onchange = () => {
            setPermission(status.state === 'prompt' ? 'default' : status.state);
          };
        })
        .catch(() => {
          // Ignore browsers without notifications permission query
        });
    }

    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsStandalone(true);
      setFeedback({ variant: 'success', message: 'Atalho adicionado à tela inicial!' });
    };

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayChange = () => {
      setIsStandalone(mediaQuery.matches || window.navigator.standalone === true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery?.addEventListener('change', handleDisplayChange);

    return () => {
      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery?.removeEventListener('change', handleDisplayChange);
    };
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setFeedback({ variant: 'error', message: 'Este navegador não suporta notificações.' });
      return false;
    }

    setBusy(true);
    setFeedback({ variant: '', message: '' });
    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === 'granted') {
        if ('serviceWorker' in navigator) {
          await navigator.serviceWorker.register('/sw.js', { scope: '/' });
          setSwReady(true);
        }
        setFeedback({
          variant: 'success',
          message: 'Permissão concedida! Agora conclua o cadastro do apartamento abaixo.',
        });
        return true;
      }

      setFeedback({
        variant: 'error',
        message: 'Permissão negada. Libere as notificações no ícone da barra de endereço.',
      });
      return false;
    } catch {
      setFeedback({ variant: 'error', message: 'Não foi possível solicitar a permissão agora.' });
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const promptInstallPwa = useCallback(async () => {
    if (!installPrompt) {
      return false;
    }
    setBusy(true);
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        setInstallPrompt(null);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      setBusy(false);
    }
  }, [installPrompt]);

  const sendTestNotification = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setFeedback({ variant: 'error', message: 'Notificações não suportadas neste navegador.' });
      return false;
    }

    setBusy(true);
    setFeedback({ variant: '', message: '' });
    try {
      if (Notification.permission !== 'granted') {
        setFeedback({ variant: 'error', message: 'Permita as notificações antes de testar.' });
        return false;
      }

      if ('serviceWorker' in navigator) {
        const registration =
          (await navigator.serviceWorker.getRegistration('/sw.js')) ||
          (await navigator.serviceWorker.register('/sw.js', { scope: '/' }));
        await navigator.serviceWorker.ready;
        await registration.showNotification('Teste da Campainha', {
          body: 'Se você viu este aviso, este dispositivo está pronto para receber a campainha!',
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
          tag: 'campainha-teste',
          renotify: true,
        });
        setSwReady(true);
      } else {
        new Notification('Teste da Campainha', {
          body: 'Este dispositivo está pronto para receber notificações.',
          icon: '/icons/icon-192.png',
        });
      }

      setFeedback({
        variant: 'info',
        message: 'Teste enviado! Se o banner não apareceu, confira o modo Não Perturbe do sistema.',
      });
      return true;
    } catch {
      setFeedback({
        variant: 'error',
        message: 'Não foi possível exibir o teste. Verifique as permissões do navegador.',
      });
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    env,
    permission,
    swReady,
    isStandalone,
    canInstallPwa: Boolean(installPrompt),
    busy,
    feedback,
    requestPermission,
    promptInstallPwa,
    sendTestNotification,
  };
}
