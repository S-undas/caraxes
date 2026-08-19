import { User, Mail, Phone, MapPin, Pin } from "lucide-react";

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
      {identity.email && (
        <p className="identity-row">
          <Mail size={13} /> {identity.email}
        </p>
      )}
      {identity.phone && (
        <p className="identity-row">
          <Phone size={13} /> {identity.phone}
        </p>
      )}
      {identity.address && (
        <p className="identity-row">
          <MapPin size={13} /> {identity.address}
        </p>
      )}
    </div>
  );
}
export default IdentityCard;
