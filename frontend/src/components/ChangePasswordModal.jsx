import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import vaultIcon from "../assets/vault-icon.png";
import PasswordInput from "./PasswordInput";

function ChangePasswordModal({ isOpen, onClose, onChanged }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const hasMinLength = newPassword.length >= 8;
  const hasNumberAndSymbol =
    /[0-9]/.test(newPassword) && /[^a-zA-Z0-9]/.test(newPassword);
  const passwordsMatch =
    newPassword.length > 0 && newPassword === confirmPassword;

  async function handleSaveClick() {
    if (!oldPassword.trim()) {
      setError("Current password is required.");
      return;
    }
    if (!hasMinLength || !hasNumberAndSymbol) {
      setError("New password must meet all requirements.");
      return;
    }
    if (!passwordsMatch) {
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

  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget)
          e.currentTarget.dataset.downOnOverlay = "true";
      }}
      onClick={(e) => {
        if (
          e.target === e.currentTarget &&
          e.currentTarget.dataset.downOnOverlay === "true"
        ) {
          handleClose();
        }
        e.currentTarget.dataset.downOnOverlay = "false";
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-group">
            <img src={vaultIcon} alt="" className="modal-title-icon" />
            <h2>Change Master Password</h2>
          </div>
          <button className="modal-close" onClick={handleClose}>
            ×
          </button>
        </div>

        <label>Current Password</label>
        <PasswordInput
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
        />

        <label>New Password</label>
        <PasswordInput
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <label>Confirm New Password</label>
        <PasswordInput
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onEnter={handleSaveClick}
        />

        <ul className="validation-list">
          <li className={hasMinLength ? "valid" : ""}>
            {hasMinLength ? "✓" : "○"} At least 8 characters
          </li>
          <li className={hasNumberAndSymbol ? "valid" : ""}>
            {hasNumberAndSymbol ? "✓" : "○"} Include numbers and symbols
          </li>
          <li className={passwordsMatch ? "valid" : ""}>
            {passwordsMatch ? "✓" : "○"} Passwords match
          </li>
        </ul>

        {error && (
          <p style={{ color: "var(--error)", marginTop: "12px" }}>{error}</p>
        )}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={handleClose}>
            Cancel
          </button>
          <button onClick={handleSaveClick}>Change Password</button>
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordModal;
