import { useState } from "react";
import AuthCard from "../components/AuthCard";
import Button from "../components/ui/Button";
import PasswordField from "../components/ui/PasswordField";
import PasswordChecklist from "../components/ui/PasswordChecklist";
import StrengthBar from "../components/ui/StrengthBar";
import { getPasswordChecks } from "../utils/passwordRules";

function CreateVaultPage({ password, setPassword, onCreate, busy, error }) {
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationMessage, setValidationMessage] = useState("");

  const checks = getPasswordChecks(password, confirmPassword);
  const canCreate =
    checks.hasMinLength &&
    checks.hasLetterNumberSymbol &&
    checks.passwordsMatch;

  function handleCreateClick() {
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
    <AuthCard title="Create your vault">
      <div className="cx-authcard__body">
        <div>
          <PasswordField
            label="Master password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          <StrengthBar password={password} />
        </div>

        <PasswordField
          label="Confirm master password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !busy && handleCreateClick()}
        />

        <PasswordChecklist checks={checks} />

        {(validationMessage || error) && (
          <p className="cx-error" role="alert">
            {validationMessage || error}
          </p>
        )}

        <Button block onClick={handleCreateClick} disabled={busy}>
          {busy ? "Creating…" : "Create vault"}
        </Button>
      </div>
    </AuthCard>
  );
}

export default CreateVaultPage;
