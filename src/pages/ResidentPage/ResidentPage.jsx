import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AccessCodeInput from '../../components/AccessCodeInput/AccessCodeInput.jsx';
import ApartmentInput from '../../components/ApartmentInput/ApartmentInput.jsx';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import BlockSelector from '../../components/BlockSelector/BlockSelector.jsx';
import DeviceSetupChecklist from '../../components/DeviceSetupChecklist/DeviceSetupChecklist.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import IosInstallGuide from '../../components/IosInstallGuide/IosInstallGuide.jsx';
import MobileQrCard from '../../components/MobileQrCard/MobileQrCard.jsx';
import PushStatusBanner from '../../components/PushStatusBanner/PushStatusBanner.jsx';
import UnitPassphraseInput from '../../components/UnitPassphraseInput/UnitPassphraseInput.jsx';
import useIosInstallGuide from '../../hooks/useIosInstallGuide.js';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import usePushSubscription from '../../hooks/usePushSubscription.js';
import BellIcon from '../../icons/BellIcon.jsx';
import LockIcon from '../../icons/LockIcon.jsx';
import './ResidentPage.css';

export default function ResidentPage() {
  const { config } = usePublicConfig();
  const [searchParams] = useSearchParams();
  const { needsIosInstall } = useIosInstallGuide();
  const push = usePushSubscription(config.vapidPublicKey);

  const initialBlock = searchParams.get('bloco') || '';
  const initialApartment = (searchParams.get('apto') || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 10);

  const [accessCode, setAccessCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [selectedBlock, setSelectedBlock] = useState(initialBlock);
  const [apartment, setApartment] = useState(initialApartment);
  const [aptError, setAptError] = useState('');
  const [unitPassphrase, setUnitPassphrase] = useState('');
  const [passError, setPassError] = useState('');

  const effectiveBlockId =
    selectedBlock && config.blocks.some((b) => b.id === selectedBlock)
      ? selectedBlock
      : config.blocks[0]?.id || '';

  const qrBlock = push.savedUnit?.block || effectiveBlockId;
  const qrApartment = apartment.trim() || push.savedUnit?.apartment || '';

  const handleBlockChange = (nextBlockId) => {
    setSelectedBlock(nextBlockId);
    setAptError('');
    push.clearMessages();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCodeError('');
    setAptError('');
    setPassError('');

    if (!accessCode.trim()) {
      setCodeError('Informe o código do condomínio.');
      return;
    }

    const cleanApartment = apartment.trim().toUpperCase();
    if (!cleanApartment) {
      setAptError('Digite o número do seu apartamento.');
      return;
    }

    const cleanPass = unitPassphrase.trim();
    if (cleanPass.length < 4) {
      setPassError('A palavra-passe deve ter pelo menos 4 caracteres.');
      return;
    }

    const ok = await push.activate({
      accessCode: accessCode.trim(),
      block: effectiveBlockId,
      apartment: cleanApartment,
      unitPassphrase: cleanPass,
    });

    if (ok) {
      setAccessCode('');
      setUnitPassphrase('');
    }
  };

  return (
    <main className="app-shell app-shell-wide">
      <AppHeader
        icon={<LockIcon size={24} />}
        title="Área do Morador"
        subtitle={config.buildingName}
      />

      <section className="app-card" aria-label="Ativar notificações da campainha">
        {needsIosInstall ? (
          <IosInstallGuide />
        ) : (
          <div className="resident-grid">
            <div className="resident-main">
              {!push.isSupported ? (
                <FeedbackAlert
                  variant="error"
                  message="Seu navegador não oferece suporte a notificações push. No Android/PC use Chrome ou Edge; no iPhone adicione à Tela de Início pelo Safari."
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
                    Quer trocar o apartamento vinculado a este aparelho? Preencha abaixo novamente:
                  </p>
                </>
              ) : (
                <p className="resident-note">
                  Ative no <strong>celular e no computador</strong> para receber os avisos da
                  portaria em vários dispositivos do mesmo apartamento.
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

                <UnitPassphraseInput
                  value={unitPassphrase}
                  onChange={(value) => {
                    setUnitPassphrase(value);
                    if (value.trim().length >= 4) {
                      setPassError('');
                    }
                  }}
                  onBlur={() => {
                    if (unitPassphrase.trim().length < 4) {
                      setPassError('A palavra-passe deve ter pelo menos 4 caracteres.');
                    }
                  }}
                  error={passError}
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
            </div>

            <aside className="resident-aside" aria-label="Verificação e celular">
              <DeviceSetupChecklist />
              <MobileQrCard block={qrBlock} apartment={qrApartment} />
            </aside>
          </div>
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
