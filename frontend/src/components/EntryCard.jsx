import { useState } from "react";
import { Copy, Eye, EyeOff, Pencil, Check, Star } from "lucide-react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { passwordStrength } from "../utils/passwordStrength";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";
import { useToast } from "./ui/toastContext";
import SiteTile from "./SiteTile";

function EntryCard({ entry, onToggleFavorite, onEdit }) {
  const toast = useToast();
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const strength = passwordStrength(entry.password);

  async function handleCopy() {
    await writeText(entry.password);
    setCopied(true);
    toast("Password copied");
    setTimeout(() => setCopied(false), 1400);
  }

  return (
    <article className="cx-entry">
      <div className="cx-entry__head">
        <SiteTile site={entry.site} />
        <div className="cx-entry__who">
          <p className="cx-entry__site">{entry.site}</p>
          <p className="cx-entry__user">{entry.username}</p>
        </div>
        <IconButton
          icon={Star}
          label={entry.is_favorite ? "Remove from favorites" : "Add to favorites"}
          active={entry.is_favorite}
          fillActive
          aria-pressed={entry.is_favorite}
          onClick={() => onToggleFavorite(entry.site)}
        />
      </div>

      <div className="cx-secret">
        <p className={`cx-secret__pw ${revealed ? "is-shown" : ""}`}>
          {revealed ? entry.password : "••••••••••••"}
        </p>
        <span
          className={`cx-meter cx-meter--${strength.toLowerCase()}`}
          role="img"
          aria-label={`Password strength: ${strength}`}
          title={strength}
        >
          <i />
          <i />
          <i />
        </span>
      </div>

      <div className="cx-entry__actions">
        <Button
          variant="ghost"
          size="sm"
          icon={copied ? Check : Copy}
          className={copied ? "cx-btn--done" : ""}
          onClick={handleCopy}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
        <IconButton
          icon={revealed ? EyeOff : Eye}
          label={revealed ? "Hide password" : "Show password"}
          onClick={() => setRevealed(!revealed)}
        />
        <IconButton
          icon={Pencil}
          label="Edit"
          onClick={() => onEdit(entry.site)}
        />
      </div>
    </article>
  );
}

export default EntryCard;
