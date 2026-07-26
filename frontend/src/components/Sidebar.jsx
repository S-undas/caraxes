import {
  Shield,
  Star,
  Lock,
  FileText,
  CreditCard,
  User,
  Settings,
  Trash2,
} from "lucide-react";
import logo from "../assets/logo.png";

function Sidebar({ activeView, setActiveView, stats }) {
  const navItems = [
    { label: "Vault", key: "vault", icon: Shield },
    { label: "Favorites", key: "favorites", icon: Star },
    { label: "Passwords", key: "passwords", icon: Lock },
    { label: "Secure Notes", key: "notes", icon: FileText },
    { label: "Cards", key: "cards", icon: CreditCard },
    { label: "Identities", key: "identities", icon: User },
  ];

  const bottomItems = [
    { label: "Settings", key: "settings", icon: Settings },
    { label: "Trash", key: "trash", icon: Trash2 },
  ];

  const total = stats ? stats[0] : 0;
  const fillPercent = Math.min((total / 100) * 100, 100);

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <img src={logo} alt="Caraxes" className="sidebar-logo-img" />
        <h2 className="auth-title">CARAXES</h2>
        <p className="auth-subtitle">SECURE VAULT</p>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`sidebar-item ${activeView === item.key ? "active" : ""}`}
              onClick={() => setActiveView(item.key)}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`sidebar-item ${activeView === item.key ? "active" : ""}`}
              onClick={() => setActiveView(item.key)}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </div>
          );
        })}

        <div className="storage-indicator">
          <p className="storage-label">
            <span>PASSWORDS</span>
            <span>{total}</span>
          </p>
          <div className="storage-bar">
            <div
              className="storage-fill"
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
