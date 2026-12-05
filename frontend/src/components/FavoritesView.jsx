import { useState } from "react";
import { Search, Star } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import SearchInput from "./ui/SearchInput";
import EmptyState from "./ui/EmptyState";
import EntryCard from "./EntryCard";

function FavoritesView({ entries, onUpdate, onToggleFavorite }) {
  const [search, setSearch] = useState("");

  const favoriteEntries = entries
    .filter((entry) => entry.is_favorite && !entry.is_deleted)
    .filter((entry) => entry.site.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="cx-page">
      <PageHeader
        icon={Star}
        title="Favorites"
        subtitle="Your starred passwords, all in one place."
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search favorites…"
        />
      </PageHeader>

      {favoriteEntries.length === 0 &&
        (search ? (
          <EmptyState
            icon={Search}
            title={`No results for “${search}”`}
            description="Try a different search term."
          />
        ) : (
          <EmptyState
            icon={Star}
            title="No favorites yet"
            description="Star a password and it will show up here."
          />
        ))}

      <div className="cx-grid">
        {favoriteEntries.map((entry) => (
          <EntryCard
            key={entry.site}
            entry={entry}
            onToggleFavorite={onToggleFavorite}
            onEdit={onUpdate}
          />
        ))}
      </div>
    </div>
  );
}

export default FavoritesView;
