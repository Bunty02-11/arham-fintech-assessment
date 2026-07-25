import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "⌂" },
  { to: "/clients", label: "Clients", icon: "◉" },
  { to: "/employees", label: "Employees", icon: "♙" },
  { to: "/my-clients", label: "My Clients", icon: "◎" },
  { to: "/trades", label: "Trades", icon: "↗" },
  { to: "/incentives", label: "Incentives", icon: "◇" },
];

function Navbar({ drawerOpen, onDrawerToggle, onNavigate, search, onSearch, theme, onThemeToggle }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <header className="topbar">
        <div className="topbar-start">
          <button
            className="icon-button menu-button"
            onClick={onDrawerToggle}
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="greeting">
            <strong>{greeting}</strong>
            <span>Welcome to Arham Fintech</span>
          </div>
        </div>

        <div className="topbar-actions">
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search current page..."
              aria-label="Search current page"
            />
          </label>
          <button
            className="icon-button theme-button"
            onClick={onThemeToggle}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? "☾" : "☀"}
          </button>
        </div>
      </header>

      <div
        className={`drawer-backdrop ${drawerOpen ? "visible" : ""}`}
        onClick={onDrawerToggle}
        aria-hidden="true"
      />
      <aside className={`drawer ${drawerOpen ? "open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="drawer-brand">
          <div className="brand-mark">A</div>
          <div>
            <strong>Arham Fintech</strong>
            <span>Internal Portal</span>
          </div>
          <button className="drawer-close" onClick={onDrawerToggle} aria-label="Close navigation">
            ×
          </button>
        </div>
        <nav className="drawer-nav" aria-label="Main navigation">
          <p>MENU</p>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              onClick={onNavigate}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="drawer-footer">
          <div className="avatar">AU</div>
          <div>
            <strong>Admin User</strong>
            <span>Administrator</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Navbar;
