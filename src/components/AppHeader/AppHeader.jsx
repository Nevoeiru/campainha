import './AppHeader.css';

export default function AppHeader({ icon, title, subtitle }) {
  return (
    <header className="app-header">
      <div className="app-header-badge" aria-hidden="true">
        {icon}
      </div>
      <div className="app-header-copy">
        <h1 className="app-header-title">{title}</h1>
        {subtitle ? <p className="app-header-subtitle">{subtitle}</p> : null}
      </div>
    </header>
  );
}
