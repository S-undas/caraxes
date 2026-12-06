import { useState } from "react";
import { Pin, Trash2 } from "lucide-react";
import { NOTE_CATEGORIES } from "../utils/noteCategories";
import SidePanel from "./ui/SidePanel";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";
import TextField from "./ui/TextField";
import ConfirmModal from "./ConfirmModal";
import { useReportDirty } from "./ui/dirtyContext";

function NoteDetailPanel({
  note,
  onClose,
  onSave,
  onTogglePin,
  onDeleteRequest,
}) {
  const [title, setTitle] = useState(note ? note.title : "");
  const [body, setBody] = useState(note ? note.body : "");
  const [category, setCategory] = useState(
    note ? note.category || "personal" : "personal",
  );
  const [error, setError] = useState("");
  const [confirmingTrash, setConfirmingTrash] = useState(false);
  const [initial] = useState(() => JSON.stringify([title, body, category]));

  useReportDirty(JSON.stringify([title, body, category]) !== initial);

  async function handleSave() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setError("");
    const result = await onSave(note ? note.id : null, title, body, category);
    if (result) setError(result);
  }

  return (
    <SidePanel
      title={note ? "Edit note" : "New note"}
      onClose={onClose}
      error={error}
      footer={
        <>
          <span className="cx-panel__meta">
            {note
              ? `Edited ${new Date(note.updated_at * 1000).toLocaleString()}`
              : ""}
          </span>
          {note && (
            <>
              <IconButton
                icon={Pin}
                fillActive
                active={note.is_favorite}
                aria-pressed={note.is_favorite}
                label={note.is_favorite ? "Unpin note" : "Pin note"}
                onClick={() => onTogglePin(note.id)}
              />
              <IconButton
                icon={Trash2}
                label="Move to Trash"
                onClick={() => setConfirmingTrash(true)}
              />
            </>
          )}
          <Button onClick={handleSave}>Save</Button>
        </>
      }
    >
      <TextField
        label="Title"
        placeholder="Note title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus={!note}
      />

      <div className="cx-field">
        <label id="note-category-label">Category</label>
        <div
          className="cx-pills"
          role="radiogroup"
          aria-labelledby="note-category-label"
        >
          {NOTE_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              role="radio"
              aria-checked={category === c.key}
              className={`cx-pill ${category === c.key ? "is-on" : ""}`}
              style={{ "--cat": c.color }}
              onClick={() => setCategory(c.key)}
            >
              <i />
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="cx-field cx-field--grow">
        <label htmlFor="note-body">Note</label>
        <textarea
          id="note-body"
          className="cx-textarea"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your note…"
        />
      </div>

      <ConfirmModal
        isOpen={confirmingTrash}
        question="Move to Trash?"
        message="This item will be moved to Trash. You can restore it later."
        confirmLabel="Move to Trash"
        onConfirm={() => {
          setConfirmingTrash(false);
          onDeleteRequest(note.id);
        }}
        onCancel={() => setConfirmingTrash(false)}
      />
    </SidePanel>
  );
}

export default NoteDetailPanel;
