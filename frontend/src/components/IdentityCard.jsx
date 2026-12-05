import { Copy, Pin, RotateCcw, Trash2, User } from "lucide-react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { getFieldType, fieldsFromIdentity } from "../utils/identityFields";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";
import { useToast } from "./ui/toastContext";

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function IdentityCard({
  identity,
  inTrash,
  onOpen,
  onTogglePin,
  onRestore,
  onDeleteRequest,
}) {
  const toast = useToast();
  const rows = fieldsFromIdentity(identity).filter((f) => f.value);
  const initials = getInitials(identity.full_name || identity.label);

  async function handleCopy(field) {
    await writeText(field.value);
    toast(`${field.label} copied`);
  }

  return (
    <article className="cx-ident">
      {!inTrash && (
        <button
          type="button"
          className="cx-ident__open"
          aria-label={`Open ${identity.label}`}
          onClick={onOpen}
        />
      )}

      <div className="cx-ident__head">
        <div className="cx-ident__avatar">
          {initials || <User size={18} />}
        </div>
        <div className="cx-ident__who">
          <h3>{identity.label}</h3>
          {identity.full_name && <p>{identity.full_name}</p>}
        </div>
        {!inTrash && (
          <IconButton
            small
            icon={Pin}
            fillActive
            active={identity.is_favorite}
            aria-pressed={identity.is_favorite}
            label={identity.is_favorite ? "Unpin identity" : "Pin identity"}
            onClick={onTogglePin}
          />
        )}
      </div>

      <ul className="cx-ident__rows">
        {rows.map((field) => {
          const Icon = getFieldType(field.label).icon;
          return (
            <li key={field.label} title={field.label}>
              <Icon className="cx-icon" size={14} />
              <span>{field.value}</span>
              {!inTrash && (
                <IconButton
                  small
                  icon={Copy}
                  label={`Copy ${field.label}`}
                  onClick={() => handleCopy(field)}
                />
              )}
            </li>
          );
        })}
        {rows.length === 0 && <li className="cx-ident__none">No details added</li>}
      </ul>

      {inTrash && (
        <div className="cx-trash-actions">
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={onRestore}>
            Restore
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon={Trash2}
            onClick={onDeleteRequest}
          >
            Delete
          </Button>
        </div>
      )}
    </article>
  );
}

export default IdentityCard;
