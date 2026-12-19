import { useState } from "react";
import { Menu, Moon, Sun, Wind, X } from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "map-section", label: "Explore Map" },
  { id: "comparison", label: "Compare Grounds" },
  { id: "analytics", label: "Analytics" },
  { id: "about", label: "About" },
];

export default function Navbar({
  dataMode,
  apiSource,
  darkMode,
  onToggleDarkMode,
  activeSection,
  onNavigate,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLive = dataMode === "live";
  const isError = dataMode === "error";

  const statusLabel = isLive
    ? apiSource === "dynamodb"
      ? "LIVE · DYNAMODB"
      : "LIVE · CPCB"
    : isError
      ? "DEMO FALLBACK"
      : "DEMO MODE";

  const handleLinkClick = (id) => {
    setMobileOpen(false);
    if (onNavigate) onNavigate(id);
  };

  return (
    <header className="navbar">
      <a
        href="#overview"
        className="brand"
        onClick={() => handleLinkClick("overview")}
      >
        <div className="brand-logo" aria-hidden="true">
          <Wind size={18} strokeWidth={2.2} />
        </div>
        <div>
          <span className="brand-name">Clear Air Window</span>
          <span className="brand-caption">ENVIRONMENTAL INTELLIGENCE</span>
        </div>
      </a>

      <nav className="nav-links" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={activeSection === item.id ? "nav-active" : ""}
            onClick={() => handleLinkClick(item.id)}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="nav-actions">
        <div
          className={`header-status ${
            isLive ? "status-live" : isError ? "status-warn" : "status-demo"
          }`}
          title="Current data source status"
        >
          <span className="status-dot" />
          <span>{statusLabel}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          title={darkMode ? "Light mode" : "Dark mode"}
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <nav className="mobile-nav-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? "nav-active" : ""}
                onClick={() => handleLinkClick(item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mobile-drawer-footer">
            <span
              className={`header-status ${
                isLive ? "status-live" : isError ? "status-warn" : "status-demo"
              }`}
            >
              <span className="status-dot" />
              {statusLabel}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
