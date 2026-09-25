import { User, Pin } from "lucide-react";
import { getFieldType, fieldsFromIdentity } from "../utils/identityFields";

function IdentityCard({ identity, onClick, onTogglePin, trashMode }) {
  return (
    <div className="note-card identity-card" onClick={onClick}>
      <div className="note-card-header">
        <div className="identity-icon">
          <User size={18} />
        </div>
        <span className="note-card-title">{identity.label}</span>
        {!trashMode && (
          <Pin
            size={15}
            fill={identity.is_favorite ? "currentColor" : "none"}
            className={`note-pin-icon ${identity.is_favorite ? "active" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(identity.label);
            }}
          />
        )}
      </div>
      {identity.full_name && (
        <p className="identity-row">
          <User size={13} /> {identity.full_name}
        </p>
      )}
      {fieldsFromIdentity(identity).map((f, i) => {
        if (!f.value) return null;
        const Icon = getFieldType(f.label).icon;
        return (
          <p className="identity-row" key={i} title={f.label}>
            <Icon size={13} /> {f.value}
          </p>
        );
      })}
    </div>
  );
}
export default IdentityCard;