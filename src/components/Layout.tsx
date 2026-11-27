import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '../theme/ThemeContext';

// Estrutura comum a todas as páginas: barra superior + conteúdo
export default function Layout() {
  const { isDark, toggle } = useTheme();

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">🚗 FleetManager</span>
          <nav className="nav">
            <NavLink to="/" end>
              Dashboard
            </NavLink>
            <NavLink to="/vehicles">Veículos</NavLink>
            <NavLink to="/drivers">Motoristas</NavLink>
          </nav>
          <button
            className="icon-btn"
            onClick={toggle}
            aria-label="Alternar tema claro/escuro"
            title="Alternar tema"
          >
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
