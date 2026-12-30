import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import SmartphoneIcon from '../../icons/SmartphoneIcon.jsx';
import isDesktopDevice from '../../utils/isDesktopDevice.js';
import './MobileQrCard.css';

export default function MobileQrCard({ block = '', apartment = '' }) {
  const [showCard] = useState(() => isDesktopDevice());
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!showCard || typeof window === 'undefined') {
      return undefined;
    }

    const url = new URL('/imaculadaconceicao/morador', window.location.origin);
    if (block) {
      url.searchParams.set('bloco', block);
    }
    if (apartment.trim()) {
      url.searchParams.set('apto', apartment.trim().toUpperCase());
    }

    let active = true;
    QRCode.toDataURL(url.toString(), {
      width: 200,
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
  }, [showCard, block, apartment]);

  if (!showCard || !qrDataUrl) {
    return null;
  }

  const unitHint = block && apartment.trim()
    ? ` (já abre preenchido para ${block}, Apto ${apartment.trim().toUpperCase()})`
    : '';

  return (
    <section className="mobile-qr-card" aria-label="Adicionar no celular via QR Code">
      <h2 className="mobile-qr-head">
        <SmartphoneIcon size={18} />
        <span>Adicionar também no celular</span>
      </h2>
      <div className="mobile-qr-frame">
        <img
          src={qrDataUrl}
          alt="QR Code para abrir a área do morador no celular"
          className="mobile-qr-image"
          width="184"
          height="184"
        />
      </div>
      <p className="mobile-qr-text">
        Escaneie com a câmera do telefone{unitHint} e use a mesma palavra-passe do apartamento para
        receber as notificações nos dois lugares.
      </p>
    </section>
  );
}
