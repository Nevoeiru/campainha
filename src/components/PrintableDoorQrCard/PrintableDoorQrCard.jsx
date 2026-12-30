import QRCode from 'qrcode';
import { useEffect, useId, useState } from 'react';
import BellOffIcon from '../../icons/BellOffIcon.jsx';
import DownloadIcon from '../../icons/DownloadIcon.jsx';
import PrinterIcon from '../../icons/PrinterIcon.jsx';
import './PrintableDoorQrCard.css';

export default function PrintableDoorQrCard({ buildingName, requireQrToken }) {
  const [qrToken, setQrToken] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const inputId = useId();

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const url = new URL('/imaculadaconceicao/visitante', window.location.origin);
    if (qrToken.trim()) {
      url.searchParams.set('k', qrToken.trim());
    }

    let active = true;
    QRCode.toDataURL(url.toString(), {
      width: 512,
      margin: 2,
      color: {
        dark: '#0f2757',
        light: '#ffffff',
      },
    })
      .then((dataUrl) => {
        if (active) {
          setQrDataUrl(dataUrl);
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl('');
        }
      });

    return () => {
      active = false;
    };
  }, [qrToken]);

  return (
    <section className="door-qr-card" aria-label="Placa QR Code da portaria">
      <h2 className="door-qr-title">Placa da portaria (QR Code)</h2>

      <div className="field-group">
        <label htmlFor={inputId} className="field-hint">
          {requireQrToken
            ? 'Token QR obrigatório está ATIVO. Informe o valor de PORTARIA_QR_TOKEN para incluir na placa:'
            : 'Opcional: se ativar PORTARIA_QR_TOKEN na Vercel, digite o token abaixo antes de imprimir:'}
        </label>
        <input
          id={inputId}
          type="text"
          className="door-qr-token-input"
          value={qrToken}
          onChange={(event) => setQrToken(event.target.value)}
          placeholder="Token opcional da portaria"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      </div>

      <div className="door-qr-poster">
        <span className="door-qr-eyebrow">CAMPAINHA DIGITAL</span>
        <span className="door-qr-building">{buildingName}</span>
        <p className="door-qr-alert">
          <BellOffIcon size={16} />
          <span>A campainha física não está funcionando</span>
        </p>
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="QR Code da campainha da portaria"
            className="door-qr-image"
            width="220"
            height="220"
          />
        ) : null}
        <p className="door-qr-caption">
          Escaneie o QR Code com a câmera do celular para tocar a campainha digital — não precisa
          baixar nada.
        </p>
      </div>

      <div className="door-qr-actions">
        <a
          href={qrDataUrl || '#'}
          download="placa-campainha-portaria.png"
          className="secondary-button door-qr-download"
        >
          <DownloadIcon size={18} />
          Baixar PNG
        </a>
        <button type="button" className="primary-button" onClick={() => window.print()}>
          <PrinterIcon size={18} />
          Imprimir
        </button>
      </div>
    </section>
  );
}
