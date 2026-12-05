import { Check, Lock, ShieldCheck } from "lucide-react";
import AuthCard from "../components/AuthCard";
import Button from "../components/ui/Button";

function VaultCreatedPage({ onContinue }) {
  return (
    <AuthCard title="Vault created">
      <div className="cx-authcard__body cx-authcard__body--center">
        <div className="cx-authcard__success">
          <Check size={30} />
        </div>

        <p className="cx-authcard__text">
          Your encrypted vault is ready. Everything from here is encrypted and
          stored only on your device.
        </p>

        <Button block icon={Lock} onClick={onContinue} data-autofocus>
          Unlock vault
        </Button>

        <p className="cx-authcard__note">
          <ShieldCheck size={14} />
          Continue to unlock your vault for the first time.
        </p>
      </div>
    </AuthCard>
  );
}

export default VaultCreatedPage;
