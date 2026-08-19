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
  editingSite,
  setEditingSite,
  activeView,
  setActiveView,
  confirmingDelete,
  setConfirmingDelete,
  confirmingPermanentDelete,
  setConfirmingPermanentDelete,
  autoLockMinutes,
  setAutoLockMinutes,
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
  const editingEntry = entries.find((e) => e.site === editingSite) || null;
  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        stats={stats}
      />
      <div className="main-content">
        {(activeView === "vault" || activeView === "passwords") && (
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
            simplified={activeView === "passwords"}
            error={error}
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
      </div>

      <EditPasswordModal
        isOpen={!!editingSite}
        onClose={() => setEditingSite(null)}
        entry={editingEntry}
        onSaved={onRefresh}
        onDeleteRequest={onDelete}
      />

      <ConfirmModal
        isOpen={!!confirmingDelete}
        title="Delete Confirmation"
        question="Move to Trash?"
        message="This item will be moved to Trash. You can restore it later."
        confirmLabel="Move to Trash"
        onConfirm={onConfirmSoftDelete}
        onCancel={() => setConfirmingDelete(null)}
      />

      <ConfirmModal
        isOpen={!!confirmingPermanentDelete}
        title="Delete Confirmation"
        question="Delete Permanently?"
        message="This action cannot be undone."
        confirmLabel="Delete Forever"
        onConfirm={onConfirmPermanentDelete}
        onCancel={() => setConfirmingPermanentDelete(null)}
      />

      <ConfirmModal
        isOpen={!!confirmingNoteDelete}
        title="Delete Confirmation"
        question="Delete Permanently?"
        message="This action cannot be undone."
        confirmLabel="Delete Forever"
        onConfirm={onConfirmPermanentDeleteNote}
        onCancel={() => setConfirmingNoteDelete(null)}
      />

      <ConfirmModal
        isOpen={!!confirmingCardDelete}
        title="Delete Confirmation"
        question="Delete Permanently?"
        message="This action cannot be undone."
        confirmLabel="Delete Forever"
        onConfirm={onConfirmPermanentDeleteCard}
        onCancel={() => setConfirmingCardDelete(null)}
      />

      <ConfirmModal
        isOpen={!!confirmingIdentityDelete}
        title="Delete Confirmation"
        question="Delete Permanently?"
        message="This action cannot be undone."
        confirmLabel="Delete Forever"
        onConfirm={onConfirmPermanentDeleteIdentity}
        onCancel={() => setConfirmingIdentityDelete(null)}
      />
    </div>
  );
}

export default MainAppPage;
