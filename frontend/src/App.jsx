import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import CreateVaultPage from "./pages/CreateVaultPage";
import UnlockPage from "./pages/UnlockPage";
import MainAppPage from "./pages/MainAppPage";
import AuthCard from "./components/AuthCard";
import VaultCreatedPage from "./pages/VaultCreatedPage";
import "./styles/index.css";
import { useToast } from "./components/ui/toastContext";

function App() {
  const toast = useToast();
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
  const [editingSite, setEditingSite] = useState(null);
  const [activeView, setActiveView] = useState("vault");
  const [confirmingDelete, setConfirmingDelete] = useState(null);
  const [confirmingPermanentDelete, setConfirmingPermanentDelete] =
    useState(null);
  const [vaultJustCreated, setVaultJustCreated] = useState(false);
  const [autoLockMinutes, setAutoLockMinutes] = useState(5);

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
    try {
      await invoke("init_vault", { password });
      setVaultExists(true);
      setVaultJustCreated(true);
    } catch (err) {
      setError(err);
    }
  }

  async function handleContinueAfterCreate() {
    await loadVaultData();
    setVaultJustCreated(false);
  }

  async function handleUnlock() {
    setError("");
    try {
      await invoke("unlock_vault", { password });
      await loadVaultData();
    } catch (err) {
      setError(err);
    }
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

  function handleUpdate(site) {
    setEditingSite(site);
  }

  function handleDelete(site) {
    setConfirmingDelete(site);
  }

  async function confirmSoftDelete() {
    setError("");
    try {
      await invoke("soft_delete_cmd", { site: confirmingDelete });
      setConfirmingDelete(null);
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      setError(err);
    }
  }

  async function handleRestore(site) {
    setError("");
    try {
      await invoke("restore_cmd", { site });
      await loadVaultData();
      toast("Password restored");
    } catch (err) {
      setError(err);
    }
  }

  function handlePermanentDelete(site) {
    setConfirmingPermanentDelete(site);
  }

  async function confirmPermanentDelete() {
    setError("");
    try {
      await invoke("permanently_delete_cmd", {
        site: confirmingPermanentDelete,
      });
      setConfirmingPermanentDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      setError(err);
    }
  }

  async function handleToggleFavorite(site) {
    setEntries((prev) =>
      prev.map((e) =>
        e.site === site ? { ...e, is_favorite: !e.is_favorite } : e,
      ),
    );
    try {
      await invoke("toggle_favorite_cmd", { site });
    } catch (err) {
      setEntries((prev) =>
        prev.map((e) =>
          e.site === site ? { ...e, is_favorite: !e.is_favorite } : e,
        ),
      );
      setError(err);
    }
  }

  async function handleAddNote(title, body, category) {
    setError("");
    try {
      await invoke("add_note", { title, body, category });
      await loadVaultData();
      toast("Note added");
    } catch (err) {
      setError(err);
    }
  }

  async function handleUpdateNote(originalTitle, title, body, category) {
    setError("");
    try {
      await invoke("update_note", { originalTitle, title, body, category });
      await loadVaultData();
      toast("Note saved");
    } catch (err) {
      setError(err);
    }
  }

  async function handleToggleNotePin(title) {
    setNotes((prev) =>
      prev.map((n) =>
        n.title === title ? { ...n, is_favorite: !n.is_favorite } : n,
      ),
    );
    try {
      await invoke("toggle_note_favorite_cmd", { title });
    } catch (err) {
      setNotes((prev) =>
        prev.map((n) =>
          n.title === title ? { ...n, is_favorite: !n.is_favorite } : n,
        ),
      );
      setError(err);
    }
  }

  async function handleSoftDeleteNote(title) {
    setError("");
    try {
      await invoke("soft_delete_note_cmd", { title });
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      setError(err);
    }
  }

  async function handleRestoreNote(title) {
    setError("");
    try {
      await invoke("restore_note_cmd", { title });
      await loadVaultData();
      toast("Note restored");
    } catch (err) {
      setError(err);
    }
  }

  function handlePermanentDeleteNoteRequest(title) {
    setConfirmingNoteDelete(title);
  }

  async function confirmPermanentDeleteNote() {
    setError("");
    try {
      await invoke("permanently_delete_note_cmd", {
        title: confirmingNoteDelete,
      });
      setConfirmingNoteDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      setError(err);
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
    setError("");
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
      setError(err);
      return err;
    }
  }

  async function handleUpdateCard(
    originalNickname,
    cardNumber,
    cardholderName,
    expiry,
    cvv,
    nickname,
    issuer,
    theme,
  ) {
    setError("");
    try {
      await invoke("update_card", {
        originalNickname,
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
      setError(err);
      return err;
    }
  }

  async function handleToggleCardPin(nickname) {
    setCards((prev) =>
      prev.map((c) =>
        c.nickname === nickname ? { ...c, is_favorite: !c.is_favorite } : c,
      ),
    );
    try {
      await invoke("toggle_card_favorite_cmd", { nickname });
    } catch (err) {
      setCards((prev) =>
        prev.map((c) =>
          c.nickname === nickname ? { ...c, is_favorite: !c.is_favorite } : c,
        ),
      );
      setError(err);
    }
  }

  async function handleSoftDeleteCard(nickname) {
    setError("");
    try {
      await invoke("soft_delete_card_cmd", { nickname });
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      setError(err);
    }
  }

  async function handleRestoreCard(nickname) {
    setError("");
    try {
      await invoke("restore_card_cmd", { nickname });
      await loadVaultData();
      toast("Card restored");
    } catch (err) {
      setError(err);
    }
  }

  function handlePermanentDeleteCardRequest(nickname) {
    setConfirmingCardDelete(nickname);
  }

  async function confirmPermanentDeleteCard() {
    setError("");
    try {
      await invoke("permanently_delete_card_cmd", {
        nickname: confirmingCardDelete,
      });
      setConfirmingCardDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      setError(err);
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
    setError("");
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
      setError(err);
      return err;
    }
  }

  async function handleUpdateIdentity(originalLabel, label, fullName, fields) {
    setError("");
    try {
      await invoke("update_identity", {
        originalLabel,
        label,
        fullName,
        ...identityFieldArgs(fields),
      });
      await loadVaultData();
      toast("Identity saved");
      return null;
    } catch (err) {
      setError(err);
      return err;
    }
  }

  async function handleToggleIdentityPin(label) {
    setIdentities((prev) =>
      prev.map((i) =>
        i.label === label ? { ...i, is_favorite: !i.is_favorite } : i,
      ),
    );
    try {
      await invoke("toggle_identity_favorite_cmd", { label });
    } catch (err) {
      setIdentities((prev) =>
        prev.map((i) =>
          i.label === label ? { ...i, is_favorite: !i.is_favorite } : i,
        ),
      );
      setError(err);
    }
  }

  async function handleSoftDeleteIdentity(label) {
    setError("");
    try {
      await invoke("soft_delete_identity_cmd", { label });
      await loadVaultData();
      toast("Moved to Trash");
    } catch (err) {
      setError(err);
    }
  }

  async function handleRestoreIdentity(label) {
    setError("");
    try {
      await invoke("restore_identity_cmd", { label });
      await loadVaultData();
      toast("Identity restored");
    } catch (err) {
      setError(err);
    }
  }

  function handlePermanentDeleteIdentityRequest(label) {
    setConfirmingIdentityDelete(label);
  }

  async function confirmPermanentDeleteIdentity() {
    setError("");
    try {
      await invoke("permanently_delete_identity_cmd", {
        label: confirmingIdentityDelete,
      });
      setConfirmingIdentityDelete(null);
      await loadVaultData();
      toast("Deleted permanently");
    } catch (err) {
      setError(err);
    }
  }

  function handleLock() {
    invoke("lock_vault").catch(() => {});
    setEntries(null);
    setStats(null);
    setPassword("");
    setActiveView("vault");
    setError("");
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
        setShowAddModal={setShowAddModal}
        editingSite={editingSite}
        setEditingSite={setEditingSite}
        password={password}
        activeView={activeView}
        setActiveView={setActiveView}
        confirmingDelete={confirmingDelete}
        setConfirmingDelete={setConfirmingDelete}
        confirmingPermanentDelete={confirmingPermanentDelete}
        setConfirmingPermanentDelete={setConfirmingPermanentDelete}
        autoLockMinutes={autoLockMinutes}
        setAutoLockMinutes={setAutoLockMinutes}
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
        error={error}
      />
    );
  }

  return (
    <UnlockPage
      password={password}
      setPassword={setPassword}
      onUnlock={handleUnlock}
      error={error}
    />
  );
}

export default App;
