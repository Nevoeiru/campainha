import { useCallback, useEffect, useState } from 'react';
import fetchChatMessages from '../services/fetchChatMessages.js';
import sendChatMessage from '../services/sendChatMessage.js';

const POLL_INTERVAL_MS = 2500;

export default function useRingChat(ringId, token, initialExpiresAt = null) {
  const [status, setStatus] = useState('waiting');
  const [unitLabel, setUnitLabel] = useState('');
  const [messages, setMessages] = useState([]);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [loading, setLoading] = useState(Boolean(ringId && token));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const syncMessages = useCallback(async () => {
    if (!ringId || !token) {
      return;
    }

    try {
      const data = await fetchChatMessages(ringId, token);
      setStatus(data.status || 'waiting');
      if (data.unitLabel) {
        setUnitLabel(data.unitLabel);
      }
      if (Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
      if (data.expiresAt) {
        setExpiresAt(data.expiresAt);
      }
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao sincronizar conversa.');
    } finally {
      setLoading(false);
    }
  }, [ringId, token]);

  useEffect(() => {
    if (!ringId || !token) {
      return undefined;
    }

    setLoading(true);
    syncMessages();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncMessages();
      }
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncMessages();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [ringId, token, syncMessages]);

  useEffect(() => {
    if (!expiresAt) {
      return undefined;
    }

    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(diff);
      if (diff === 0) {
        setStatus('expired');
      }
    };

    updateTimer();
    const timerId = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timerId);
  }, [expiresAt]);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text || !ringId || !token) {
        return false;
      }

      setError('');
      setSending(true);
      try {
        const result = await sendChatMessage({ ringId, token, text });
        if (result.message) {
          setMessages((prev) =>
            prev.some((item) => item.id === result.message.id)
              ? prev
              : [...prev, result.message]
          );
        }
        if (result.status) {
          setStatus(result.status);
        }
        if (result.expiresAt) {
          setExpiresAt(result.expiresAt);
        }
        return true;
      } catch (err) {
        setError(err.message || 'Erro ao enviar mensagem.');
        return false;
      } finally {
        setSending(false);
      }
    },
    [ringId, token]
  );

  return {
    status,
    unitLabel,
    messages,
    secondsLeft,
    loading,
    sending,
    error,
    sendMessage,
  };
}
