import { useState } from "react";
import { Lock, Clock, KeyRound, Settings as SettingsIcon } from "lucide-react";
import ChangePasswordModal from "./ChangePasswordModal";

function SettingsView({ onLock, autoLockMinutes, setAutoLockMinutes }) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [changedMessage, setChangedMessage] = useState("");

  function handleChanged() {
    setChangedMessage("Master password updated successfully.");
    setTimeout(() => setChangedMessage(""), 4000);
  }

  return (
    <div>
      <div className="view-header">
        <SettingsIcon size={22} color="var(--accent)" />
        <div>
          <h1>Settings</h1>
          <p>Customize Caraxes to your liking.</p>
        </div>
      </div>

      {changedMessage && (
        <p style={{ color: "var(--success)", marginBottom: "12px" }}>
          {changedMessage}
        </p>
      )}

      <div className="settings-list">
        <div className="settings-row">
          <div className="settings-row-left">
            <div className="settings-row-icon">
              <Lock size={16} />
            </div>
            <div>
              <p className="settings-row-title">Lock Vault</p>
              <p className="settings-row-desc">
                Immediately lock your vault and return to the unlock screen.
              </p>
            </div>
          </div>
          <button onClick={onLock}>Lock Now</button>
        </div>

        <div className="settings-row">
          <div className="settings-row-left">
            <div className="settings-row-icon">
              <Clock size={16} />
            </div>
            <div>
              <p className="settings-row-title">Auto Lock</p>
              <p className="settings-row-desc">
                Automatically lock the vault after a period of inactivity.
              </p>
            </div>
          </div>
          <select
            value={autoLockMinutes}
            onChange={(e) => setAutoLockMinutes(Number(e.target.value))}
          >
            <option value={1}>1 minute</option>
            <option value={5}>5 minutes</option>
            <option value={15}>15 minutes</option>
            <option value={0}>Never</option>
          </select>
        </div>

        <div className="settings-row">
          <div className="settings-row-left">
            <div className="settings-row-icon">
              <KeyRound size={16} />
            </div>
            <div>
              <p className="settings-row-title">Master Password</p>
              <p className="settings-row-desc">
                Change the password used to unlock your vault.
              </p>
            </div>
          </div>
          <button onClick={() => setShowChangePassword(true)}>
            Change Password
          </button>
        </div>
      </div>

      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        onChanged={handleChanged}
      />
    </div>
  );
}

export default SettingsView;
