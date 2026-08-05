import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Key } from "lucide-react";
import vaultIcon from "../assets/vault-icon.png";
import PasswordGeneratorModal from "./PasswordGeneratorModal";
import PasswordInput from "./PasswordInput";

function AddPasswordModal({
  isOpen,
  onClose,
  newSite,
  setNewSite,
  newUsername,
  setNewUsername,
  newEntryPassword,
  setNewEntryPassword,
  onAdd,
  error,
}) {
  const [strength, setStrength] = useState("");
  const [showGenerator, setShowGenerator] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (newEntryPassword) {
      invoke("password_strength_cmd", { password: newEntryPassword }).then(
        setStrength,
      );
    }
  }, [newEntryPassword]);

  if (!isOpen) return null;

  const strengthColor =
    strength === "Strong"
      ? "var(--success)"
      : strength === "Medium"
        ? "var(--warning)"
        : "var(--error)";
  const strengthPercent =
    strength === "Strong" ? 100 : strength === "Medium" ? 60 : 25;

  function handleSaveClick() {
    if (!newSite.trim()) {
      setValidationError("Website is required.");
      return;
    }

    if (!newUsername.trim()) {
      setValidationError("Username / Email is required.");
      return;
    }

    if (!newEntryPassword.trim()) {
      setValidationError("Password is required.");
      return;
    }

    setValidationError("");
    onAdd();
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
          onClose();
        }
        e.currentTarget.dataset.downOnOverlay = "false";
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-group">
            <img src={vaultIcon} alt="" className="modal-title-icon" />
            <h2>Add New Password</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <label>Website</label>
        <input
          placeholder="example.com"
          value={newSite}
          onChange={(e) => setNewSite(e.target.value)}
        />

        <label>Username / Email</label>
        <input
          placeholder="username@example.com"
          value={newUsername}
          onChange={(e) => setNewUsername(e.target.value)}
        />

        <label>Password</label>
        <PasswordInput
          value={newEntryPassword}
          onChange={(e) => setNewEntryPassword(e.target.value)}
        />

        {newEntryPassword && strength && (
          <div className="strength-row">
            <span>Strength:</span>
            <div className="strength-bar">
              <div
                className="strength-fill"
                style={{
                  width: `${strengthPercent}%`,
                  backgroundColor: strengthColor,
                }}
              />
            </div>
            <span style={{ color: strengthColor }}>{strength}</span>
          </div>
        )}

        <button
          className="generate-trigger-btn"
          onClick={() => setShowGenerator(true)}
        >
          <Key size={16} />
          Generate Password
        </button>

        {(validationError || error) && (
          <p style={{ color: "var(--error)", marginTop: "12px" }}>
            {validationError || error}
          </p>
        )}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button onClick={handleSaveClick}>Save Password</button>
        </div>

        <PasswordGeneratorModal
          isOpen={showGenerator}
          onClose={() => setShowGenerator(false)}
          onUsePassword={(pw) => setNewEntryPassword(pw)}
        />
      </div>
    </div>
  );
}

export default AddPasswordModal;
