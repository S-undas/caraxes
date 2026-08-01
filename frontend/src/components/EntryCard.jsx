import { useState } from "react";
import { Copy, Eye, EyeOff, Pencil, Check, Star } from "lucide-react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { getSiteIcon } from "../utils/siteIcons";

function EntryCard({ entry, onToggleFavorite, onEdit }) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const iconSrc = getSiteIcon(entry.site);

  async function handleCopy() {
    await writeText(entry.password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="entry-card">
      <div className="entry-card-header">
        <div className="entry-icon-box">
          {iconSrc ? (
            <img src={iconSrc} alt="" />
          ) : (
            <span className="entry-icon-initial">
              {entry.site.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <span className="entry-site">{entry.site}</span>
        <span
          className={`favorite-star ${entry.is_favorite ? "active" : ""}`}
          onClick={() => onToggleFavorite(entry.site)}
        >
          <Star size={20} fill={entry.is_favorite ? "currentColor" : "none"} />
        </span>
      </div>

      <p className="entry-username">{entry.username}</p>
      <p className="entry-password">
        {revealed ? entry.password : "••••••••••••"}
      </p>

      <div className="entry-actions-icons">
        <button className="icon-btn" onClick={handleCopy} title="Copy password">
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>
        <button
          className="icon-btn"
          onClick={() => setRevealed(!revealed)}
          title="Show password"
        >
          {revealed ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
        <button
          className="icon-btn"
          onClick={() => onEdit(entry.site)}
          title="Edit"
        >
          <Pencil size={15} />
        </button>
      </div>
    </div>
  );
}

export default EntryCard;
