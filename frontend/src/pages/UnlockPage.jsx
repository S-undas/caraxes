import AuthCard from "../components/AuthCard";
import PasswordInput from "../components/PasswordInput";

function UnlockPage({
  password,
  setPassword,
  onUnlock,
  error,
  hideForgotPassword,
}) {
  return (
    <AuthCard title="Unlock Your Vault" subtitle="SECURE VAULT">
      <PasswordInput
        label="Master Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onEnter={onUnlock}
        autoFocus={true}
      />
      {!hideForgotPassword && <p className="auth-forgot">Forgot Password?</p>}
      <button onClick={onUnlock} style={{ width: "100%" }}>
        Unlock
      </button>
      {error && (
        <p style={{ color: "var(--error)", marginTop: "16px" }}>{error}</p>
      )}
    </AuthCard>
  );
}

export default UnlockPage;
