import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { KeyRound } from "lucide-react";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import PasswordField from "./ui/PasswordField";
import PasswordChecklist from "./ui/PasswordChecklist";
import { getPasswordChecks } from "../utils/passwordRules";

function ChangePasswordModal({ isOpen, onClose, onChanged }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const checks = getPasswordChecks(newPassword, confirmPassword);

  async function handleSaveClick() {
    if (!oldPassword.trim()) {
      setError("Current password is required.");
      return;
    }
    if (!checks.hasMinLength || !checks.hasLetterNumberSymbol) {
      setError("New password must meet all requirements.");
      return;
    }
    if (!checks.passwordsMatch) {
      setError("New passwords do not match.");
      return;
    }
    setError("");
    try {
      await invoke("change_master_password_cmd", { oldPassword, newPassword });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onChanged();
      onClose();
    } catch (err) {
      setError(err);
    }
  }

  function handleClose() {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    onClose();
  }

  function submitOnEnter(e) {
    if (e.key === "Enter") handleSaveClick();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      icon={KeyRound}
      title="Change master password"
      subtitle="Your vault is re-encrypted with the new password."
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSaveClick}>Change password</Button>
        </>
      }
    >
      <div className="cx-modal__fields">
        <PasswordField
          label="Current password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          onKeyDown={submitOnEnter}
          data-autofocus
        />

        <PasswordField
          label="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          onKeyDown={submitOnEnter}
        />

        <PasswordField
          label="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onKeyDown={submitOnEnter}
        />

        <PasswordChecklist checks={checks} />

        {error && (
          <p className="cx-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

export default ChangePasswordModal;
