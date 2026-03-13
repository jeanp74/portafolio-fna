import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/consignaciones', label: 'Consignaciones' },
  { to: '/consignaciones/nueva', label: 'Nueva consignacion' },
  { to: '/consignaciones/importar', label: 'Importar' },
  { to: '/perfil', label: 'Perfil' },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-card">
          <p className="eyebrow">FNA Banking Flow</p>
          <h1>Consignaciones</h1>
          <p className="brand-copy">
            Controla depositos, evidencia PDF y alertas operativas desde un solo panel.
          </p>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
              to={item.to}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="profile-card">
          <span className="profile-label">Sesion activa</span>
          <strong>{user?.nombre}</strong>
          <small>{user?.email}</small>
          <button className="ghost-button" onClick={handleLogout} type="button">
            Cerrar sesion
          </button>
        </div>
      </aside>

      <main className="content-panel">
        <Outlet />
      </main>
    </div>
  );
}
