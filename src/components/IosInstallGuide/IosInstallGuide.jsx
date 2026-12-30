import BellIcon from '../../icons/BellIcon.jsx';
import PlusSquareIcon from '../../icons/PlusSquareIcon.jsx';
import ShareIosIcon from '../../icons/ShareIosIcon.jsx';
import './IosInstallGuide.css';

export default function IosInstallGuide() {
  return (
    <section className="ios-guide" aria-label="Como ativar no iPhone">
      <h2 className="ios-guide-title">Passo extra no iPhone</h2>
      <p className="ios-guide-text">
        No iPhone (iOS 16.4 ou superior), as notificações só funcionam quando você adiciona este
        site à Tela de Início:
      </p>
      <ol className="ios-guide-steps">
        <li className="ios-guide-step">
          <span className="ios-guide-step-icon">
            <ShareIosIcon size={20} />
          </span>
          <span>
            1. Toque em <strong>Compartilhar</strong> na barra do Safari.
          </span>
        </li>
        <li className="ios-guide-step">
          <span className="ios-guide-step-icon">
            <PlusSquareIcon size={20} />
          </span>
          <span>
            2. Escolha <strong>Adicionar à Tela de Início</strong>.
          </span>
        </li>
        <li className="ios-guide-step">
          <span className="ios-guide-step-icon">
            <BellIcon size={20} />
          </span>
          <span>
            3. Abra o ícone <strong>Campainha</strong> na sua tela inicial e ative os alertas.
          </span>
        </li>
      </ol>
    </section>
  );
}
