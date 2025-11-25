import { Link, NavLink, Route, Routes } from "react-router-dom";
import "./App.css";
import { HomePage } from "./pages/HomePage";
import { SubfinderPage } from "./pages/SubfinderPage";
import { HttpxPage } from "./pages/HttpxPage";
import { BugscannerPage } from "./pages/BugscannerPage";

function App() {
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-main">Cartenz VPN</span>
          <span className="brand-sub">Recon & Bughost Panel</span>
        </Link>

        <nav className="nav">
          <NavLink
            to="/subfinder"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Subfinder
          </NavLink>
          <NavLink
            to="/httpx"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            httpx
          </NavLink>
          <NavLink
            to="/bugscanner"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Bugscanner
          </NavLink>
        </nav>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/subfinder" element={<SubfinderPage />} />
          <Route path="/httpx" element={<HttpxPage />} />
          <Route path="/bugscanner" element={<BugscannerPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
