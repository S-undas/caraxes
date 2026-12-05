import { Trash2, RotateCcw } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import EmptyState from "./ui/EmptyState";
import Button from "./ui/Button";
import SiteTile from "./SiteTile";

function TrashView({ entries, onRestore, onPermanentDelete }) {
  const deletedEntries = entries.filter((entry) => entry.is_deleted);

  return (
    <div className="cx-page">
      <PageHeader
        icon={Trash2}
        title="Trash"
        subtitle="Deleted passwords can be restored or permanently removed."
      />

      {deletedEntries.length === 0 && (
        <EmptyState
          icon={Trash2}
          title="Trash is empty"
          description="Deleted passwords will appear here."
        />
      )}

      <div className="cx-rows">
        {deletedEntries.map((entry) => (
          <div key={entry.site} className="cx-row">
            <SiteTile site={entry.site} />
            <div className="cx-row__who">
              <p className="cx-row__title">{entry.site}</p>
              <p className="cx-row__sub">{entry.username}</p>
            </div>
            <div className="cx-row__actions">
              <Button
                variant="ghost"
                size="sm"
                icon={RotateCcw}
                onClick={() => onRestore(entry.site)}
              >
                Restore
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={Trash2}
                onClick={() => onPermanentDelete(entry.site)}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TrashView;
