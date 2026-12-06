import { useState } from "react";
import { Pin, Trash2 } from "lucide-react";
import {
  FIELD_TYPES,
  getFieldType,
  fieldsFromIdentity,
} from "../utils/identityFields";
import SidePanel from "./ui/SidePanel";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";
import TextField from "./ui/TextField";
import Select from "./ui/Select";
import ConfirmModal from "./ConfirmModal";
import { useReportDirty } from "./ui/dirtyContext";

function IdentityDetailPanel({
  identity,
  onClose,
  onSave,
  onTogglePin,
  onDeleteRequest,
}) {
  const [label, setLabel] = useState(identity ? identity.label : "");
  const [fullName, setFullName] = useState(identity ? identity.full_name : "");
  const [fields, setFields] = useState(fieldsFromIdentity(identity));
  const [error, setError] = useState("");
  const [confirmingTrash, setConfirmingTrash] = useState(false);
  const [initial] = useState(() => JSON.stringify([label, fullName, fields]));

  useReportDirty(JSON.stringify([label, fullName, fields]) !== initial);

  function updateField(index, patch) {
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, ...patch } : f)),
    );
  }

  async function handleSave() {
    if (!label.trim()) {
      setError("Identity name is required.");
      return;
    }
    setError("");
    const result = await onSave(
      identity ? identity.id : null,
      label,
      fullName,
      fields,
    );
    if (result) setError(result);
  }

  return (
    <SidePanel
      title={identity ? "Edit identity" : "New identity"}
      onClose={onClose}
      error={error}
      footer={
        <>
          <span className="cx-panel__meta">
            {identity
              ? `Edited ${new Date(identity.updated_at * 1000).toLocaleString()}`
              : ""}
          </span>
          {identity && (
            <>
              <IconButton
                icon={Pin}
                fillActive
                active={identity.is_favorite}
                aria-pressed={identity.is_favorite}
                label={identity.is_favorite ? "Unpin identity" : "Pin identity"}
                onClick={() => onTogglePin(identity.id)}
              />
              <IconButton
                icon={Trash2}
                label="Move to Trash"
                onClick={() => setConfirmingTrash(true)}
              />
            </>
          )}
          <Button onClick={handleSave}>Save</Button>
        </>
      }
    >
      <TextField
        label="Identity name"
        placeholder="e.g., Personal, Work, Travel"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        autoFocus={!identity}
      />

      <TextField
        label="Full name"
        placeholder="Enter full name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />

      {fields.map((field, i) => {
        const type = getFieldType(field.label);
        const usedElsewhere = fields
          .filter((_, j) => j !== i)
          .map((x) => x.label);
        return (
          <div key={i} className="cx-field">
            <Select
              variant="label"
              label={`Field ${i + 1} type`}
              value={field.label}
              onChange={(value) => updateField(i, { label: value })}
              options={FIELD_TYPES.map((t) => ({
                value: t.label,
                label: t.label,
                disabled: usedElsewhere.includes(t.label),
              }))}
            />
            {type.multiline ? (
              <textarea
                className="cx-textarea cx-textarea--short"
                aria-label={field.label}
                value={field.value}
                onChange={(e) => updateField(i, { value: e.target.value })}
                placeholder={type.placeholder}
              />
            ) : (
              <div className="cx-input">
                <input
                  aria-label={field.label}
                  value={field.value}
                  onChange={(e) => updateField(i, { value: e.target.value })}
                  placeholder={type.placeholder}
                />
              </div>
            )}
          </div>
        );
      })}

      <ConfirmModal
        isOpen={confirmingTrash}
        question="Move to Trash?"
        message="This item will be moved to Trash. You can restore it later."
        confirmLabel="Move to Trash"
        onConfirm={() => {
          setConfirmingTrash(false);
          onDeleteRequest(identity.id);
        }}
        onCancel={() => setConfirmingTrash(false)}
      />
    </SidePanel>
  );
}

export default IdentityDetailPanel;
