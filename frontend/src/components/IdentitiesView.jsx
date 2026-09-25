import { useState, useEffect, useRef } from "react";
import { UserCircle, Search, Plus, Pin, Trash2, RotateCcw } from "lucide-react";
import IdentityCard from "./IdentityCard";
import IdentityDetailPanel from "./IdentityDetailPanel";

function IdentitiesView({
  identities,
  onAddIdentity,
  onUpdateIdentity,
  onTogglePin,
  onSoftDelete,
  onRestore,
  onPermanentDeleteRequest,
}) {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(undefined);
  const searchRef = useRef(null);

  useEffect(() => {
    function h(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  let visible = identities.filter((i) =>
    tab === "trash" ? i.is_deleted : !i.is_deleted,
  );
  if (tab === "pinned") visible = visible.filter((i) => i.is_favorite);
  if (search)
    visible = visible.filter(
      (i) =>
        i.label.toLowerCase().includes(search.toLowerCase()) ||
        i.full_name.toLowerCase().includes(search.toLowerCase()),
    );

  function handleSave(originalLabel, label, fullName, fields) {
    if (originalLabel)
      onUpdateIdentity(originalLabel, label, fullName, fields);
    else onAddIdentity(label, fullName, fields);
    setSelected(undefined);
  }

  return (
    <div className={selected !== undefined ? "notes-layout-split" : ""}>
      <div className="notes-main">
        <div className="view-header">
          <UserCircle size={22} color="var(--accent)" />
          <div>
            <h1>Identities</h1>
            <p>Store personal information securely for quick access.</p>
          </div>
          <div className="notes-header-actions">
            <div className="search-wrapper">
              <Search size={16} className="search-icon" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search identities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
              <span className="search-kbd">Ctrl K</span>
            </div>
            <button onClick={() => setSelected(null)}>
              <Plus size={16} />
              Add Identity
            </button>
          </div>
        </div>

        <div className="filter-tabs notes-tabs">
          <span
            className={tab === "all" ? "active" : ""}
            onClick={() => setTab("all")}
          >
            All Identities
          </span>
          <span
            className={tab === "pinned" ? "active" : ""}
            onClick={() => setTab("pinned")}
          >
            Pinned
          </span>
          <span
            className={tab === "trash" ? "active" : ""}
            onClick={() => setTab("trash")}
          >
            Trash
          </span>
        </div>

        {visible.length === 0 && (
          <div className="empty-state">
            {tab === "trash" ? (
              <Trash2 size={32} className="empty-state-icon" />
            ) : tab === "pinned" ? (
              <Pin size={32} className="empty-state-icon" />
            ) : (
              <UserCircle size={32} className="empty-state-icon" />
            )}
            <p className="empty-state-title">
              {tab === "trash"
                ? "Trash is empty"
                : tab === "pinned"
                  ? "No pinned identities"
                  : "No identities yet"}
            </p>
            <p className="empty-state-desc">
              {tab === "trash"
                ? "Deleted identities appear here."
                : tab === "pinned"
                  ? "Pin an identity to see it here."
                  : 'Click "Add Identity" to get started.'}
            </p>
          </div>
        )}

        <div className="note-grid">
          {visible.map((identity) =>
            tab === "trash" ? (
              <div key={identity.label} className="card-tile-trash-wrapper">
                <IdentityCard identity={identity} trashMode />
                <div className="note-trash-actions">
                  <button
                    className="btn-secondary"
                    onClick={() => onRestore(identity.label)}
                  >
                    <RotateCcw size={14} />
                    Restore
                  </button>
                  <button
                    className="btn-danger"
                    onClick={() => onPermanentDeleteRequest(identity.label)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <IdentityCard
                key={identity.label}
                identity={identity}
                onClick={() => setSelected(identity)}
                onTogglePin={onTogglePin}
              />
            ),
          )}
        </div>
      </div>

      {selected !== undefined && (
        <IdentityDetailPanel
          key={selected ? selected.label : "new"}
          identity={selected}
          onClose={() => setSelected(undefined)}
          onSave={handleSave}
          onTogglePin={onTogglePin}
          onDeleteRequest={onSoftDelete}
        />
      )}
    </div>
  );
}
export default IdentitiesView;
