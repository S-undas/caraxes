import { useState, useEffect, useRef } from "react";
import { FileText, Search, Plus, Pin, Trash2, RotateCcw } from "lucide-react";
import { getCategory } from "../utils/noteCategories";
import NoteDetailPanel from "./NoteDetailPanel";

function SecureNotesView({
  notes,
  onAddNote,
  onUpdateNote,
  onTogglePin,
  onSoftDelete,
  onRestore,
  onPermanentDeleteRequest,
}) {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("updated");
  const [selected, setSelected] = useState(undefined); // undefined = closed, null = new, note = editing
  const searchRef = useRef(null);

  useEffect(() => {
    function handleShortcut(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  let visibleNotes = notes.filter((n) =>
    tab === "trash" ? n.is_deleted : !n.is_deleted,
  );
  if (tab === "pinned")
    visibleNotes = visibleNotes.filter((n) => n.is_favorite);
  if (search) {
    visibleNotes = visibleNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.body.toLowerCase().includes(search.toLowerCase()),
    );
  }
  visibleNotes = [...visibleNotes].sort((a, b) =>
    sortBy === "title"
      ? a.title.localeCompare(b.title)
      : b.updated_at - a.updated_at,
  );

  function handleSave(originalTitle, title, body, category) {
    if (originalTitle) {
      onUpdateNote(originalTitle, title, body, category);
    } else {
      onAddNote(title, body, category);
    }
    setSelected(undefined);
  }

  return (
    <div className={selected !== undefined ? "notes-layout-split" : ""}>
      <div className="notes-main">
        <div className="view-header">
          <div className="view-header-icon view-header-icon-neutral">
            <FileText size={22} color="var(--accent)" />
          </div>
          <div>
            <h1>Secure Notes</h1>
            <p>Encrypted notes, only visible to you.</p>
          </div>
          <div className="notes-header-actions">
            <div className="search-wrapper">
              <Search size={16} className="search-icon" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
              <span className="search-kbd">Ctrl K</span>
            </div>
            <button onClick={() => setSelected(null)}>
              <Plus size={16} />
              New Note
            </button>
          </div>
        </div>

        <div className="filter-tabs notes-tabs">
          <span
            className={tab === "all" ? "active" : ""}
            onClick={() => setTab("all")}
          >
            All Notes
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
          <select
            className="notes-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="updated">Sort: Updated</option>
            <option value="title">Sort: Title</option>
          </select>
        </div>

        {visibleNotes.length === 0 && (
          <div className="empty-state">
            {tab === "trash" ? (
              <Trash2 size={32} className="empty-state-icon" />
            ) : tab === "pinned" ? (
              <Pin size={32} className="empty-state-icon" />
            ) : (
              <FileText size={32} className="empty-state-icon" />
            )}
            <p className="empty-state-title">
              {tab === "trash"
                ? "Trash is empty"
                : tab === "pinned"
                  ? "No pinned notes"
                  : "No notes yet"}
            </p>
            <p className="empty-state-desc">
              {tab === "trash"
                ? "Deleted notes appear here."
                : tab === "pinned"
                  ? "Pin a note to see it here."
                  : 'Click "New Note" to get started.'}
            </p>
          </div>
        )}

        <div className="note-grid">
          {visibleNotes.map((note) => {
            const cat = getCategory(note.category);
            return (
              <div
                key={note.title}
                className="note-card"
                style={{
                  background: `linear-gradient(160deg, ${cat.color}26 0%, var(--bg-card) 65%)`,
                  borderColor: cat.color + "40",
                }}
                onClick={() => tab !== "trash" && setSelected(note)}
              >
                <div className="note-card-header">
                  <span className="note-card-title">{note.title}</span>
                  {tab !== "trash" && (
                    <Pin
                      size={15}
                      fill={note.is_favorite ? "currentColor" : "none"}
                      className={`note-pin-icon ${note.is_favorite ? "active" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePin(note.title);
                      }}
                    />
                  )}
                </div>
                <p className="note-card-body">{note.body}</p>
                <p className="note-card-date">
                  {new Date(note.updated_at * 1000).toLocaleDateString()}
                </p>

                {tab === "trash" && (
                  <div
                    className="trash-item-actions"
                    style={{ marginTop: "10px" }}
                  >
                    <button
                      className="btn-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRestore(note.title);
                      }}
                    >
                      <RotateCcw size={14} />
                      Restore
                    </button>
                    <button
                      className="btn-danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPermanentDeleteRequest(note.title);
                      }}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {tab !== "trash" && (
            <div
              className="note-card note-card-new"
              onClick={() => setSelected(null)}
            >
              <Plus size={28} />
              <span>New Note</span>
            </div>
          )}
        </div>
      </div>

      {selected !== undefined && (
        <NoteDetailPanel
          note={selected}
          onClose={() => setSelected(undefined)}
          onSave={handleSave}
          onTogglePin={onTogglePin}
          onDeleteRequest={onSoftDelete}
        />
      )}
    </div>
  );
}

export default SecureNotesView;
