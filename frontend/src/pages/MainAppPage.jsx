import { useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import VaultView from "../components/VaultView";
import FavoritesView from "../components/FavoritesView";
import TrashView from "../components/TrashView";
import SettingsView from "../components/SettingsView";
import ConfirmModal from "../components/ConfirmModal";
import EditPasswordModal from "../components/EditPasswordModal";
import SecureNotesView from "../components/SecureNotesView";
import CardsView from "../components/CardsView";
import IdentitiesView from "../components/IdentitiesView";
import { DirtyContext } from "../components/ui/dirtyContext";

function MainAppPage({
  entries,
  stats,
  search,
  setSearch,
  newSite,
  setNewSite,
  newUsername,
  setNewUsername,
  newEntryPassword,
  setNewEntryPassword,
  showAddModal,
  setShowAddModal,
  editingId,
  setEditingId,
  activeView,
  setActiveView,
  confirmingDelete,
  setConfirmingDelete,
  confirmingPermanentDelete,
  setConfirmingPermanentDelete,
  autoLockMinutes,
  setAutoLockMinutes,
  interfaceSize,
  onAdd,
  onUpdate,
  onDelete,
  onConfirmSoftDelete,
  onToggleFavorite,
  onRestore,
  onPermanentDelete,
  onConfirmPermanentDelete,
  onRefresh,
  onLock,
  error,
  notes,
  onAddNote,
  onUpdateNote,
  onToggleNotePin,
  onSoftDeleteNote,
  onRestoreNote,
  onPermanentDeleteNoteRequest,
  confirmingNoteDelete,
  setConfirmingNoteDelete,
  onConfirmPermanentDeleteNote,
  cards,
  onAddCard,
  onUpdateCard,
  onToggleCardPin,
  onSoftDeleteCard,
  onRestoreCard,
  onPermanentDeleteCardRequest,
  confirmingCardDelete,
  setConfirmingCardDelete,
  onConfirmPermanentDeleteCard,
  identities,
  onAddIdentity,
  onUpdateIdentity,
  onToggleIdentityPin,
  onSoftDeleteIdentity,
  onRestoreIdentity,
  onPermanentDeleteIdentityRequest,
  confirmingIdentityDelete,
  setConfirmingIdentityDelete,
  onConfirmPermanentDeleteIdentity,
}) {
  const [dirty, setDirty] = useState(false);
  const mainRef = useRef(null);
  const editingEntry = entries.find((e) => e.id === editingId) || null;

  function accountName(id) {
    const entry = entries.find((e) => e.id === id);
    return entry ? `${entry.site} (${entry.username})` : "This item";
  }

  function handleNavigate(view) {
    if (view === activeView) return;
    setSearch("");
    setActiveView(view);
    mainRef.current?.scrollTo(0, 0);
  }

  const counts = {
    vault: entries.filter((e) => !e.is_deleted).length,
    favorites: entries.filter((e) => e.is_favorite && !e.is_deleted).length,
    notes: notes.filter((n) => !n.is_deleted).length,
    cards: cards.filter((c) => !c.is_deleted).length,
    identities: identities.filter((i) => !i.is_deleted).length,
    trash: entries.filter((e) => e.is_deleted).length,
  };

  return (
    <DirtyContext.Provider value={{ dirty, setDirty }}>
      <div className="cx-shell">
        <Sidebar
          activeView={activeView}
          setActiveView={handleNavigate}
          counts={counts}
          onLock={onLock}
          autoLockMinutes={autoLockMinutes}
        />
        <main className="cx-main" ref={mainRef}>
          {activeView === "vault" && (
            <VaultView
              entries={entries}
              stats={stats}
              search={search}
              setSearch={setSearch}
              newSite={newSite}
              setNewSite={setNewSite}
              newUsername={newUsername}
              setNewUsername={setNewUsername}
              newEntryPassword={newEntryPassword}
              setNewEntryPassword={setNewEntryPassword}
              showAddModal={showAddModal}
              setShowAddModal={setShowAddModal}
              onAdd={onAdd}
              onUpdate={onUpdate}
              onToggleFavorite={onToggleFavorite}
              error={error}
            />
          )}

          {activeView === "notes" && (
            <SecureNotesView
              notes={notes}
              onAddNote={onAddNote}
              onUpdateNote={onUpdateNote}
              onTogglePin={onToggleNotePin}
              onSoftDelete={onSoftDeleteNote}
              onRestore={onRestoreNote}
              onPermanentDeleteRequest={onPermanentDeleteNoteRequest}
            />
          )}

          {activeView === "cards" && (
            <CardsView
              cards={cards}
              onAddCard={onAddCard}
              onUpdateCard={onUpdateCard}
              onTogglePin={onToggleCardPin}
              onSoftDelete={onSoftDeleteCard}
              onRestore={onRestoreCard}
              onPermanentDeleteRequest={onPermanentDeleteCardRequest}
            />
          )}

          {activeView === "identities" && (
            <IdentitiesView
              identities={identities}
              onAddIdentity={onAddIdentity}
              onUpdateIdentity={onUpdateIdentity}
              onTogglePin={onToggleIdentityPin}
              onSoftDelete={onSoftDeleteIdentity}
              onRestore={onRestoreIdentity}
              onPermanentDeleteRequest={onPermanentDeleteIdentityRequest}
            />
          )}

          {activeView === "favorites" && (
            <FavoritesView
              entries={entries}
              onUpdate={onUpdate}
              onToggleFavorite={onToggleFavorite}
            />
          )}

          {activeView === "trash" && (
            <TrashView
              entries={entries}
              onRestore={onRestore}
              onPermanentDelete={onPermanentDelete}
            />
          )}

          {activeView === "settings" && (
            <SettingsView
              onLock={onLock}
              autoLockMinutes={autoLockMinutes}
              setAutoLockMinutes={setAutoLockMinutes}
              interfaceSize={interfaceSize}
            />
          )}
        </main>

        <EditPasswordModal
          isOpen={!!editingId}
          onClose={() => setEditingId(null)}
          entry={editingEntry}
          onSaved={onRefresh}
          onDeleteRequest={onDelete}
        />

        <ConfirmModal
          isOpen={!!confirmingDelete}
          question="Move to Trash?"
          message={`${accountName(confirmingDelete)} will be moved to Trash. You can restore it later.`}
          confirmLabel="Move to Trash"
          onConfirm={onConfirmSoftDelete}
          onCancel={() => setConfirmingDelete(null)}
        />

        <ConfirmModal
          isOpen={!!confirmingPermanentDelete}
          question="Delete Permanently?"
          message={`${accountName(confirmingPermanentDelete)} will be deleted. This action cannot be undone.`}
          confirmLabel="Delete Forever"
          onConfirm={onConfirmPermanentDelete}
          onCancel={() => setConfirmingPermanentDelete(null)}
        />

        <ConfirmModal
          isOpen={!!confirmingNoteDelete}
          question="Delete Permanently?"
          message="This action cannot be undone."
          confirmLabel="Delete Forever"
          onConfirm={onConfirmPermanentDeleteNote}
          onCancel={() => setConfirmingNoteDelete(null)}
        />

        <ConfirmModal
          isOpen={!!confirmingCardDelete}
          question="Delete Permanently?"
          message="This action cannot be undone."
          confirmLabel="Delete Forever"
          onConfirm={onConfirmPermanentDeleteCard}
          onCancel={() => setConfirmingCardDelete(null)}
        />

        <ConfirmModal
          isOpen={!!confirmingIdentityDelete}
          question="Delete Permanently?"
          message="This action cannot be undone."
          confirmLabel="Delete Forever"
          onConfirm={onConfirmPermanentDeleteIdentity}
          onCancel={() => setConfirmingIdentityDelete(null)}
        />
      </div>
    </DirtyContext.Provider>
  );
}

export default MainAppPage;
