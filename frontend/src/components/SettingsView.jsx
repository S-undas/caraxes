import { Lock, Clock, Settings as SettingsIcon } from "lucide-react";

function SettingsView({ onLock, autoLockMinutes, setAutoLockMinutes }) {
  return (
    <div>
      <div className="view-header">
        <div className="view-header-icon view-header-icon-neutral">
          <SettingsIcon size={20} />
        </div>
        <div>
          <h1>Settings</h1>
          <p>Customize Caraxes to your liking.</p>
        </div>
      </div>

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
      </div>
    </div>
  );
}

export default SettingsView;
