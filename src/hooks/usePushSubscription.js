import { useCallback, useEffect, useState } from 'react';
import subscribeDevice from '../services/subscribeDevice.js';
import unsubscribeDevice from '../services/unsubscribeDevice.js';
import isDesktopDevice from '../utils/isDesktopDevice.js';
import urlBase64ToUint8Array from '../utils/urlBase64ToUint8Array.js';

const STORAGE_KEY = 'campainha_resident_unit';

function readSavedUnit() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function usePushSubscription(vapidPublicKey) {
  const [isSupported, setIsSupported] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [savedUnit, setSavedUnit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window;

    setIsSupported(supported);
    if (!supported) {
      return;
    }

    setSavedUnit(readSavedUnit());

    navigator.serviceWorker
      .getRegistration('/sw.js')
      .then((registration) => registration?.pushManager.getSubscription() || null)
      .then((subscription) => {
        setIsSubscribed(Boolean(subscription));
      })
      .catch(() => {
        setIsSubscribed(false);
      });
  }, []);

  const activate = useCallback(
    async ({ accessCode, block, apartment, unitPassphrase }) => {
      setError('');
      setSuccess('');

      if (!isSupported) {
        setError('Este navegador não suporta notificações push.');
        return false;
      }

      if (!vapidPublicKey) {
        setError('As chaves de notificação ainda não foram configuradas no servidor.');
        return false;
      }

      setBusy(true);
      try {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          setError('Você precisa permitir as notificações nas configurações do navegador.');
          return false;
        }

        const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        await navigator.serviceWorker.ready;

        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
          });
        }

        const deviceType = isDesktopDevice() ? 'desktop' : 'mobile';
        const result = await subscribeDevice({
          accessCode,
          block,
          apartment,
          unitPassphrase,
          deviceType,
          subscription: subscription.toJSON(),
        });

        const unitInfo = {
          block: result.block,
          blockLabel: result.blockLabel,
          apartment: result.apartment,
          deviceCount: result.deviceCount || 1,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unitInfo));
        setSavedUnit(unitInfo);
        setIsSubscribed(true);

        const deviceMsg =
          unitInfo.deviceCount === 1
            ? '1 dispositivo ativo'
            : `${unitInfo.deviceCount} dispositivos ativos`;
        const passMsg = result.createdPassphrase
          ? ' Guarde sua palavra-passe para adicionar outros celulares ou computadores.'
          : '';
        setSuccess(
          `Notificações ativadas para ${result.blockLabel}, Apto ${result.apartment} (${deviceMsg}).${passMsg}`
        );
        return true;
      } catch (err) {
        setError(err.message || 'Erro ao ativar notificações.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [isSupported, vapidPublicKey]
  );

  const deactivate = useCallback(async () => {
    setError('');
    setSuccess('');
    setBusy(true);

    try {
      const registration = await navigator.serviceWorker.getRegistration('/sw.js');
      const subscription = await registration?.pushManager.getSubscription();

      if (subscription) {
        await unsubscribeDevice(subscription.endpoint).catch(() => {});
        await subscription.unsubscribe();
      }

      window.localStorage.removeItem(STORAGE_KEY);
      setSavedUnit(null);
      setIsSubscribed(false);
      setSuccess('Notificações desativadas neste aparelho.');
      return true;
    } catch (err) {
      setError(err.message || 'Não foi possível desativar agora.');
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    isSupported,
    isSubscribed,
    savedUnit,
    busy,
    error,
    success,
    activate,
    deactivate,
    clearMessages: () => {
      setError('');
      setSuccess('');
    },
  };
}
