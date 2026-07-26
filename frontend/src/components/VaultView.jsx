import { useState } from "react";
import TopBar from "./TopBar";
import AddPasswordModal from "./AddPasswordModal";
import StatCards from "./StatCards";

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
  onDelete,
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
        <p className="empty-state">
          {search
            ? `No results for "${search}"`
            : !simplified && filterTab === "favorites"
              ? "No favorites yet. Star an entry to see it here."
              : 'No passwords yet. Click "+ Add New" to get started.'}
        </p>
      )}

      <div className="card-grid">
        {filteredEntries.map((entry) => (
          <div key={entry.site} className="entry-card">
            <div className="entry-card-header">
              <span className="entry-icon">
                {entry.site.charAt(0).toUpperCase()}
              </span>
              <span className="entry-site">{entry.site}</span>
              <span
                className={`favorite-star ${entry.is_favorite ? "active" : ""}`}
                onClick={() => onToggleFavorite(entry.site)}
              >
                ★
              </span>
            </div>
            <p className="entry-username">{entry.username}</p>
            <p className="entry-password">••••••••••••</p>
            <div className="entry-actions">
              <button onClick={() => onUpdate(entry.site)}>View / Edit</button>
              <button onClick={() => onDelete(entry.site)}>Delete</button>
            </div>
          </div>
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
