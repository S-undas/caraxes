import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { Copy, Pencil, Trash2 } from "lucide-react";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";
import TextField from "./ui/TextField";
import PasswordField from "./ui/PasswordField";
import StrengthBar from "./ui/StrengthBar";
import { useToast } from "./ui/toastContext";

function EditPasswordDialog({ onClose, entry, onSaved, onDeleteRequest }) {
  const toast = useToast();
  const [editedPassword, setEditedPassword] = useState(entry.password);
  const [editedUsername, setEditedUsername] = useState(entry.username);
  const [error, setError] = useState("");

  async function handleCopy() {
    await writeText(editedPassword);
    toast("Password copied");
  }

  async function handleSave() {
    setError("");
    try {
      await invoke("update_entry_full", {
        site: entry.site,
        newUsername: editedUsername,
        newPassword: editedPassword,
      });
      onSaved();
      onClose();
      toast("Changes saved");
    } catch (err) {
      setError(err);
    }
  }

  function handleSaveClick() {
    if (!editedUsername.trim()) {
      setError("Username / Email is required.");
      return;
    }
    if (!editedPassword.trim()) {
      setError("Password is required.");
      return;
    }
    handleSave();
  }

  function handleEnter(e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      e.preventDefault();
      handleSaveClick();
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      icon={Pencil}
      title="Edit password"
      subtitle={entry.site}
      footer={
        <>
          <Button
            variant="danger"
            icon={Trash2}
            className="cx-modal__delete"
            onClick={() => {
              onDeleteRequest(entry.site);
              onClose();
            }}
          >
            Delete
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSaveClick}>Save changes</Button>
        </>
      }
    >
      <div className="cx-modal__fields" onKeyDown={handleEnter}>
        <TextField label="Website" value={entry.site} readOnly />

        <TextField
          label="Username or email"
          value={editedUsername}
          onChange={(e) => setEditedUsername(e.target.value)}
          data-autofocus
        />

        <div>
          <PasswordField
            label="Password"
            value={editedPassword}
            onChange={(e) => setEditedPassword(e.target.value)}
            right={
              <IconButton
                small
                icon={Copy}
                label="Copy password"
                onClick={handleCopy}
              />
            }
          />
          <StrengthBar password={editedPassword} />
        </div>

        {error && (
          <p className="cx-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

function EditPasswordModal({ isOpen, entry, ...props }) {
  if (!isOpen || !entry) return null;
  return <EditPasswordDialog key={entry.site} entry={entry} {...props} />;
}

export default EditPasswordModal;
