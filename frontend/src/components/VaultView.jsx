import { useState } from "react";
import { Lock } from "lucide-react";
import TopBar from "./TopBar";
import AddPasswordModal from "./AddPasswordModal";
import StatCards from "./StatCards";
import EntryCard from "./EntryCard";

function VaultView({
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
  onAdd,
  onUpdate,
  onToggleFavorite,
  simplified,
  error,
}) {
  const [filterTab, setFilterTab] = useState("all");

  const filteredEntries = entries
    .filter((entry) => !entry.is_deleted)
    .filter((entry) => simplified || filterTab === "all" || entry.is_favorite)
    .filter((entry) => entry.site.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <TopBar
        search={search}
        setSearch={setSearch}
        onAddClick={() => setShowAddModal(true)}
      />

      {!simplified && <StatCards stats={stats} />}

      {!simplified && (
        <div className="filter-tabs">
          <span
            className={filterTab === "all" ? "active" : ""}
            onClick={() => setFilterTab("all")}
          >
            All
          </span>
          <span
            className={filterTab === "favorites" ? "active" : ""}
            onClick={() => setFilterTab("favorites")}
          >
            Favorites
          </span>
        </div>
      )}

      {filteredEntries.length === 0 && (
        <div className="empty-state">
          <Lock size={32} className="empty-state-icon" />
          <p className="empty-state-title">
            {search
              ? `No results for "${search}"`
              : filterTab === "favorites"
                ? "No favorites yet"
                : "No passwords yet"}
          </p>
          <p className="empty-state-desc">
            {search
              ? "Try a different search term."
              : filterTab === "favorites"
                ? "Star an entry to see it here."
                : 'Click "+ Add New" to get started.'}
          </p>
        </div>
      )}

      <div className="card-grid">
        {filteredEntries.map((entry) => (
          <EntryCard
            key={entry.site}
            entry={entry}
            onToggleFavorite={onToggleFavorite}
            onEdit={onUpdate}
          />
        ))}
      </div>

      <AddPasswordModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        newSite={newSite}
        setNewSite={setNewSite}
        newUsername={newUsername}
        setNewUsername={setNewUsername}
        newEntryPassword={newEntryPassword}
        setNewEntryPassword={setNewEntryPassword}
        onAdd={onAdd}
        error={error}
      />
    </div>
  );
}

export default VaultView;
