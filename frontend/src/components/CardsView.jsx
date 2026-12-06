import { useState } from "react";
import { CreditCard, Pin, Plus, Search, Trash2 } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import SearchInput from "./ui/SearchInput";
import Button from "./ui/Button";
import SegmentedTabs from "./ui/SegmentedTabs";
import EmptyState from "./ui/EmptyState";
import CardTile from "./CardTile";
import CardDetailPanel from "./CardDetailPanel";
import useDiscardGuard from "./useDiscardGuard";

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
  const [guard, discardModal] = useDiscardGuard();

  const activeCards = cards.filter((c) => !c.is_deleted);
  const counts = {
    all: activeCards.length,
    pinned: activeCards.filter((c) => c.is_favorite).length,
    trash: cards.length - activeCards.length,
  };

  let visibleCards = tab === "trash" ? cards.filter((c) => c.is_deleted) : activeCards;
  if (tab === "pinned") visibleCards = visibleCards.filter((c) => c.is_favorite);
  if (search) {
    const query = search.toLowerCase();
    visibleCards = visibleCards.filter(
      (c) =>
        c.nickname.toLowerCase().includes(query) ||
        c.cardholder_name.toLowerCase().includes(query) ||
        c.issuer.toLowerCase().includes(query),
    );
  }

  const selectedCard =
    typeof selected === "number" ? cards.find((c) => c.id === selected) : null;
  const panelOpen = selected === null || !!selectedCard;

  async function handleSave(originalId, ...fields) {
    const error = originalId
      ? await onUpdateCard(originalId, ...fields)
      : await onAddCard(...fields);
    if (!error) setSelected(undefined);
    return error;
  }

  const addButton = (
    <Button
      icon={Plus}
      collapse
      onClick={() => guard(() => setSelected(null))}
    >
      Add card
    </Button>
  );

  let empty = null;
  if (visibleCards.length === 0) {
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
          description="Deleted cards appear here."
        />
      );
    } else if (tab === "pinned") {
      empty = (
        <EmptyState
          icon={Pin}
          title="No pinned cards"
          description="Pin a card and it will show up here."
        />
      );
    } else {
      empty = (
        <EmptyState
          icon={CreditCard}
          title="No cards yet"
          description="Card details are encrypted and stay on this device."
          action={addButton}
        />
      );
    }
  }

  return (
    <div className="cx-page">
      <PageHeader
        icon={CreditCard}
        title="Cards"
        subtitle="Securely store your cards and payment details."
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search cards…"
        />
        {addButton}
      </PageHeader>

      <div className={panelOpen ? "cx-split" : ""}>
        <div className="cx-split__main">
          <div className="cx-toolbar">
            <SegmentedTabs
              label="Filter cards"
              value={tab}
              onChange={setTab}
              tabs={[
                { id: "all", label: "All cards", count: counts.all },
                { id: "pinned", label: "Pinned", count: counts.pinned },
                { id: "trash", label: "Trash", count: counts.trash },
              ]}
            />
          </div>

          {empty}

          <div className="cx-cards">
            {visibleCards.map((card) => (
              <CardTile
                key={card.id}
                card={card}
                inTrash={tab === "trash"}
                onOpen={
                  tab === "trash"
                    ? undefined
                    : () => guard(() => setSelected(card.id))
                }
                onTogglePin={
                  tab === "trash" ? undefined : () => onTogglePin(card.id)
                }
                onRestore={() => onRestore(card.id)}
                onDeleteRequest={() => onPermanentDeleteRequest(card.id)}
              />
            ))}
          </div>
        </div>

        {panelOpen && (
          <CardDetailPanel
            key={selectedCard ? selectedCard.id : "new"}
            card={selectedCard}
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

export default CardsView;
