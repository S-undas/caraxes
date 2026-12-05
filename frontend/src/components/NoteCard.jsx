import { Pin, RotateCcw, Trash2 } from "lucide-react";
import { getCategory } from "../utils/noteCategories";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";

function NoteCard({
  note,
  inTrash,
  onOpen,
  onTogglePin,
  onRestore,
  onDeleteRequest,
}) {
  const category = getCategory(note.category);

  return (
    <article className="cx-note" style={{ "--cat": category.color }}>
      {!inTrash && (
        <button
          type="button"
          className="cx-note__open"
          aria-label={`Open ${note.title}`}
          onClick={onOpen}
        />
      )}

      <div className="cx-note__head">
        <span className="cx-note__cat">
          <i />
          {category.label}
        </span>
        {!inTrash && (
          <IconButton
            small
            icon={Pin}
            fillActive
            active={note.is_favorite}
            aria-pressed={note.is_favorite}
            label={note.is_favorite ? "Unpin note" : "Pin note"}
            onClick={onTogglePin}
          />
        )}
      </div>

      <h3 className="cx-note__title">{note.title}</h3>
      <p className="cx-note__body">{note.body}</p>
      <p className="cx-note__date">
        {new Date(note.updated_at * 1000).toLocaleDateString()}
      </p>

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

export default NoteCard;
