import { Star } from "lucide-react";
import EntryCard from "./EntryCard";

function FavoritesView({ entries, onUpdate, onToggleFavorite }) {
  const favoriteEntries = entries.filter(
    (entry) => entry.is_favorite && !entry.is_deleted,
  );

  return (
    <div>
      <div className="view-header">
        <div className="view-header-icon view-header-icon-favorite">
          <Star size={20} fill="currentColor" />
        </div>
        <div>
          <h1>Favorites</h1>
          <p>Your starred entries, all in one place.</p>
        </div>
      </div>

      {favoriteEntries.length === 0 && (
        <div className="empty-state">
          <Star size={32} className="empty-state-icon" />
          <p className="empty-state-title">No favorites yet</p>
          <p className="empty-state-desc">Star an entry to see it here.</p>
        </div>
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
