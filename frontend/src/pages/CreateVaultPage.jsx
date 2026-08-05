import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import AuthCard from "../components/AuthCard";
import PasswordInput from "../components/PasswordInput";

function CreateVaultPage({ password, setPassword, onCreate, error }) {
  const [confirmPassword, setConfirmPassword] = useState("");
  const [strength, setStrength] = useState("");

  useEffect(() => {
    if (password) {
      invoke("password_strength_cmd", { password }).then(setStrength);
    }
  }, [password]);

  const hasMinLength = password.length >= 8;
  const hasNumberAndSymbol =
    /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const canCreate = hasMinLength && passwordsMatch;
  const strengthColor =
    strength === "Strong"
      ? "var(--success)"
      : strength === "Medium"
        ? "var(--warning)"
        : "var(--error)";
  const [validationMessage, setValidationMessage] = useState("");
  const [pressed, setPressed] = useState(false);

  function handleCreateClick() {
    setPressed(true);
    setTimeout(() => setPressed(false), 150);

    if (!canCreate) {
      setValidationMessage(
        "Please meet all password requirements before continuing.",
      );
      return;
    }

    setValidationMessage("");
    onCreate();
  }

  return (
    <AuthCard title="Create Your Vault" subtitle="SECURE VAULT">
      <PasswordInput
        label="Master Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus={true}
      />
      <PasswordInput
        label="Confirm Master Password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        onEnter={handleCreateClick}
      />

      {password && strength && (
        <p
          style={{
            color: strengthColor,
            fontSize: "13px",
            marginBottom: "12px",
          }}
        >
          Strength: {strength}
        </p>
      )}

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

      <button
        className={pressed ? "btn-pressed" : ""}
        onClick={handleCreateClick}
        style={{ width: "100%" }}
      >
        Create Vault
      </button>
      {validationMessage && (
        <p style={{ color: "var(--error)", marginTop: "16px" }}>
          {validationMessage}
        </p>
      )}
      {error && (
        <p style={{ color: "var(--error)", marginTop: "16px" }}>{error}</p>
      )}
    </AuthCard>
  );
}

export default CreateVaultPage;
