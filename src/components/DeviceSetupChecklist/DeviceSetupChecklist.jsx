import { useState } from 'react';
import useDeviceReadiness from '../../hooks/useDeviceReadiness.js';
import BellIcon from '../../icons/BellIcon.jsx';
import CopyIcon from '../../icons/CopyIcon.jsx';
import PlusSquareIcon from '../../icons/PlusSquareIcon.jsx';
import ShieldCheckIcon from '../../icons/ShieldCheckIcon.jsx';
import FeedbackAlert from '../FeedbackAlert/FeedbackAlert.jsx';
import './DeviceSetupChecklist.css';

function getPermissionBadge(permission) {
  if (permission === 'granted') {
    return { label: 'Permitida', className: 'setup-badge setup-badge-ok' };
  }
  if (permission === 'denied') {
    return { label: 'Bloqueada', className: 'setup-badge setup-badge-err' };
  }
  if (permission === 'unsupported') {
    return { label: 'Indisponível', className: 'setup-badge setup-badge-err' };
  }
  return { label: 'Pendente', className: 'setup-badge setup-badge-warn' };
}

function getDeviceTip(env) {
  if (env.os === 'windows' || env.os === 'linux') {
    if (env.backgroundSettingsUrl) {
      return (
        'Para receber mesmo com o navegador fechado no PC, abra as configurações do sistema do ' +
        'navegador e ative "Continuar executando apps em segundo plano". Confira também se o modo ' +
        'Não Perturbe do sistema está desligado.'
      );
    }
    return (
      'No computador, os avisos chegam mesmo com a aba fechada. Evite deixar o navegador totalmente ' +
      'fechado e verifique se o Não Perturbe do sistema está desligado.'
    );
  }
  if (env.os === 'macos') {
    return (
      'No Mac, libere as notificações em Ajustes do Sistema → Notificações. Você pode fechar a aba, ' +
      'mas mantenha o navegador aberto em segundo plano (sem Cmd+Q).'
    );
  }
  if (env.os === 'android') {
    return (
      'No Android, funciona mesmo com o navegador fechado. Para aparecer como pop-up no topo da ' +
      'tela, segure em cima de uma notificação e ative "Pop-up / Flutuante".'
    );
  }
  if (env.os === 'ios') {
    return (
      'No iPhone, mantenha as notificações ativas em Ajustes → Notificações → Campainha.'
    );
  }
  return 'Permita as notificações e mantenha o modo Não Perturbe desligado para não perder chamadas.';
}

export default function DeviceSetupChecklist() {
  const readiness = useDeviceReadiness();
  const [copied, setCopied] = useState(false);

  const permBadge = getPermissionBadge(readiness.permission);
  const swBadge = readiness.swReady
    ? { label: 'Ativo', className: 'setup-badge setup-badge-ok' }
    : { label: 'Pendente', className: 'setup-badge setup-badge-warn' };

  const handleCopySettingsUrl = async () => {
    const url = readiness.env.backgroundSettingsUrl;
    if (!url || !navigator.clipboard?.writeText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="setup-card" aria-label="Verificação deste dispositivo">
      <h2 className="setup-header">
        <ShieldCheckIcon size={18} />
        <span>Verificação deste dispositivo</span>
      </h2>

      <ul className="setup-list">
        <li className="setup-row">
          <span>Permissão de notificações</span>
          <span className={permBadge.className}>{permBadge.label}</span>
        </li>
        <li className="setup-row">
          <span>Serviço em segundo plano</span>
          <span className={swBadge.className}>{swBadge.label}</span>
        </li>
        {readiness.isStandalone || readiness.canInstallPwa ? (
          <li className="setup-row">
            <span>Atalho na tela inicial</span>
            <span
              className={
                readiness.isStandalone
                  ? 'setup-badge setup-badge-ok'
                  : 'setup-badge setup-badge-warn'
              }
            >
              {readiness.isStandalone ? 'Sim' : 'Opcional'}
            </span>
          </li>
        ) : null}
      </ul>

      <div className="setup-actions">
        {readiness.permission === 'default' ? (
          <button
            type="button"
            className="setup-action-btn"
            onClick={readiness.requestPermission}
            disabled={readiness.busy}
          >
            <BellIcon size={16} />
            Permitir notificações agora
          </button>
        ) : null}

        {readiness.permission === 'granted' ? (
          <button
            type="button"
            className="setup-action-btn"
            onClick={readiness.sendTestNotification}
            disabled={readiness.busy}
          >
            <BellIcon size={16} />
            Enviar notificação de teste
          </button>
        ) : null}

        {readiness.canInstallPwa && !readiness.isStandalone ? (
          <button
            type="button"
            className="setup-action-btn"
            onClick={readiness.promptInstallPwa}
            disabled={readiness.busy}
          >
            <PlusSquareIcon size={16} />
            Adicionar atalho à tela inicial
          </button>
        ) : null}
      </div>

      <FeedbackAlert variant={readiness.feedback.variant || 'info'} message={readiness.feedback.message} />

      <div className="setup-tip">
        <p>{getDeviceTip(readiness.env)}</p>
        {readiness.env.backgroundSettingsUrl ? (
          <button type="button" className="setup-copy-btn" onClick={handleCopySettingsUrl}>
            <CopyIcon size={14} />
            {copied
              ? 'Endereço copiado! Cole na barra do navegador'
              : `Copiar ${readiness.env.backgroundSettingsUrl}`}
          </button>
        ) : null}
      </div>
    </section>
  );
}
