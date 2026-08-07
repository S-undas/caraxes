import { Trash2, RotateCcw } from "lucide-react";
import { getSiteIcon } from "../utils/siteIcons";

function TrashView({ entries, onRestore, onPermanentDelete }) {
  const deletedEntries = entries.filter((entry) => entry.is_deleted);

  return (
    <div>
      <div className="view-header">
        <div className="view-header-icon view-header-icon-error">
          <Trash2 size={20} />
        </div>
        <div>
          <h1>Trash</h1>
          <p>Deleted items can be restored or permanently removed.</p>
        </div>
      </div>

      {deletedEntries.length === 0 && (
        <div className="empty-state">
          <Trash2 size={32} className="empty-state-icon" />
          <p className="empty-state-title">Trash is empty</p>
          <p className="empty-state-desc">Deleted entries will appear here.</p>
        </div>
      )}

      <div className="trash-list">
        {deletedEntries.map((entry) => {
          const iconSrc = getSiteIcon(entry.site);
          return (
            <div key={entry.site} className="trash-item">
              <div className="trash-item-info">
                <div className="entry-icon-box">
                  {iconSrc ? (
                    <img src={iconSrc} alt="" />
                  ) : (
                    <span className="entry-icon-initial">
                      {entry.site.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <p className="entry-site">{entry.site}</p>
                  <p className="entry-username">{entry.username}</p>
                </div>
              </div>
              <div className="trash-item-actions">
                <button
                  className="btn-secondary"
                  onClick={() => onRestore(entry.site)}
                >
                  <RotateCcw size={14} />
                  Restore
                </button>
                <button
                  className="btn-danger"
                  onClick={() => onPermanentDelete(entry.site)}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TrashView;
