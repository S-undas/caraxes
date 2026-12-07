import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import CreateVaultPage from "./pages/CreateVaultPage";
import UnlockPage from "./pages/UnlockPage";
import MainAppPage from "./pages/MainAppPage";
import AuthCard from "./components/AuthCard";
import VaultCreatedPage from "./pages/VaultCreatedPage";
import "./styles/index.css";
import { useToast } from "./components/ui/toastContext";
import { useInterfaceSize } from "./utils/interfaceSize";

const AUTO_LOCK_KEY = "caraxes.autoLockMinutes";
const AUTO_LOCK_VALUES = [0, 1, 5, 15];

function loadAutoLock() {
  const saved = localStorage.getItem(AUTO_LOCK_KEY);
  return saved !== null && AUTO_LOCK_VALUES.includes(Number(saved))
    ? Number(saved)
    : 5;
}

function App() {
  const toast = useToast();
  const interfaceSize = useInterfaceSize();
  const [vaultExists, setVaultExists] = useState(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [entries, setEntries] = useState(null);
  const [stats, setStats] = useState(null);
  const [notes, setNotes] = useState([]);
  const [cards, setCards] = useState([]);
  const [identities, setIdentities] = useState([]);
  const [confirmingCardDelete, setConfirmingCardDelete] = useState(null);
  const [confirmingNoteDelete, setConfirmingNoteDelete] = useState(null);
  const [confirmingIdentityDelete, setConfirmingIdentityDelete] =
    useState(null);
  const [newSite, setNewSite] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newEntryPassword, setNewEntryPassword] = useState("");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeView, setActiveView] = useState("vault");
  const [confirmingDelete, setConfirmingDelete] = useState(null);
  const [confirmingPermanentDelete, setConfirmingPermanentDelete] =
    useState(null);
  const [vaultJustCreated, setVaultJustCreated] = useState(false);
  const [autoLockMinutes, setAutoLockMinutes] = useState(loadAutoLock);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const checkVault = invoke("vault_exists");
    const minDelay = new Promise((resolve) => setTimeout(resolve, 800));

    Promise.all([checkVault, minDelay]).then(([result]) => {
      setVaultExists(result);
    });
  }, []);

  useEffect(() => {
    if (!entries || autoLockMinutes === 0) return;

    let lastActivity = Date.now();
    const resetActivity = () => {
      lastActivity = Date.now();
    };

    window.addEventListener("mousemove", resetActivity);
    window.addEventListener("keydown", resetActivity);

    const interval = setInterval(() => {
      const idleMinutes = (Date.now() - lastActivity) / 1000 / 60;
      if (idleMinutes >= autoLockMinutes) {
        handleLock();
      }
    }, 5000);

    return () => {
      window.removeEventListener("mousemove", resetActivity);
      window.removeEventListener("keydown", resetActivity);
      clearInterval(interval);
    };
  }, [entries, autoLockMinutes]);

  async function loadVaultData() {
    const [
      [entriesResult, statsResult],
      notesResult,
      cardsResult,
      identitiesResult,
    ] = await Promise.all([
      invoke("get_vault_data"),
      invoke("get_notes"),
      invoke("get_cards"),
      invoke("get_identities"),
    ]);
    setEntries(entriesResult);
    setStats(statsResult);
    setNotes(notesResult);
    setCards(cardsResult);
    setIdentities(identitiesResult);
  }

  async function handleCreate() {
    setError("");
    setBusy(true);
    try {
      await invoke("init_vault", { password });
      setVaultExists(true);
      setVaultJustCreated(true);
    } catch (err) {
      setError(err);
    }
    setBusy(false);
  }

  async function handleContinueAfterCreate() {
    await loadVaultData();
    setVaultJustCreated(false);
  }

  async function handleUnlock() {
    setError("");
    setBusy(true);
    try {
      await invoke("unlock_vault", { password });
      await loadVaultData();
    } catch (err) {
      setError(err);
    }
    setBusy(false);
  }

  async function handleAdd() {
    setError("");
    try {
      await invoke("add_entry", {
        site: newSite,
        username: newUsername,
        entryPassword: newEntryPassword,
      });
      setNewSite("");
      setNewUsername("");
      setNewEntryPassword("");
      setShowAddModal(false);
      await loadVaultData();
      toast("Password added");
    } catch (err) {
      setError(err);
    }
  }

  function handleShowAddModal(open) {
    setShowAddModal(open);
    setError("");
  }

  function handleUpdate(id) {
    setEditingId(id);
  }

  function handleDelete(id) {
    setConfirmingDelete(id);
  }

  async function confirmSoftDelete() {
    try {
      await invoke("soft_delete_cmd", { id: confirmingDelete });
      setConfirmingDelete(null);
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      toast(err, "error");
    }
  }

  async function handleRestore(id) {
    try {
      await invoke("restore_cmd", { id });
      await loadVaultData();
      toast("Password restored");
    } catch (err) {
      toast(err, "error");
    }
  }

  function handlePermanentDelete(id) {
    setConfirmingPermanentDelete(id);
  }

  async function confirmPermanentDelete() {
    try {
      await invoke("permanently_delete_cmd", {
        id: confirmingPermanentDelete,
      });
      setConfirmingPermanentDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      toast(err, "error");
    }
  }

  async function handleToggleFavorite(id) {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, is_favorite: !e.is_favorite } : e,
      ),
    );
    try {
      await invoke("toggle_favorite_cmd", { id });
    } catch (err) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === id ? { ...e, is_favorite: !e.is_favorite } : e,
        ),
      );
      toast(err, "error");
    }
  }

  async function handleAddNote(title, body, category) {
    try {
      await invoke("add_note", { title, body, category });
      await loadVaultData();
      toast("Note added");
      return null;
    } catch (err) {
      return err;
    }
  }

  async function handleUpdateNote(id, title, body, category) {
    try {
      await invoke("update_note", { id, title, body, category });
      await loadVaultData();
      toast("Note saved");
      return null;
    } catch (err) {
      return err;
    }
  }

  async function handleToggleNotePin(id) {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, is_favorite: !n.is_favorite } : n,
      ),
    );
    try {
      await invoke("toggle_note_favorite_cmd", { id });
    } catch (err) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_favorite: !n.is_favorite } : n,
        ),
      );
      toast(err, "error");
    }
  }

  async function handleSoftDeleteNote(id) {
    try {
      await invoke("soft_delete_note_cmd", { id });
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      toast(err, "error");
    }
  }

  async function handleRestoreNote(id) {
    try {
      await invoke("restore_note_cmd", { id });
      await loadVaultData();
      toast("Note restored");
    } catch (err) {
      toast(err, "error");
    }
  }

  function handlePermanentDeleteNoteRequest(id) {
    setConfirmingNoteDelete(id);
  }

  async function confirmPermanentDeleteNote() {
    try {
      await invoke("permanently_delete_note_cmd", {
        id: confirmingNoteDelete,
      });
      setConfirmingNoteDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      toast(err, "error");
    }
  }

  async function handleAddCard(
    cardNumber,
    cardholderName,
    expiry,
    cvv,
    nickname,
    issuer,
    theme,
  ) {
    try {
      await invoke("add_card", {
        cardNumber,
        cardholderName,
        expiry,
        cvv,
        nickname,
        issuer,
        theme,
      });
      await loadVaultData();
      toast("Card added");
      return null;
    } catch (err) {
      return err;
    }
  }

  async function handleUpdateCard(
    id,
    cardNumber,
    cardholderName,
    expiry,
    cvv,
    nickname,
    issuer,
    theme,
  ) {
    try {
      await invoke("update_card", {
        id,
        cardNumber,
        cardholderName,
        expiry,
        cvv,
        nickname,
        issuer,
        theme,
      });
      await loadVaultData();
      toast("Card saved");
      return null;
    } catch (err) {
      return err;
    }
  }

  async function handleToggleCardPin(id) {
    setCards((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, is_favorite: !c.is_favorite } : c,
      ),
    );
    try {
      await invoke("toggle_card_favorite_cmd", { id });
    } catch (err) {
      setCards((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, is_favorite: !c.is_favorite } : c,
        ),
      );
      toast(err, "error");
    }
  }

  async function handleSoftDeleteCard(id) {
    try {
      await invoke("soft_delete_card_cmd", { id });
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      toast(err, "error");
    }
  }

  async function handleRestoreCard(id) {
    try {
      await invoke("restore_card_cmd", { id });
      await loadVaultData();
      toast("Card restored");
    } catch (err) {
      toast(err, "error");
    }
  }

  function handlePermanentDeleteCardRequest(id) {
    setConfirmingCardDelete(id);
  }

  async function confirmPermanentDeleteCard() {
    try {
      await invoke("permanently_delete_card_cmd", {
        id: confirmingCardDelete,
      });
      setConfirmingCardDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      toast(err, "error");
    }
  }

  function identityFieldArgs(fields) {
    return {
      field2Label: fields[0].label,
      field2Value: fields[0].value,
      field3Label: fields[1].label,
      field3Value: fields[1].value,
      field4Label: fields[2].label,
      field4Value: fields[2].value,
    };
  }

  async function handleAddIdentity(label, fullName, fields) {
    try {
      await invoke("add_identity", {
        label,
        fullName,
        ...identityFieldArgs(fields),
      });
      await loadVaultData();
      toast("Identity added");
      return null;
    } catch (err) {
      return err;
    }
  }

  async function handleUpdateIdentity(id, label, fullName, fields) {
    try {
      await invoke("update_identity", {
        id,
        label,
        fullName,
        ...identityFieldArgs(fields),
      });
      await loadVaultData();
      toast("Identity saved");
      return null;
    } catch (err) {
      return err;
    }
  }

  async function handleToggleIdentityPin(id) {
    setIdentities((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, is_favorite: !i.is_favorite } : i,
      ),
    );
    try {
      await invoke("toggle_identity_favorite_cmd", { id });
    } catch (err) {
      setIdentities((prev) =>
        prev.map((i) =>
          i.id === id ? { ...i, is_favorite: !i.is_favorite } : i,
        ),
      );
      toast(err, "error");
    }
  }

  async function handleSoftDeleteIdentity(id) {
    try {
      await invoke("soft_delete_identity_cmd", { id });
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      toast(err, "error");
    }
  }

  async function handleRestoreIdentity(id) {
    try {
      await invoke("restore_identity_cmd", { id });
      await loadVaultData();
      toast("Identity restored");
    } catch (err) {
      toast(err, "error");
    }
  }

  function handlePermanentDeleteIdentityRequest(id) {
    setConfirmingIdentityDelete(id);
  }

  async function confirmPermanentDeleteIdentity() {
    try {
      await invoke("permanently_delete_identity_cmd", {
        id: confirmingIdentityDelete,
      });
      setConfirmingIdentityDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      toast(err, "error");
    }
  }

  function handleAutoLockChange(minutes) {
    localStorage.setItem(AUTO_LOCK_KEY, String(minutes));
    setAutoLockMinutes(minutes);
  }

  function handleLock() {
    invoke("lock_vault").catch(() => {});
    setEntries(null);
    setStats(null);
    setNotes([]);
    setCards([]);
    setIdentities([]);
    setPassword("");
    setActiveView("vault");
    setError("");
    setSearch("");
    setShowAddModal(false);
    setNewSite("");
    setNewUsername("");
    setNewEntryPassword("");
    setEditingId(null);
    setConfirmingDelete(null);
    setConfirmingPermanentDelete(null);
    setConfirmingNoteDelete(null);
    setConfirmingCardDelete(null);
    setConfirmingIdentityDelete(null);
  }

  if (vaultExists === null) {
    return (
      <AuthCard title="Checking for existing vault…">
        <div className="cx-spinner" role="status" aria-label="Loading" />
      </AuthCard>
    );
  }

  if (vaultJustCreated) {
    return <VaultCreatedPage onContinue={handleContinueAfterCreate} />;
  }

  if (entries) {
    return (
      <MainAppPage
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
        setShowAddModal={handleShowAddModal}
        editingId={editingId}
        setEditingId={setEditingId}
        password={password}
        activeView={activeView}
        setActiveView={setActiveView}
        confirmingDelete={confirmingDelete}
        setConfirmingDelete={setConfirmingDelete}
        confirmingPermanentDelete={confirmingPermanentDelete}
        setConfirmingPermanentDelete={setConfirmingPermanentDelete}
        autoLockMinutes={autoLockMinutes}
        setAutoLockMinutes={handleAutoLockChange}
        interfaceSize={interfaceSize}
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        onConfirmSoftDelete={confirmSoftDelete}
        onToggleFavorite={handleToggleFavorite}
        onRestore={handleRestore}
        onPermanentDelete={handlePermanentDelete}
        onConfirmPermanentDelete={confirmPermanentDelete}
        onRefresh={loadVaultData}
        onLock={handleLock}
        error={error}
        notes={notes}
        onAddNote={handleAddNote}
        onUpdateNote={handleUpdateNote}
        onToggleNotePin={handleToggleNotePin}
        onSoftDeleteNote={handleSoftDeleteNote}
        onRestoreNote={handleRestoreNote}
        onPermanentDeleteNoteRequest={handlePermanentDeleteNoteRequest}
        confirmingNoteDelete={confirmingNoteDelete}
        setConfirmingNoteDelete={setConfirmingNoteDelete}
        onConfirmPermanentDeleteNote={confirmPermanentDeleteNote}
        cards={cards}
        onAddCard={handleAddCard}
        onUpdateCard={handleUpdateCard}
        onToggleCardPin={handleToggleCardPin}
        onSoftDeleteCard={handleSoftDeleteCard}
        onRestoreCard={handleRestoreCard}
        onPermanentDeleteCardRequest={handlePermanentDeleteCardRequest}
        confirmingCardDelete={confirmingCardDelete}
        setConfirmingCardDelete={setConfirmingCardDelete}
        onConfirmPermanentDeleteCard={confirmPermanentDeleteCard}
        identities={identities}
        onAddIdentity={handleAddIdentity}
        onUpdateIdentity={handleUpdateIdentity}
        onToggleIdentityPin={handleToggleIdentityPin}
        onSoftDeleteIdentity={handleSoftDeleteIdentity}
        onRestoreIdentity={handleRestoreIdentity}
        onPermanentDeleteIdentityRequest={handlePermanentDeleteIdentityRequest}
        confirmingIdentityDelete={confirmingIdentityDelete}
        setConfirmingIdentityDelete={setConfirmingIdentityDelete}
        onConfirmPermanentDeleteIdentity={confirmPermanentDeleteIdentity}
      />
    );
  }

  if (!vaultExists) {
    return (
      <CreateVaultPage
        password={password}
        setPassword={setPassword}
        onCreate={handleCreate}
        busy={busy}
        error={error}
      />
    );
  }

  return (
    <UnlockPage
      password={password}
      setPassword={setPassword}
      onUnlock={handleUnlock}
      busy={busy}
      error={error}
    />
  );
}

export default App;
