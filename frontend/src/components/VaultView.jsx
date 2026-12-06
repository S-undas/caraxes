import { useState } from "react";
import { Shield, Lock, Star, Search, Plus } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import SearchInput from "./ui/SearchInput";
import Button from "./ui/Button";
import SegmentedTabs from "./ui/SegmentedTabs";
import EmptyState from "./ui/EmptyState";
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
  error,
}) {
  const [filterTab, setFilterTab] = useState("all");

  const activeEntries = entries.filter((entry) => !entry.is_deleted);
  const favoriteCount = activeEntries.filter((e) => e.is_favorite).length;

  const query = search.toLowerCase();
  const filteredEntries = activeEntries
    .filter((entry) => filterTab === "all" || entry.is_favorite)
    .filter(
      (entry) =>
        entry.site.toLowerCase().includes(query) ||
        entry.username.toLowerCase().includes(query),
    );

  const addButton = (
    <Button icon={Plus} collapse onClick={() => setShowAddModal(true)}>
      Add password
    </Button>
  );

  let empty = null;
  if (filteredEntries.length === 0) {
    if (search) {
      empty = (
        <EmptyState
          icon={Search}
          title={`No results for “${search}”`}
          description="Try a different search term."
        />
      );
    } else if (filterTab === "favorites") {
      empty = (
        <EmptyState
          icon={Star}
          title="No favorites yet"
          description="Star a password and it will show up here."
        />
      );
    } else {
      empty = (
        <EmptyState
          icon={Lock}
          title="No passwords yet"
          description="Everything you save is encrypted and stays on this device."
          action={addButton}
        />
      );
    }
  }

  return (
    <div className="cx-page">
      <PageHeader
        icon={Shield}
        title="Vault"
        subtitle="All your secrets, secured on your device."
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search passwords…"
        />
        {addButton}
      </PageHeader>

      <StatCards stats={stats} />

      <div className="cx-toolbar">
        <SegmentedTabs
          label="Filter passwords"
          value={filterTab}
          onChange={setFilterTab}
          tabs={[
            { id: "all", label: "All", count: activeEntries.length },
            { id: "favorites", label: "Favorites", count: favoriteCount },
          ]}
        />
      </div>

      {empty}

      <div className="cx-grid">
        {filteredEntries.map((entry) => (
          <EntryCard
            key={entry.id}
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
