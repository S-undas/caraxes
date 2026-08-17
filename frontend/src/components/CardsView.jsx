import { useState, useEffect, useRef } from "react";
import { CreditCard, Search, Plus, Pin, Trash2, RotateCcw } from "lucide-react";
import CardTile from "./CardTile";
import CardDetailPanel from "./CardDetailPanel";

function CardsView({
  cards,
  onAddCard,
  onUpdateCard,
  onTogglePin,
  onSoftDelete,
  onRestore,
  onPermanentDeleteRequest,
}) {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(undefined);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleShortcut(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  let visibleCards = cards.filter((c) =>
    tab === "trash" ? c.is_deleted : !c.is_deleted,
  );
  if (tab === "pinned")
    visibleCards = visibleCards.filter((c) => c.is_favorite);
  if (search) {
    visibleCards = visibleCards.filter(
      (c) =>
        c.nickname.toLowerCase().includes(search.toLowerCase()) ||
        c.cardholder_name.toLowerCase().includes(search.toLowerCase()),
    );
  }

  function handleSave(
    originalNickname,
    cardNumber,
    cardholderName,
    expiry,
    cvv,
    nickname,
    issuer,
    theme,
  ) {
    if (originalNickname) {
      onUpdateCard(
        originalNickname,
        cardNumber,
        cardholderName,
        expiry,
        cvv,
        nickname,
        issuer,
        theme,
      );
    } else {
      onAddCard(
        cardNumber,
        cardholderName,
        expiry,
        cvv,
        nickname,
        issuer,
        theme,
      );
    }
    setSelected(undefined);
  }

  return (
    <div className={selected !== undefined ? "notes-layout-split" : ""}>
      <div className="notes-main">
        <div className="view-header">
          <CreditCard size={22} color="var(--accent)" />
          <div>
            <h1>Cards</h1>
            <p>Securely store your cards and payment details.</p>
          </div>
          <div className="notes-header-actions">
            <div className="search-wrapper">
              <Search size={16} className="search-icon" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search cards..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
              <span className="search-kbd">Ctrl K</span>
            </div>
            <button onClick={() => setSelected(null)}>
              <Plus size={16} />
              Add Card
            </button>
          </div>
        </div>

        <div className="filter-tabs notes-tabs">
          <span
            className={tab === "all" ? "active" : ""}
            onClick={() => setTab("all")}
          >
            All Cards
          </span>
          <span
            className={tab === "pinned" ? "active" : ""}
            onClick={() => setTab("pinned")}
          >
            Pinned
          </span>
          <span
            className={tab === "trash" ? "active" : ""}
            onClick={() => setTab("trash")}
          >
            Trash
          </span>
        </div>

        {visibleCards.length === 0 && (
          <div className="empty-state">
            {tab === "trash" ? (
              <Trash2 size={32} className="empty-state-icon" />
            ) : tab === "pinned" ? (
              <Pin size={32} className="empty-state-icon" />
            ) : (
              <CreditCard size={32} className="empty-state-icon" />
            )}
            <p className="empty-state-title">
              {tab === "trash"
                ? "Trash is empty"
                : tab === "pinned"
                  ? "No pinned cards"
                  : "No cards yet"}
            </p>
            <p className="empty-state-desc">
              {tab === "trash"
                ? "Deleted cards appear here."
                : tab === "pinned"
                  ? "Pin a card to see it here."
                  : 'Click "Add Card" to get started.'}
            </p>
          </div>
        )}

        <div className="card-grid-tiles">
          {visibleCards.map((card) =>
            tab === "trash" ? (
              <div key={card.nickname} className="card-tile-trash-wrapper">
                <CardTile card={card} trashMode />
                <div className="note-trash-actions">
                  <button
                    className="btn-secondary"
                    onClick={() => onRestore(card.nickname)}
                  >
                    <RotateCcw size={14} />
                    Restore
                  </button>
                  <button
                    className="btn-danger"
                    onClick={() => onPermanentDeleteRequest(card.nickname)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <CardTile
                key={card.nickname}
                card={card}
                onClick={() => setSelected(card)}
                onTogglePin={onTogglePin}
              />
            ),
          )}
        </div>
      </div>

      {selected !== undefined && (
        <CardDetailPanel
          key={selected ? selected.nickname : "new"}
          card={selected}
          onClose={() => setSelected(undefined)}
          onSave={handleSave}
          onTogglePin={onTogglePin}
          onDeleteRequest={onSoftDelete}
        />
      )}
    </div>
  );
}

export default CardsView;
