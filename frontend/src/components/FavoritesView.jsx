import EntryCard from "./EntryCard";

function FavoritesView({ entries, onUpdate, onToggleFavorite }) {
  const favoriteEntries = entries.filter(
    (entry) => entry.is_favorite && !entry.is_deleted,
  );

  return (
    <div>
      <h1>Favorites</h1>
      <p>Your starred entries.</p>

      {favoriteEntries.length === 0 && (
        <p className="empty-state">
          No favorites yet. Star an entry to see it here.
        </p>
      )}

      <div className="card-grid">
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
