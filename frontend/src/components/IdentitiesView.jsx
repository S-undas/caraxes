import { useState } from "react";
import { UserCircle, Pin, Plus, Search, Trash2 } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import SearchInput from "./ui/SearchInput";
import Button from "./ui/Button";
import SegmentedTabs from "./ui/SegmentedTabs";
import EmptyState from "./ui/EmptyState";
import IdentityCard from "./IdentityCard";
import IdentityDetailPanel from "./IdentityDetailPanel";
import useDiscardGuard from "./useDiscardGuard";

function IdentitiesView({
  identities,
  onAddIdentity,
  onUpdateIdentity,
  onTogglePin,
  onSoftDelete,
  onRestore,
  onPermanentDeleteRequest,
}) {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(undefined);
  const [guard, discardModal] = useDiscardGuard();

  const activeIdentities = identities.filter((i) => !i.is_deleted);
  const counts = {
    all: activeIdentities.length,
    pinned: activeIdentities.filter((i) => i.is_favorite).length,
    trash: identities.length - activeIdentities.length,
  };

  let visible = tab === "trash" ? identities.filter((i) => i.is_deleted) : activeIdentities;
  if (tab === "pinned") visible = visible.filter((i) => i.is_favorite);
  if (search) {
    const query = search.toLowerCase();
    visible = visible.filter((i) =>
      [i.label, i.full_name, i.field2_value, i.field3_value, i.field4_value].some(
        (value) => value?.toLowerCase().includes(query),
      ),
    );
  }

  const selectedIdentity =
    typeof selected === "number"
      ? identities.find((i) => i.id === selected)
      : null;
  const panelOpen = selected === null || !!selectedIdentity;

  async function handleSave(originalId, label, fullName, fields) {
    const error = originalId
      ? await onUpdateIdentity(originalId, label, fullName, fields)
      : await onAddIdentity(label, fullName, fields);
    if (!error) setSelected(undefined);
    return error;
  }

  const addButton = (
    <Button
      icon={Plus}
      collapse
      onClick={() => guard(() => setSelected(null))}
    >
      Add identity
    </Button>
  );

  let empty = null;
  if (visible.length === 0) {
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
          description="Deleted identities appear here."
        />
      );
    } else if (tab === "pinned") {
      empty = (
        <EmptyState
          icon={Pin}
          title="No pinned identities"
          description="Pin an identity and it will show up here."
        />
      );
    } else {
      empty = (
        <EmptyState
          icon={UserCircle}
          title="No identities yet"
          description="Keep names, IDs and addresses handy, encrypted on this device."
          action={addButton}
        />
      );
    }
  }

  return (
    <div className="cx-page">
      <PageHeader
        icon={UserCircle}
        title="Identities"
        subtitle="Store personal information securely for quick access."
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search identities…"
        />
        {addButton}
      </PageHeader>

      <div className={panelOpen ? "cx-split" : ""}>
        <div className="cx-split__main">
          <div className="cx-toolbar">
            <SegmentedTabs
              label="Filter identities"
              value={tab}
              onChange={setTab}
              tabs={[
                { id: "all", label: "All identities", count: counts.all },
                { id: "pinned", label: "Pinned", count: counts.pinned },
                { id: "trash", label: "Trash", count: counts.trash },
              ]}
            />
          </div>

          {empty}

          <div className="cx-idents">
            {visible.map((identity) => (
              <IdentityCard
                key={identity.id}
                identity={identity}
                inTrash={tab === "trash"}
                onOpen={
                  tab === "trash"
                    ? undefined
                    : () => guard(() => setSelected(identity.id))
                }
                onTogglePin={() => onTogglePin(identity.id)}
                onRestore={() => onRestore(identity.id)}
                onDeleteRequest={() => onPermanentDeleteRequest(identity.id)}
              />
            ))}
          </div>
        </div>

        {panelOpen && (
          <IdentityDetailPanel
            key={selectedIdentity ? selectedIdentity.id : "new"}
            identity={selectedIdentity}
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

export default IdentitiesView;
