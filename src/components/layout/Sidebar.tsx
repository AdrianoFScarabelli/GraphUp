import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const links = [
  { to: "/app", label: "Dashboard", end: true },
  { to: "/app/transacoes", label: "Transações" },
  { to: "/app/categorias", label: "Categorias" },
  { to: "/app/relatorios", label: "Relatórios" },
  { to: "/app/configuracoes", label: "Configurações" },
];

export function Sidebar() {

  const { user, isDemo, logout } = useAuth();

  return (
    <aside className="sidebar">
      <img className="sidebar-brand" src="src/assets/logoHorizontal.png" alt="imagem da logo horizontal" />
      <nav className="sidebar-nav">
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="sidebar-user">
          {isDemo ? "Conta demo" : (user?.displayName ?? user?.email)}
        </span>
        <button type="button" className="button-ghost" onClick={logout}>
          Sair
        </button>
      </div>
    </aside>
  );
}