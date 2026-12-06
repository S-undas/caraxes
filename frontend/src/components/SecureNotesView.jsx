import { useState } from "react";
import { FileText, Pin, Plus, Search, Trash2 } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import SearchInput from "./ui/SearchInput";
import Button from "./ui/Button";
import SegmentedTabs from "./ui/SegmentedTabs";
import Select from "./ui/Select";
import EmptyState from "./ui/EmptyState";
import NoteCard from "./NoteCard";
import NoteDetailPanel from "./NoteDetailPanel";
import useDiscardGuard from "./useDiscardGuard";

const SORT_OPTIONS = [
  { value: "updated", label: "Recently updated" },
  { value: "title", label: "Title A–Z" },
];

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
  const [selected, setSelected] = useState(undefined);
  const [guard, discardModal] = useDiscardGuard();

  const activeNotes = notes.filter((n) => !n.is_deleted);
  const counts = {
    all: activeNotes.length,
    pinned: activeNotes.filter((n) => n.is_favorite).length,
    trash: notes.length - activeNotes.length,
  };

  let visibleNotes = tab === "trash" ? notes.filter((n) => n.is_deleted) : activeNotes;
  if (tab === "pinned") visibleNotes = visibleNotes.filter((n) => n.is_favorite);
  if (search) {
    const query = search.toLowerCase();
    visibleNotes = visibleNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(query) ||
        n.body.toLowerCase().includes(query),
    );
  }
  visibleNotes = [...visibleNotes].sort((a, b) =>
    sortBy === "title"
      ? a.title.localeCompare(b.title)
      : b.updated_at - a.updated_at,
  );

  const selectedNote =
    typeof selected === "number" ? notes.find((n) => n.id === selected) : null;
  const panelOpen = selected === null || !!selectedNote;

  async function handleSave(originalId, title, body, category) {
    const error = originalId
      ? await onUpdateNote(originalId, title, body, category)
      : await onAddNote(title, body, category);
    if (!error) setSelected(undefined);
    return error;
  }

  const newNoteButton = (
    <Button
      icon={Plus}
      collapse
      onClick={() => guard(() => setSelected(null))}
    >
      New note
    </Button>
  );

  let empty = null;
  if (visibleNotes.length === 0) {
    if (search) {
      empty = (
        <EmptyState
          icon={Search}
          title={`No results for “${search}”`}
          description="Try a different search term."
        />
      );
    } else if (tab === "trash") {
      empty = (
        <EmptyState
          icon={Trash2}
          title="Trash is empty"
          description="Deleted notes appear here."
        />
      );
    } else if (tab === "pinned") {
      empty = (
        <EmptyState
          icon={Pin}
          title="No pinned notes"
          description="Pin a note and it will show up here."
        />
      );
    } else {
      empty = (
        <EmptyState
          icon={FileText}
          title="No notes yet"
          description="Everything you write is encrypted and stays on this device."
          action={newNoteButton}
        />
      );
    }
  }

  return (
    <div className="cx-page">
      <PageHeader
        icon={FileText}
        title="Secure Notes"
        subtitle="Encrypted notes, only visible to you."
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search notes…"
        />
        {newNoteButton}
      </PageHeader>

      <div className={panelOpen ? "cx-split" : ""}>
        <div className="cx-split__main">
          <div className="cx-toolbar">
            <SegmentedTabs
              label="Filter notes"
              value={tab}
              onChange={setTab}
              tabs={[
                { id: "all", label: "All notes", count: counts.all },
                { id: "pinned", label: "Pinned", count: counts.pinned },
                { id: "trash", label: "Trash", count: counts.trash },
              ]}
            />
            <div className="cx-toolbar__end">
              <Select
                label="Sort notes"
                value={sortBy}
                onChange={setSortBy}
                options={SORT_OPTIONS}
              />
            </div>
          </div>

          {empty}

          <div className="cx-notes">
            {visibleNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                inTrash={tab === "trash"}
                onOpen={() => guard(() => setSelected(note.id))}
                onTogglePin={() => onTogglePin(note.id)}
                onRestore={() => onRestore(note.id)}
                onDeleteRequest={() => onPermanentDeleteRequest(note.id)}
              />
            ))}

            {tab === "all" && !search && visibleNotes.length > 0 && (
              <button
                type="button"
                className="cx-note cx-note--new"
                onClick={() => guard(() => setSelected(null))}
              >
                <Plus size={26} />
                New note
              </button>
            )}
          </div>
        </div>

        {panelOpen && (
          <NoteDetailPanel
            key={selectedNote ? selectedNote.id : "new"}
            note={selectedNote}
            onClose={() => guard(() => setSelected(undefined))}
            onSave={handleSave}
            onTogglePin={onTogglePin}
            onDeleteRequest={(id) => {
              onSoftDelete(id);
              setSelected(undefined);
            }}
          />
        )}
      </div>

      {discardModal}
    </div>
  );
}

export default SecureNotesView;
