import { Check, Lock, ShieldCheck } from "lucide-react";
import logo from "../assets/logo.png";

function VaultCreatedPage({ onContinue }) {
  return (
    <div className="auth-screen">
      <div className="auth-card">
        <img src={logo} alt="Caraxes" className="auth-logo-img" />
        <h1 className="auth-title">CARAXES</h1>
        <p className="auth-subtitle">SECURE VAULT</p>

        <div className="success-icon">
          <Check size={36} />
        </div>

        <h2 className="success-heading">Vault Created Successfully</h2>
        <p className="success-subtext">Your encrypted vault is ready.</p>

        <div className="success-divider">
          <span className="success-divider-dot">✦</span>
        </div>

        <p className="success-description">
          All set. Everything from here is encrypted and stored only on your
          device.
        </p>

        <button className="success-unlock-btn" onClick={onContinue}>
          <Lock size={16} />
          Unlock Vault
        </button>

        <p className="success-footnote">
          <ShieldCheck size={14} />
          Continue to unlock your vault for the first time.
        </p>
      </div>
    </div>
  );
}

export default VaultCreatedPage;
