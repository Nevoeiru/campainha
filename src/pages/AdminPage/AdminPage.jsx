import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminUnitList from '../../components/AdminUnitList/AdminUnitList.jsx';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import FeedbackAlert from '../../components/FeedbackAlert/FeedbackAlert.jsx';
import PrintableDoorQrCard from '../../components/PrintableDoorQrCard/PrintableDoorQrCard.jsx';
import usePublicConfig from '../../hooks/usePublicConfig.js';
import LockIcon from '../../icons/LockIcon.jsx';
import RefreshIcon from '../../icons/RefreshIcon.jsx';
import ShieldCheckIcon from '../../icons/ShieldCheckIcon.jsx';
import fetchAdminUnits from '../../services/fetchAdminUnits.js';
import resetAdminUnit from '../../services/resetAdminUnit.js';
import './AdminPage.css';

export default function AdminPage() {
  const { config } = usePublicConfig();
  const codeId = useId();

  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [activeCode, setActiveCode] = useState('');
  const [units, setUnits] = useState([]);
  const [flags, setFlags] = useState({ requireLocation: false, requireQrToken: false });
  const [loading, setLoading] = useState(false);
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadUnits = async (codeToUse) => {
    setError('');
    setLoading(true);
    try {
      const data = await fetchAdminUnits(codeToUse);
      setUnits(Array.isArray(data.units) ? data.units : []);
      setFlags({
        requireLocation: Boolean(data.requireLocation),
        requireQrToken: Boolean(data.requireQrToken),
      });
      setActiveCode(codeToUse);
      return true;
    } catch (err) {
      setError(err.message || 'Falha ao autenticar no painel.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    const trimmed = adminCodeInput.trim();
    if (!trimmed) {
      setError('Informe a senha de administração.');
      return;
    }
    const ok = await loadUnits(trimmed);
    if (ok) {
      setAdminCodeInput('');
    }
  };

  const handleReset = async (unit) => {
    setError('');
    setSuccess('');
    setBusyKey(unit.unitKey);
    try {
      await resetAdminUnit(activeCode, unit.block, unit.apartment);
      setUnits((prev) => prev.filter((item) => item.unitKey !== unit.unitKey));
      setSuccess(
        `${unit.blockLabel}, Apto ${unit.apartment} foi resetado. O morador já pode recadastrar com uma nova palavra-passe.`
      );
    } catch (err) {
      setError(err.message || 'Erro ao resetar o apartamento.');
    } finally {
      setBusyKey('');
    }
  };

  return (
    <main className={activeCode ? 'app-shell app-shell-wide' : 'app-shell'}>
      <AppHeader
        icon={<ShieldCheckIcon size={24} />}
        title="Painel do Síndico"
        subtitle={config.buildingName}
      />

      <section className="app-card" aria-label="Administração da campainha">
        {!activeCode ? (
          <form className="app-form admin-login-box" onSubmit={handleLogin}>
            <p className="field-hint">
              Área restrita para resetar palavra-passe de apartamentos e imprimir a placa com o QR
              Code da portaria.
            </p>
            <div className="field-group">
              <label htmlFor={codeId} className="field-label">
                Senha de administração
              </label>
              <input
                id={codeId}
                type="password"
                className="admin-code-input"
                value={adminCodeInput}
                onChange={(event) => setAdminCodeInput(event.target.value)}
                autoComplete="current-password"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Informe ADMIN_ACCESS_CODE"
                required
              />
            </div>
            <FeedbackAlert variant="error" message={error} />
            <button type="submit" className="primary-button" disabled={loading}>
              <LockIcon size={18} />
              {loading ? 'Entrando...' : 'Entrar no painel'}
            </button>
          </form>
        ) : (
          <div className="admin-grid">
            <div className="admin-col">
              <div className="admin-section-head">
                <h2 className="admin-section-title">Apartamentos registrados ({units.length})</h2>
                <button
                  type="button"
                  className="admin-refresh-btn"
                  onClick={() => loadUnits(activeCode)}
                  disabled={loading}
                >
                  <RefreshIcon size={14} />
                  {loading ? 'Atualizando...' : 'Atualizar'}
                </button>
              </div>

              <div className="admin-security-pills">
                <span
                  className={
                    flags.requireQrToken
                      ? 'admin-pill admin-pill-on'
                      : 'admin-pill admin-pill-off'
                  }
                >
                  Token QR: {flags.requireQrToken ? 'Ativo' : 'Opcional (desligado)'}
                </span>
                <span
                  className={
                    flags.requireLocation
                      ? 'admin-pill admin-pill-on'
                      : 'admin-pill admin-pill-off'
                  }
                >
                  Localização: {flags.requireLocation ? 'Ativa' : 'Opcional (desligada)'}
                </span>
              </div>

              <FeedbackAlert variant="success" message={success} />
              <FeedbackAlert variant="error" message={error} />

              <AdminUnitList units={units} busyKey={busyKey} onReset={handleReset} />
            </div>

            <div className="admin-col admin-col-right">
              <PrintableDoorQrCard
                buildingName={config.buildingName}
                requireQrToken={flags.requireQrToken}
              />
            </div>
          </div>
        )}
      </section>

      <footer className="app-footer">
        <Link to="/imaculadaconceicao" className="app-footer-link">
          Voltar ao início
        </Link>
        {activeCode ? (
          <button
            type="button"
            className="admin-logout-btn"
            onClick={() => {
              setActiveCode('');
              setUnits([]);
              setSuccess('');
              setError('');
            }}
          >
            Sair do painel
          </button>
        ) : null}
      </footer>
    </main>
  );
}
