import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import RingChatPanel from '../../components/RingChatPanel/RingChatPanel.jsx';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import MessageIcon from '../../icons/MessageIcon.jsx';
import './ReplyPage.css';

const REPLY_SESSION_KEY = 'campainha_active_reply';

function readStoredReply() {
  try {
    const raw = window.sessionStorage.getItem(REPLY_SESSION_KEY);
    return raw ? JSON.parse(raw) : { ringId: '', token: '' };
  } catch {
    return { ringId: '', token: '' };
  }
}

export default function ReplyPage() {
  const { config } = usePublicConfig();
  const [searchParams] = useSearchParams();

  const [session] = useState(() => {
    const idFromUrl = searchParams.get('id') || '';
    const tokenFromUrl = searchParams.get('t') || '';

    if (idFromUrl && tokenFromUrl) {
      const next = { ringId: idFromUrl, token: tokenFromUrl };
      try {
        window.sessionStorage.setItem(REPLY_SESSION_KEY, JSON.stringify(next));
      } catch {
        // Continue in memory if sessionStorage is unavailable
      }
      return next;
    }

    return readStoredReply();
  });

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(null, '', '/imaculadaconceicao/responder');
    }
  }, []);

  const missingParams = !session.ringId || !session.token;

  return (
    <main className="app-shell app-shell-medium">
      <AppHeader
        icon={<MessageIcon size={24} />}
        title="Atender portaria"
        subtitle={config.buildingName}
      />

      <section className="app-card" aria-label="Conversa com a portaria">
        {missingParams ? (
          <FeedbackAlert
            variant="error"
            message="Abra esta tela tocando diretamente na notificação da campainha para responder."
          />
        ) : (
          <RingChatPanel ringId={session.ringId} token={session.token} role="resident" />
        )}
      </section>

      <footer className="app-footer">
        <Link to="/imaculadaconceicao/morador" className="app-footer-link">
          Gerenciar minhas notificações
        </Link>
      </footer>
    </main>
  );
}
