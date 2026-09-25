import { useState } from "react";
import { ArrowLeft, Pin, Trash2 } from "lucide-react";
import { FIELD_TYPES, getFieldType, fieldsFromIdentity } from "../utils/identityFields";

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

  function updateField(index, patch) {
    setFields((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  }

  function handleSave() {
    if (!label.trim()) {
      setError("Identity name is required.");
      return;
    }
    setError("");
    onSave(identity ? identity.label : null, label, fullName, fields);
  }

  return (
    <div className="note-panel">
      <div className="note-panel-header">
        <button className="icon-btn" onClick={onClose} title="Back">
          <ArrowLeft size={16} />
        </button>
        <h2 className="note-panel-title">
          {identity ? identity.label : "New Identity"}
        </h2>
      </div>

      <label>Identity Name</label>
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="e.g., Personal, Work, Travel"
      />
      <label>Full Name</label>
      <input
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Enter full name"
      />

      {fields.map((f, i) => {
        const type = getFieldType(f.label);
        const usedElsewhere = fields.filter((_, j) => j !== i).map((x) => x.label);
        return (
          <div key={i}>
            <select
              className="identity-field-select"
              value={f.label}
              onChange={(e) => updateField(i, { label: e.target.value })}
            >
              {FIELD_TYPES.map((t) => (
                <option
                  key={t.label}
                  value={t.label}
                  disabled={usedElsewhere.includes(t.label)}
                >
                  {t.label}
                </option>
              ))}
            </select>
            {type.multiline ? (
              <textarea
                className="note-body-input"
                style={{ minHeight: "90px", flex: "none" }}
                value={f.value}
                onChange={(e) => updateField(i, { value: e.target.value })}
                placeholder={type.placeholder}
              />
            ) : (
              <input
                value={f.value}
                onChange={(e) => updateField(i, { value: e.target.value })}
                placeholder={type.placeholder}
              />
            )}
          </div>
        );
      })}

      {error && (
        <p style={{ color: "var(--error)", marginTop: "8px" }}>{error}</p>
      )}

      <div className="note-panel-footer">
        <span></span>
        <div className="note-panel-actions">
          {identity && (
            <>
              <button
                className={`icon-btn note-pin-btn ${identity.is_favorite ? "active" : ""}`}
                onClick={() => onTogglePin(identity.label)}
                title="Pin"
              >
                <Pin size={15} fill={identity.is_favorite ? "currentColor" : "none"} />
              </button>
              <button
                className="icon-btn"
                onClick={() => {
                  onDeleteRequest(identity.label);
                  onClose();
                }}
                title="Delete"
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
          <button onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}
export default IdentityDetailPanel;