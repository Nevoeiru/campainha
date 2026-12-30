import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import QuickReplyButtons from '../../components/QuickReplyButtons/QuickReplyButtons.jsx';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import CheckCircleIcon from '../../icons/CheckCircleIcon.jsx';
import MessageIcon from '../../icons/MessageIcon.jsx';
import sendQuickReply from '../../services/sendQuickReply.js';
import './ReplyPage.css';

export default function ReplyPage() {
  const { config } = usePublicConfig();
  const [searchParams] = useSearchParams();
  const ringId = searchParams.get('id') || '';
  const replyToken = searchParams.get('t') || '';

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const missingParams = !ringId || !replyToken;

  const handleSend = async (replyText) => {
    setError('');
    setBusy(true);
    try {
      await sendQuickReply({ ringId, replyToken, replyText });
      setSentMessage(replyText);
    } catch (err) {
      setError(err.message || 'Não foi possível enviar a resposta.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="app-shell">
      <AppHeader
        icon={<MessageIcon size={24} />}
        title="Responder portaria"
        subtitle={config.buildingName}
      />

      <section className="app-card" aria-label="Resposta rápida para a portaria">
        {missingParams ? (
          <FeedbackAlert
            variant="error"
            message="Abra esta tela tocando diretamente na notificação da campainha para responder."
          />
        ) : sentMessage ? (
          <div className="reply-done" role="status" aria-live="polite">
            <div className="reply-done-icon">
              <CheckCircleIcon size={30} />
            </div>
            <h2 className="reply-done-title">Resposta enviada!</h2>
            <p className="reply-done-quote">{sentMessage}</p>
            <p className="reply-note">O visitante já vê essa mensagem na tela da portaria.</p>
          </div>
        ) : (
          <>
            <FeedbackAlert variant="error" message={error} />
            <QuickReplyButtons busy={busy} onSend={handleSend} />
          </>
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
