import { useEffect } from "react";
import {
  Shield,
  Star,
  FileText,
  CreditCard,
  User,
  Settings,
  Trash2,
  Lock,
} from "lucide-react";
import brandMark from "../assets/brand-mark.png";
import useDiscardGuard from "./useDiscardGuard";

const PRIMARY = [
  { label: "Vault", key: "vault", icon: Shield, count: "vault" },
  { label: "Favorites", key: "favorites", icon: Star, count: "favorites" },
];

const COLLECTIONS = [
  { label: "Secure Notes", key: "notes", icon: FileText, count: "notes" },
  { label: "Cards", key: "cards", icon: CreditCard, count: "cards" },
  { label: "Identities", key: "identities", icon: User, count: "identities" },
];

const FOOTER = [
  { label: "Trash", key: "trash", icon: Trash2, count: "trash" },
  { label: "Settings", key: "settings", icon: Settings },
];

function NavItem({ item, active, count, onSelect }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      className={`cx-nav__item ${active ? "is-active" : ""}`}
      aria-current={active ? "page" : undefined}
      title={item.label}
      onClick={() => onSelect(item.key)}
    >
      <Icon className="cx-icon" size={18} />
      <span>{item.label}</span>
      {item.count && <span className="cx-nav__count">{count}</span>}
    </button>
  );
}

function Sidebar({ activeView, setActiveView, counts, onLock, autoLockMinutes }) {
  const [guard, discardModal] = useDiscardGuard();

  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
        e.preventDefault();
        onLock();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onLock]);

  const renderGroup = (items) =>
    items.map((item) => (
      <NavItem
        key={item.key}
        item={item}
        active={activeView === item.key}
        count={item.count ? counts[item.count] : undefined}
        onSelect={(key) => guard(() => setActiveView(key))}
      />
    ));

  return (
    <aside className="cx-sidebar">
      <div className="cx-brand">
        <img src={brandMark} alt="Caraxes" />
        <div className="cx-brand__text">
          <div className="cx-brand__word">CARAXES</div>
          <div className="cx-brand__tag">SECURE VAULT</div>
        </div>
      </div>

      <div className="cx-nav__label">
        <span>VAULT</span>
      </div>
      <nav className="cx-nav" aria-label="Vault">
        {renderGroup(PRIMARY)}
      </nav>

      <div className="cx-nav__label">
        <span>COLLECTIONS</span>
      </div>
      <nav className="cx-nav" aria-label="Collections">
        {renderGroup(COLLECTIONS)}
      </nav>

      <div className="cx-sidebar__spacer" />

      <nav className="cx-nav" aria-label="App">
        {renderGroup(FOOTER)}
      </nav>

      <button
        type="button"
        className="cx-lock"
        title="Lock vault (Ctrl+L)"
        onClick={onLock}
      >
        <Lock className="cx-icon" size={18} />
        <span>Lock vault</span>
        <span className="cx-kbd">Ctrl L</span>
      </button>
      <div className={`cx-autolock ${autoLockMinutes === 0 ? "is-off" : ""}`}>
        <i />
        {autoLockMinutes === 0
          ? "Auto-lock is off"
          : `Auto-locks after ${autoLockMinutes} min idle`}
      </div>

      {discardModal}
    </aside>
  );
}

export default Sidebar;
