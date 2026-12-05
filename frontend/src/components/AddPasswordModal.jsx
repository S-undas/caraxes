import { useState } from "react";
import { KeyRound, Sparkles } from "lucide-react";
import PasswordGeneratorModal from "./PasswordGeneratorModal";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import TextField from "./ui/TextField";
import PasswordField from "./ui/PasswordField";
import StrengthBar from "./ui/StrengthBar";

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
  const [showGenerator, setShowGenerator] = useState(false);
  const [validationError, setValidationError] = useState("");

  function handleSave() {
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

  function handleClose() {
    setValidationError("");
    onClose();
  }

  function handleEnter(e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      e.preventDefault();
      handleSave();
    }
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        icon={KeyRound}
        title="Add password"
        subtitle="Encrypted and stored only on this device."
        suspendKeys={showGenerator}
        footer={
          <>
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save password</Button>
          </>
        }
      >
        <div className="cx-modal__fields" onKeyDown={handleEnter}>
          <TextField
            label="Website"
            placeholder="example.com"
            value={newSite}
            onChange={(e) => setNewSite(e.target.value)}
            data-autofocus
          />

          <TextField
            label="Username or email"
            placeholder="you@example.com"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
          />

          <div>
            <PasswordField
              label="Password"
              placeholder="Enter or generate a password"
              value={newEntryPassword}
              onChange={(e) => setNewEntryPassword(e.target.value)}
              right={
                <button
                  type="button"
                  className="cx-chip"
                  onClick={() => setShowGenerator(true)}
                >
                  <Sparkles size={13} />
                  Generate
                </button>
              }
            />
            <StrengthBar password={newEntryPassword} />
          </div>

          {(validationError || error) && (
            <p className="cx-error" role="alert">
              {validationError || error}
            </p>
          )}
        </div>
      </Modal>

      <PasswordGeneratorModal
        isOpen={showGenerator}
        onClose={() => setShowGenerator(false)}
        onUsePassword={(pw) => setNewEntryPassword(pw)}
      />
    </>
  );
}

export default AddPasswordModal;
