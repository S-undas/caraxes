import { useState } from "react";
import { ArrowLeft, Pin, Trash2 } from "lucide-react";

function IdentityDetailPanel({
  identity,
  onClose,
  onSave,
  onTogglePin,
  onDeleteRequest,
}) {
  const [label, setLabel] = useState(identity ? identity.label : "");
  const [fullName, setFullName] = useState(identity ? identity.full_name : "");
  const [email, setEmail] = useState(identity ? identity.email : "");
  const [phone, setPhone] = useState(identity ? identity.phone : "");
  const [address, setAddress] = useState(identity ? identity.address : "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!label.trim()) {
      setError("Identity name is required.");
      return;
    }
    setError("");
    onSave(
      identity ? identity.label : null,
      label,
      fullName,
      email,
      phone,
      address,
    );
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
      <label>Email</label>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter email address"
      />
      <label>Phone</label>
      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Enter phone number"
      />
      <label>Address</label>
      <textarea
        className="note-body-input"
        style={{ minHeight: "90px", flex: "none" }}
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Street, city, country"
      />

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
                <Pin
                  size={15}
                  fill={identity.is_favorite ? "currentColor" : "none"}
                />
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
