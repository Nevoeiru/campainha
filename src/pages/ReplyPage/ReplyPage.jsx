import { Link, useSearchParams } from 'react-router-dom';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import RingChatPanel from '../../components/RingChatPanel/RingChatPanel.jsx';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import MessageIcon from '../../icons/MessageIcon.jsx';
import './ReplyPage.css';

export default function ReplyPage() {
  const { config } = usePublicConfig();
  const [searchParams] = useSearchParams();
  const ringId = searchParams.get('id') || '';
  const replyToken = searchParams.get('t') || '';

  const missingParams = !ringId || !replyToken;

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
          <RingChatPanel ringId={ringId} token={replyToken} role="resident" />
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
