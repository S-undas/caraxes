import { useState } from "react";
import { Lock, Clock, KeyRound, Settings as SettingsIcon } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import Button from "./ui/Button";
import Select from "./ui/Select";
import ChangePasswordModal from "./ChangePasswordModal";
import { useToast } from "./ui/toastContext";

const AUTO_LOCK_OPTIONS = [
  { value: "1", label: "1 minute" },
  { value: "5", label: "5 minutes" },
  { value: "15", label: "15 minutes" },
  { value: "0", label: "Never" },
];

function SettingRow({ icon: Icon, title, description, children }) {
  return (
    <div className="cx-setting">
      <div className="cx-setting__icon">
        <Icon className="cx-icon" size={18} />
      </div>
      <div className="cx-setting__text">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}

function SettingsView({ onLock, autoLockMinutes, setAutoLockMinutes }) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const toast = useToast();

  return (
    <div className="cx-page">
      <PageHeader
        icon={SettingsIcon}
        title="Settings"
        subtitle="Customize Caraxes to your liking."
      />

      <section className="cx-settings" aria-label="Security">
        <h2 className="cx-settings__title">Security</h2>
        <div className="cx-settings__group">
          <SettingRow
            icon={Lock}
            title="Lock vault"
            description="Immediately lock your vault and return to the unlock screen."
          >
            <Button onClick={onLock}>Lock now</Button>
          </SettingRow>

          <SettingRow
            icon={Clock}
            title="Auto lock"
            description="Automatically lock the vault after a period of inactivity."
          >
            <Select
              label="Auto lock"
              value={String(autoLockMinutes)}
              onChange={(value) => setAutoLockMinutes(Number(value))}
              options={AUTO_LOCK_OPTIONS}
            />
          </SettingRow>

          <SettingRow
            icon={KeyRound}
            title="Master password"
            description="Change the password used to unlock your vault."
          >
            <Button variant="ghost" onClick={() => setShowChangePassword(true)}>
              Change password
            </Button>
          </SettingRow>
        </div>
      </section>

      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        onChanged={() => toast("Master password updated")}
      />
    </div>
  );
}

export default SettingsView;
