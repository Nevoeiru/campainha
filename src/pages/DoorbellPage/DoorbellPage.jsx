import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ApartmentSelector from '../../components/ApartmentSelector/ApartmentSelector.jsx';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import BlockSelector from '../../components/BlockSelector/BlockSelector.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import LocationGateNotice from '../../components/LocationGateNotice/LocationGateNotice.jsx';
import MessageInput from '../../components/MessageInput/MessageInput.jsx';
import NotFoundNotice from '../../components/NotFoundNotice/NotFoundNotice.jsx';
import QuickMessageChips from '../../components/QuickMessageChips/QuickMessageChips.jsx';
import RingChatPanel from '../../components/RingChatPanel/RingChatPanel.jsx';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import BellIcon from '../../icons/BellIcon.jsx';
import ringDoorbell from '../../services/ringDoorbell.js';
import requestUserLocation from '../../utils/requestUserLocation.js';
import './DoorbellPage.css';

export default function DoorbellPage() {
  const [searchParams] = useSearchParams();
  const qrToken = searchParams.get('k') || '';
  const { config, loading } = usePublicConfig(qrToken);

  const [selectedBlock, setSelectedBlock] = useState('');
  const [selectedApartment, setSelectedApartment] = useState('');
  const [aptError, setAptError] = useState('');
  const [message, setMessage] = useState('');
  const [broadcastMode, setBroadcastMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [activeChat, setActiveChat] = useState(null);

  const blocksWithResidents = useMemo(
    () => (config.registeredBlocks || []).filter((block) => block.apartments.length > 0),
    [config.registeredBlocks]
  );

  const hasRegisteredUnits = blocksWithResidents.length > 0;
  const isBroadcast = broadcastMode || (!loading && !hasRegisteredUnits);

  const effectiveBlockId = useMemo(() => {
    if (selectedBlock && blocksWithResidents.some((block) => block.id === selectedBlock)) {
      return selectedBlock;
    }
    return blocksWithResidents[0]?.id || '';
  }, [blocksWithResidents, selectedBlock]);

  const currentBlock = useMemo(
    () => blocksWithResidents.find((block) => block.id === effectiveBlockId) || null,
    [blocksWithResidents, effectiveBlockId]
  );

  const handleBlockChange = (nextBlockId) => {
    setSelectedBlock(nextBlockId);
    setSelectedApartment('');
    setAptError('');
    setSubmitError('');
  };

  const handleApartmentChange = (nextApartment) => {
    setSelectedApartment(nextApartment);
    if (nextApartment) {
      setAptError('');
    }
    setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!isBroadcast && (!currentBlock?.id || !selectedApartment)) {
      setAptError('Escolha o apartamento registrado ou clique em "Não encontrei".');
      return;
    }

    setSubmitting(true);
    try {
      let location = null;
      if (config.requireLocation) {
        location = await requestUserLocation();
      }

      const payload = isBroadcast
        ? { mode: 'broadcast', message, qrToken, location }
        : {
            mode: 'unit',
            block: currentBlock.id,
            apartment: selectedApartment,
            message,
            qrToken,
            location,
          };

      const result = await ringDoorbell(payload);

      setActiveChat({
        ringId: result.ringId,
        visitorToken: result.visitorToken,
        unitLabel: result.unitLabel || (isBroadcast ? 'Todos os moradores' : ''),
        expiresAt: result.expiresAt || Date.now() + 600000,
      });
    } catch (err) {
      setSubmitError(err.message || 'Não foi possível tocar a campainha.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setActiveChat(null);
    setSubmitError('');
    setMessage('');
    setBroadcastMode(false);
  };

  const shellClass = activeChat ? 'app-shell app-shell-medium' : 'app-shell app-shell-wide';

  return (
    <main className={shellClass}>
      <AppHeader
        icon={<BellIcon size={24} />}
        title={config.buildingName}
        subtitle="Portaria digital · contato protegido"
      />

      <section className="app-card" aria-label="Campainha da portaria">
        {activeChat ? (
          <RingChatPanel
            ringId={activeChat.ringId}
            token={activeChat.visitorToken}
            role="visitor"
            initialUnitLabel={activeChat.unitLabel}
            initialExpiresAt={activeChat.expiresAt}
            onReset={handleReset}
          />
        ) : (
          <form className="doorbell-grid" onSubmit={handleSubmit} noValidate>
            <div className="doorbell-col">
              {!loading && config.requireQrToken && !config.qrTokenValid ? (
                <FeedbackAlert
                  variant="error"
                  message="Escaneie o QR Code oficial na portaria para visualizar os apartamentos e tocar a campainha."
                />
              ) : null}

              {!loading && !hasRegisteredUnits && (!config.requireQrToken || config.qrTokenValid) ? (
                <FeedbackAlert
                  variant="info"
                  message="Ainda não há apartamentos específicos registrados. Você pode enviar um aviso geral abaixo."
                />
              ) : null}

              {!isBroadcast && hasRegisteredUnits ? (
                <>
                  <BlockSelector
                    blocks={blocksWithResidents}
                    value={effectiveBlockId}
                    onChange={handleBlockChange}
                  />

                  <ApartmentSelector
                    apartments={currentBlock?.apartments || []}
                    value={selectedApartment}
                    onChange={handleApartmentChange}
                    onBlur={() => {
                      if (!selectedApartment) {
                        setAptError('Escolha o apartamento registrado ou clique em "Não encontrei".');
                      }
                    }}
                    error={aptError}
                  />
                </>
              ) : null}

              {!loading && (hasRegisteredUnits || isBroadcast) ? (
                <NotFoundNotice
                  active={isBroadcast}
                  canCancel={hasRegisteredUnits}
                  onActivate={() => {
                    setBroadcastMode(true);
                    setAptError('');
                    setSubmitError('');
                  }}
                  onCancel={() => {
                    setBroadcastMode(false);
                    setSubmitError('');
                  }}
                />
              ) : null}

              <LocationGateNotice enabled={config.requireLocation} />
            </div>

            <div className="doorbell-col doorbell-col-right">
              <div className="doorbell-section">
                <MessageInput value={message} onChange={setMessage} />
                <QuickMessageChips
                  selectedMessage={message}
                  onSelect={(preset) => setMessage(preset)}
                />
              </div>

              <FeedbackAlert variant="error" message={submitError} />

              <button type="submit" className="primary-button" disabled={submitting}>
                <BellIcon size={20} />
                {submitting
                  ? 'Tocando campainha...'
                  : isBroadcast
                    ? 'Avisar todos os moradores'
                    : 'Tocar campainha'}
              </button>

              <p className="doorbell-privacy-note">
                Nenhum telefone ou nome de morador é exibido nesta tela.
              </p>
            </div>
          </form>
        )}
      </section>

      <footer className="app-footer">
        <Link to="/imaculadaconceicao" className="app-footer-link">
          Voltar ao início
        </Link>
        <span>
          É morador?{' '}
          <Link to="/imaculadaconceicao/morador" className="app-footer-link">
            Ativar notificações
          </Link>
        </span>
      </footer>
    </main>
  );
}
