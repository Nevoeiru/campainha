import { useState } from 'react';
import { Link } from 'react-router-dom';
import AccessCodeInput from '../../components/AccessCodeInput/AccessCodeInput.jsx';
import ApartmentInput from '../../components/ApartmentInput/ApartmentInput.jsx';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import BlockSelector from '../../components/BlockSelector/BlockSelector.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import IosInstallGuide from '../../components/IosInstallGuide/IosInstallGuide.jsx';
import PushStatusBanner from '../../components/PushStatusBanner/PushStatusBanner.jsx';
import useIosInstallGuide from '../../hooks/useIosInstallGuide.js';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import usePushSubscription from '../../hooks/usePushSubscription.js';
import BellIcon from '../../icons/BellIcon.jsx';
import LockIcon from '../../icons/LockIcon.jsx';
import './ResidentPage.css';

export default function ResidentPage() {
  const { config } = usePublicConfig();
  const { needsIosInstall } = useIosInstallGuide();
  const push = usePushSubscription(config.vapidPublicKey);

  const [accessCode, setAccessCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('');
  const [apartment, setApartment] = useState('');
  const [aptError, setAptError] = useState('');

  const effectiveBlockId = selectedBlock || config.blocks[0]?.id || '';

  const handleBlockChange = (nextBlockId) => {
    setSelectedBlock(nextBlockId);
    setAptError('');
    push.clearMessages();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCodeError('');
    setAptError('');

    if (!accessCode.trim()) {
      setCodeError('Informe o código do condomínio.');
      return;
    }

    const cleanApartment = apartment.trim().toUpperCase();
    if (!cleanApartment) {
      setAptError('Digite o número do seu apartamento.');
      return;
    }

    const ok = await push.activate({
      accessCode: accessCode.trim(),
      block: effectiveBlockId,
      apartment: cleanApartment,
    });

    if (ok) {
      setAccessCode('');
    }
  };

  return (
    <main className="app-shell">
      <AppHeader
        icon={<LockIcon size={24} />}
        title="Área do Morador"
        subtitle={config.buildingName}
      />

      <section className="app-card" aria-label="Ativar notificações da campainha">
        {needsIosInstall ? (
          <IosInstallGuide />
        ) : (
          <>
            {!push.isSupported ? (
              <FeedbackAlert
                variant="error"
                message="Seu navegador não oferece suporte a notificações push. No Android use Chrome/Edge; no iPhone adicione à Tela de Início pelo Safari."
              />
            ) : null}

            {push.isSubscribed ? (
              <PushStatusBanner
                savedUnit={push.savedUnit}
                busy={push.busy}
                onDeactivate={push.deactivate}
              />
            ) : null}

            <FeedbackAlert variant="success" message={push.success} />
            <FeedbackAlert variant="error" message={push.error} />

            {push.isSubscribed ? (
              <>
                <hr className="resident-divider" />
                <p className="resident-note">
                  Quer trocar o apartamento vinculado a este celular? Preencha abaixo novamente:
                </p>
              </>
            ) : (
              <p className="resident-note">
                Ative uma única vez neste celular para receber os avisos da portaria mesmo com o
                navegador fechado.
              </p>
            )}

            <form className="app-form" onSubmit={handleSubmit} noValidate>
              <AccessCodeInput
                value={accessCode}
                onChange={(value) => {
                  setAccessCode(value);
                  if (value.trim()) {
                    setCodeError('');
                  }
                }}
                onBlur={() => {
                  if (!accessCode.trim()) {
                    setCodeError('Informe o código do condomínio.');
                  }
                }}
                error={codeError}
              />

              <BlockSelector
                blocks={config.blocks}
                value={effectiveBlockId}
                onChange={handleBlockChange}
              />

              <ApartmentInput
                value={apartment}
                onChange={(value) => {
                  setApartment(value);
                  if (value.trim()) {
                    setAptError('');
                  }
                }}
                onBlur={() => {
                  if (!apartment.trim()) {
                    setAptError('Digite o número do seu apartamento.');
                  }
                }}
                error={aptError}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={push.busy || !push.isSupported}
              >
                <BellIcon size={20} />
                {push.busy
                  ? 'Ativando...'
                  : push.isSubscribed
                    ? 'Atualizar apartamento'
                    : 'Ativar notificações'}
              </button>
            </form>
          </>
        )}
      </section>

      <footer className="app-footer">
        <Link to="/imaculadaconceicao" className="app-footer-link">
          Voltar ao início
        </Link>
        <Link to="/imaculadaconceicao/visitante" className="app-footer-link">
          Ir para tela de visitante
        </Link>
      </footer>
    </main>
  );
}
