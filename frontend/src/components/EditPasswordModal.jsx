import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { Copy, Eye, EyeOff, Check, Trash2 } from "lucide-react";
import vaultIcon from "../assets/vault-icon.png";

function EditPasswordModal({
  isOpen,
  onClose,
  site,
  masterPassword,
  onSaved,
  onDeleteRequest,
}) {
  const [entry, setEntry] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [editedPassword, setEditedPassword] = useState("");
  const [editedUsername, setEditedUsername] = useState("");
  const [strength, setStrength] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && site) {
      invoke("get_entry", { password: masterPassword, site })
        .then((result) => {
          setEntry(result);
          setEditedPassword(result.password);
          setEditedUsername(result.username);
          setError("");
        })
        .catch((err) => {
          setEntry(null);
          setError(err);
        });
    }
  }, [isOpen, site, masterPassword]);

  useEffect(() => {
    if (editedPassword) {
      invoke("password_strength_cmd", { password: editedPassword }).then(
        setStrength,
      );
    }
  }, [editedPassword]);

  if (!isOpen) return null;

  const strengthColor =
    strength === "Strong"
      ? "var(--success)"
      : strength === "Medium"
        ? "var(--warning)"
        : "var(--error)";
  const strengthPercent =
    strength === "Strong" ? 100 : strength === "Medium" ? 60 : 25;

  async function handleCopy() {
    await writeText(entry.password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  async function handleSave() {
    setError("");
    try {
      await invoke("update_entry_full", {
        password: masterPassword,
        site,
        newUsername: editedUsername,
        newPassword: editedPassword,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err);
    }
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
            <h2>Edit Password</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        {!entry && !error && <p>Loading...</p>}
        {error && <p style={{ color: "var(--error)" }}>{error}</p>}

        {entry && (
          <>
            <label>Website</label>
            <input value={entry.site} readOnly />

            <label>Username / Email</label>
            <input
              value={editedUsername}
              onChange={(e) => setEditedUsername(e.target.value)}
            />

            <label>Password</label>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                value={editedPassword}
                onChange={(e) => setEditedPassword(e.target.value)}
              />
              <button
                className="icon-btn"
                onClick={() => setShowPassword(!showPassword)}
                title="Show password"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              <button
                className="icon-btn"
                onClick={handleCopy}
                title="Copy password"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>

            {strength && (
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

            <div className="modal-actions">
              <button className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                className="btn-danger"
                onClick={() => {
                  onDeleteRequest(site);
                  onClose();
                }}
              >
                <Trash2 size={14} />
                Delete
              </button>
              <button onClick={handleSave}>Save Changes</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default EditPasswordModal;
