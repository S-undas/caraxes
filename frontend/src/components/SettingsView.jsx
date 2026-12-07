import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import {
  Lock,
  Clock,
  KeyRound,
  FolderOpen,
  ZoomIn,
  Settings as SettingsIcon,
} from "lucide-react";
import PageHeader from "./ui/PageHeader";
import Button from "./ui/Button";
import Select from "./ui/Select";
import ChangePasswordModal from "./ChangePasswordModal";
import { useToast } from "./ui/toastContext";
import { INTERFACE_SIZES } from "../utils/interfaceSize";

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

function SettingsView({
  onLock,
  autoLockMinutes,
  setAutoLockMinutes,
  interfaceSize,
}) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [vaultFolder, setVaultFolder] = useState("");
  const toast = useToast();

  useEffect(() => {
    invoke("vault_folder_cmd").then(setVaultFolder, () => {});
  }, []);

  async function handleCopyFolder() {
    await writeText(vaultFolder);
    toast("Folder path copied");
  }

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

      <section className="cx-settings" aria-label="Display">
        <h2 className="cx-settings__title">Display</h2>
        <div className="cx-settings__group">
          <SettingRow
            icon={ZoomIn}
            title="Interface size"
            description="Zoom the app in or out. Shortcuts: Ctrl +, Ctrl −, and Ctrl 0 to reset."
          >
            <Select
              label="Interface size"
              value={String(interfaceSize.chosen ?? "auto")}
              onChange={(value) =>
                interfaceSize.setChosen(value === "auto" ? null : Number(value))
              }
              options={[
                {
                  value: "auto",
                  label: `Automatic (${interfaceSize.automatic}%)`,
                },
                ...INTERFACE_SIZES.map((size) => ({
                  value: String(size),
                  label: `${size}%`,
                })),
              ]}
            />
          </SettingRow>
        </div>
      </section>

      <section className="cx-settings" aria-label="Backup">
        <h2 className="cx-settings__title">Backup</h2>
        <div className="cx-settings__group">
          <SettingRow
            icon={FolderOpen}
            title="Vault folder"
            description="Everything you save is stored, encrypted, in this folder. To back it up, copy vault.caraxes, vault.salt and vault.hash somewhere safe. A lost master password cannot be recovered."
          >
            <Button variant="ghost" onClick={handleCopyFolder} disabled={!vaultFolder}>
              Copy path
            </Button>
          </SettingRow>
          {vaultFolder && (
            <p className="cx-setting__path">{vaultFolder}</p>
          )}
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
