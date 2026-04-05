import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import RoleSwitcher from './RoleSwitcher';
import { ROLE_OPTIONS } from '../hooks/useRoleMode';

function AppShell({ role, setRole, roleConfig }) {
  const navigate = useNavigate();

  function handleRoleChange(nextRole) {
    const nextRoleConfig = ROLE_OPTIONS.find((option) => option.id === nextRole);
    setRole(nextRole);

    if (nextRoleConfig) {
      navigate(nextRoleConfig.homePath);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-lockup__logo">
            <img src="/vigil-logo.png" alt="Vigil" />
          </div>

          <div className="brand-lockup__copy">
            <p className="eyebrow">Despacho operacional</p>
            <h1>Centro Operacional</h1>
          </div>
        </div>

        <div className="topbar__status">
          <span className="status-dot" />
          <span>API local pronta</span>
        </div>
      </header>

      <section className="command-strip">
        <div>
          <p className="eyebrow">Perfil ativo</p>
          <strong>{roleConfig.label}</strong>
          <span>{roleConfig.operador}</span>
        </div>

        <RoleSwitcher role={role} onChange={handleRoleChange} />
      </section>

      <main className="screen-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        <NavLink to="/porteiro" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Porteiro
        </NavLink>
        <NavLink to="/mapa" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Mapa
        </NavLink>
        <NavLink to="/supervisor" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Supervisor
        </NavLink>
      </nav>
    </div>
  );
}

export default AppShell;
