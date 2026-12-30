import { useSearchParams } from 'react-router-dom';
import RoleChoiceButton from '../../components/RoleChoiceButton/RoleChoiceButton.jsx';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import BellIcon from '../../icons/BellIcon.jsx';
import HomeIcon from '../../icons/HomeIcon.jsx';
import './LandingPage.css';

function formatCondoName(buildingName) {
  const clean = (buildingName || 'Imaculada Conceição').trim();
  return clean.replace(/^Condomínio\s+/i, '');
}

export default function LandingPage() {
  const { config } = usePublicConfig();
  const [searchParams] = useSearchParams();
  const qrToken = searchParams.get('k');
  const visitorLink = qrToken
    ? `/imaculadaconceicao/visitante?k=${encodeURIComponent(qrToken)}`
    : '/imaculadaconceicao/visitante';

  const condoName = formatCondoName(config.buildingName);

  return (
    <main className="app-shell landing-shell">
      <section className="app-card landing-card" aria-label="Escolha como acessar">
        <div className="landing-hero">
          <div className="landing-badge" aria-hidden="true">
            <BellIcon size={32} />
          </div>
          <p className="landing-eyebrow">CAMPAINHA DIGITAL</p>
          <p className="landing-label">Condomínio</p>
          <h1 className="landing-title">{condoName}</h1>
        </div>

        <div className="landing-actions-wrap">
          <nav className="landing-actions" aria-label="Opções de acesso">
            <RoleChoiceButton
              to="/imaculadaconceicao/morador"
              variant="primary"
              icon={<HomeIcon size={22} />}
              title="Sou morador"
              subtitle="Ativar avisos da portaria no celular"
            />
            <RoleChoiceButton
              to={visitorLink}
              variant="secondary"
              icon={<BellIcon size={22} />}
              title="Não sou morador"
              subtitle="Tocar a campainha para um apartamento"
            />
          </nav>

          <p className="landing-privacy">
            Seus dados ficam protegidos: nenhum telefone ou nome de morador é exibido.
          </p>
        </div>
      </section>
    </main>
  );
}
