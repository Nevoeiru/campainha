import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ApartmentSelector from '../../components/ApartmentSelector/ApartmentSelector.jsx';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import BlockSelector from '../../components/BlockSelector/BlockSelector.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import LocationGateNotice from '../../components/LocationGateNotice/LocationGateNotice.jsx';
import MessageInput from '../../components/MessageInput/MessageInput.jsx';
import QuickMessageChips from '../../components/QuickMessageChips/QuickMessageChips.jsx';
import RingStatusCard from '../../components/RingStatusCard/RingStatusCard.jsx';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import useRingPolling from '../../hooks/useRingPolling.js';
import BellIcon from '../../icons/BellIcon.jsx';
import ringDoorbell from '../../services/ringDoorbell.js';
import requestUserLocation from '../../utils/requestUserLocation.js';
import './DoorbellPage.css';

export default function DoorbellPage() {
  const { config } = usePublicConfig();
  const [searchParams] = useSearchParams();
  const qrToken = searchParams.get('k') || '';

  const [selectedBlock, setSelectedBlock] = useState('');
  const [selectedApartment, setSelectedApartment] = useState('');
  const [aptError, setAptError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [activeRing, setActiveRing] = useState(null);

  const polling = useRingPolling(activeRing?.ringId || null, activeRing?.expiresIn || 180);

  const effectiveBlockId = selectedBlock || config.blocks[0]?.id || '';
  const currentBlock = useMemo(
    () => config.blocks.find((block) => block.id === effectiveBlockId) || config.blocks[0],
    [config.blocks, effectiveBlockId]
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

  const handleApartmentBlur = () => {
    if (!selectedApartment) {
      setAptError('Escolha o apartamento antes de tocar.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!currentBlock?.id) {
      setSubmitError('Selecione o bloco desejado.');
      return;
    }

    if (!selectedApartment) {
      setAptError('Escolha o apartamento antes de tocar.');
      return;
    }

    setSubmitting(true);
    try {
      let location = null;
      if (config.requireLocation) {
        location = await requestUserLocation();
      }

      const result = await ringDoorbell({
        block: currentBlock.id,
        apartment: selectedApartment,
        message,
        qrToken,
        location,
      });

      setActiveRing({
        ringId: result.ringId,
        expiresIn: result.expiresIn || 180,
        unitLabel: `${currentBlock.label}, Apto ${selectedApartment}`,
      });
    } catch (err) {
      setSubmitError(err.message || 'Não foi possível tocar a campainha.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setActiveRing(null);
    setSubmitError('');
    setMessage('');
  };

  return (
    <main className="app-shell">
      <AppHeader
        icon={<BellIcon size={24} />}
        title={config.buildingName}
        subtitle="Portaria digital · contato protegido"
      />

      <section className="app-card" aria-label="Campainha da portaria">
        {activeRing ? (
          <RingStatusCard
            unitLabel={activeRing.unitLabel}
            status={polling.status}
            replyText={polling.replyText}
            secondsLeft={polling.secondsLeft}
            onReset={handleReset}
          />
        ) : (
          <form className="app-form" onSubmit={handleSubmit} noValidate>
            <BlockSelector
              blocks={config.blocks}
              value={effectiveBlockId}
              onChange={handleBlockChange}
            />

            <ApartmentSelector
              apartments={currentBlock?.apartments || []}
              value={selectedApartment}
              onChange={handleApartmentChange}
              onBlur={handleApartmentBlur}
              error={aptError}
            />

            <div className="doorbell-section">
              <MessageInput value={message} onChange={setMessage} />
              <QuickMessageChips
                selectedMessage={message}
                onSelect={(preset) => setMessage(preset)}
              />
            </div>

            <LocationGateNotice enabled={config.requireLocation} />
            <FeedbackAlert variant="error" message={submitError} />

            <button type="submit" className="primary-button" disabled={submitting}>
              <BellIcon size={20} />
              {submitting ? 'Tocando campainha...' : 'Tocar campainha'}
            </button>

            <p className="doorbell-privacy-note">
              Nenhum telefone ou nome de morador é exibido nesta tela.
            </p>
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
