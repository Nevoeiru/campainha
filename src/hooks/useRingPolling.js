import { useEffect, useState } from 'react';
import fetchRingStatus from '../services/fetchRingStatus.js';

const POLL_INTERVAL_MS = 3000;

export default function useRingPolling(ringId, expiresInSeconds = 180) {
  const [status, setStatus] = useState('idle');
  const [replyText, setReplyText] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(expiresInSeconds);

  useEffect(() => {
    if (!ringId) {
      setStatus('idle');
      setReplyText(null);
      setSecondsLeft(expiresInSeconds);
      return undefined;
    }

    let cancelled = false;
    setStatus('waiting');
    setReplyText(null);
    setSecondsLeft(expiresInSeconds);

    const countdownId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(countdownId);
          setStatus((current) => (current === 'waiting' ? 'expired' : current));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const poll = async () => {
      try {
        const result = await fetchRingStatus(ringId);
        if (cancelled) {
          return;
        }
        if (result.status === 'replied') {
          setStatus('replied');
          setReplyText(result.replyText || 'Resposta recebida.');
          window.clearInterval(countdownId);
          window.clearInterval(pollId);
        } else if (result.status === 'expired') {
          setStatus('expired');
          window.clearInterval(countdownId);
          window.clearInterval(pollId);
        }
      } catch {
        // Retry quietly on transient network hiccups
      }
    };

    const pollId = window.setInterval(poll, POLL_INTERVAL_MS);
    poll();

    return () => {
      cancelled = true;
      window.clearInterval(countdownId);
      window.clearInterval(pollId);
    };
  }, [ringId, expiresInSeconds]);

  return { status, replyText, secondsLeft };
}
