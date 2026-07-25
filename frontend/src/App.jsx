import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Employees from "./pages/Employees";
import MyClients from "./pages/MyClients";
import Trades from "./pages/Trades";
import Incentives from "./pages/Incentives";
import "./App.css";

function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <Navbar
        drawerOpen={drawerOpen}
        onDrawerToggle={() => setDrawerOpen((open) => !open)}
        onNavigate={() => {
          setDrawerOpen(false);
          setSearch("");
        }}
        search={search}
        onSearch={setSearch}
        theme={theme}
        onThemeToggle={() => setTheme((current) => current === "light" ? "dark" : "light")}
      />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients search={search} />} />
          <Route path="/employees" element={<Employees search={search} />} />
          <Route path="/my-clients" element={<MyClients search={search} />} />
          <Route path="/trades" element={<Trades search={search} />} />
          <Route path="/incentives" element={<Incentives search={search} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;