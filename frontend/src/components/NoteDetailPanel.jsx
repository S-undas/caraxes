import { useState, useEffect } from "react";
import { ArrowLeft, Pin, Trash2 } from "lucide-react";
import { NOTE_CATEGORIES } from "../utils/noteCategories";

function NoteDetailPanel({
  note,
  onClose,
  onSave,
  onTogglePin,
  onDeleteRequest,
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("personal");
  const [error, setError] = useState("");

  useEffect(() => {
    setTitle(note ? note.title : "");
    setBody(note ? note.body : "");
    setCategory(note ? note.category || "personal" : "personal");
    setError("");
  }, [note]);

  function handleSave() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setError("");
    onSave(note ? note.title : null, title, body, category);
  }

  return (
    <div className="note-panel">
      <div className="note-panel-header">
        <button className="icon-btn" onClick={onClose} title="Back">
          <ArrowLeft size={16} />
        </button>
        <h2 className="note-panel-title">{note ? note.title : "New Note"}</h2>
      </div>

      <input
        className="note-title-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note title"
      />

      <div className="note-category-pills">
        {NOTE_CATEGORIES.map((c) => (
          <span
            key={c.key}
            className={`note-category-pill ${category === c.key ? "active" : ""}`}
            style={
              category === c.key
                ? {
                    backgroundColor: c.color + "2a",
                    color: c.color,
                    borderColor: c.color,
                  }
                : {}
            }
            onClick={() => setCategory(c.key)}
          >
            {c.label}
          </span>
        ))}
      </div>

      <textarea
        className="note-body-input"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write your note..."
        rows={12}
      />

      {error && (
        <p style={{ color: "var(--error)", marginTop: "8px" }}>{error}</p>
      )}

      <div className="note-panel-footer">
        <span className="note-panel-edited">
          {note
            ? `Edited ${new Date(note.updated_at * 1000).toLocaleString()}`
            : ""}
        </span>
        <div className="note-panel-actions">
          {note && (
            <>
              <button
                className={`icon-btn note-pin-btn ${note.is_favorite ? "active" : ""}`}
                onClick={() => onTogglePin(note.title)}
                title="Pin"
              >
                <Pin
                  size={15}
                  fill={note.is_favorite ? "currentColor" : "none"}
                />
              </button>
              <button
                className="icon-btn"
                onClick={() => {
                  onDeleteRequest(note.title);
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

export default NoteDetailPanel;
