import { ShieldCheck } from "lucide-react";
import AuthCard from "../components/AuthCard";
import Button from "../components/ui/Button";
import PasswordField from "../components/ui/PasswordField";

function UnlockPage({ password, setPassword, onUnlock, busy, error }) {
  return (
    <AuthCard title="Unlock your vault">
      <div className="cx-authcard__body">
        <PasswordField
          label="Master password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !busy && onUnlock()}
          autoFocus
        />

        {error && (
          <p className="cx-error" role="alert">
            {error}
          </p>
        )}

        <Button block onClick={onUnlock} disabled={busy}>
          {busy ? "Unlocking…" : "Unlock"}
        </Button>

        <p className="cx-authcard__note">
          <ShieldCheck size={14} />
          There is no password recovery, so keep your master password safe.
        </p>
      </div>
    </AuthCard>
  );
}

export default UnlockPage;
