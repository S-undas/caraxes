import { useState } from "react";
import { Pin, Trash2 } from "lucide-react";
import {
  CARD_THEMES,
  getTheme,
  formatCardNumber,
  detectNetwork,
  getAutoTheme,
  validateCard,
} from "../utils/cardHelpers";
import SidePanel from "./ui/SidePanel";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";
import TextField from "./ui/TextField";
import PasswordField from "./ui/PasswordField";
import CardTile from "./CardTile";
import ConfirmModal from "./ConfirmModal";
import { useReportDirty } from "./ui/dirtyContext";

function CardDetailPanel({
  card,
  onClose,
  onSave,
  onTogglePin,
  onDeleteRequest,
}) {
  const [cardNumber, setCardNumber] = useState(card ? card.card_number : "");
  const [cardholderName, setCardholderName] = useState(
    card ? card.cardholder_name : "",
  );
  const [expiry, setExpiry] = useState(card ? card.expiry : "");
  const [cvv, setCvv] = useState(card ? card.cvv : "");
  const [nickname, setNickname] = useState(card ? card.nickname : "");
  const [issuer, setIssuer] = useState(card ? card.issuer : "");
  const [manualTheme, setManualTheme] = useState(
    card ? card.theme || "crimson" : null,
  );
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [error, setError] = useState("");
  const [confirmingTrash, setConfirmingTrash] = useState(false);

  const snapshot = JSON.stringify([
    cardNumber,
    cardholderName,
    expiry,
    cvv,
    nickname,
    issuer,
    manualTheme,
  ]);
  const [initial] = useState(snapshot);
  useReportDirty(snapshot !== initial);

  const auto = getAutoTheme(issuer, cardNumber);
  const theme = manualTheme ?? auto.theme;
  const themeNote = manualTheme
    ? "Custom"
    : auto.matched
      ? "Auto-detected"
      : "Default";
  const network = detectNetwork(cardNumber);

  function handleExpiryChange(e) {
    let v = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + " / " + v.slice(2);
    setExpiry(v);
  }

  async function handleSave() {
    if (!cardNumber.trim() || !cardholderName.trim() || !nickname.trim()) {
      setError("Card number, cardholder name, and nickname are required.");
      return;
    }
    const invalid = validateCard({ cardNumber, expiry, cvv });
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    const result = await onSave(
      card ? card.id : null,
      cardNumber,
      cardholderName,
      expiry,
      cvv,
      nickname,
      issuer,
      theme,
    );
    if (result) setError(result);
  }

  return (
    <SidePanel
      title={card ? "Edit card" : "New card"}
      onClose={onClose}
      error={error}
      footer={
        <>
          <span className="cx-panel__meta">
            {card
              ? `Edited ${new Date(card.updated_at * 1000).toLocaleString()}`
              : ""}
          </span>
          {card && (
            <>
              <IconButton
                icon={Pin}
                fillActive
                active={card.is_favorite}
                aria-pressed={card.is_favorite}
                label={card.is_favorite ? "Unpin card" : "Pin card"}
                onClick={() => onTogglePin(card.id)}
              />
              <IconButton
                icon={Trash2}
                label="Move to Trash"
                onClick={() => setConfirmingTrash(true)}
              />
            </>
          )}
          <Button onClick={handleSave}>Save</Button>
        </>
      }
    >
      <CardTile
        preview
        card={{
          card_number: cardNumber,
          cardholder_name: cardholderName,
          expiry,
          nickname,
          issuer,
          theme,
        }}
      />

      <TextField
        label="Card number"
        placeholder="1234 5678 9012 3456"
        value={cardNumber}
        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
        autoFocus={!card}
        right={network !== "CARD" && <span className="cx-tag">{network}</span>}
      />

      <TextField
        label="Cardholder name"
        placeholder="Name on card"
        value={cardholderName}
        onChange={(e) => setCardholderName(e.target.value)}
      />

      <div className="cx-fieldrow">
        <TextField
          label="Expiry date"
          placeholder="MM / YY"
          value={expiry}
          onChange={handleExpiryChange}
        />
        <PasswordField
          label="CVV"
          placeholder="123"
          value={cvv}
          onChange={(e) =>
            setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
          }
        />
      </div>

      <TextField
        label="Nickname"
        placeholder="e.g., Personal Card"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
      />

      <TextField
        label="Issuer (optional)"
        placeholder="e.g., HBL, Chase"
        value={issuer}
        onChange={(e) => setIssuer(e.target.value)}
      />

      <div className="cx-field">
        <label id="card-appearance-label">Appearance</label>
        <div className="cx-appearance">
          <span
            className="cx-appearance__swatch"
            style={{ background: getTheme(theme).gradient }}
          />
          <span className="cx-appearance__label">
            {getTheme(theme).label}
            <em>{themeNote}</em>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowThemePicker((open) => !open)}
          >
            Customize
          </Button>
        </div>

        {showThemePicker && (
          <div
            className="cx-swatches"
            role="radiogroup"
            aria-labelledby="card-appearance-label"
          >
            {CARD_THEMES.map((t) => (
              <button
                key={t.key}
                type="button"
                role="radio"
                aria-checked={theme === t.key}
                aria-label={t.label}
                title={t.label}
                className={`cx-swatch ${theme === t.key ? "is-on" : ""}`}
                style={{ background: t.gradient }}
                onClick={() => setManualTheme(t.key)}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmingTrash}
        question="Move to Trash?"
        message="This item will be moved to Trash. You can restore it later."
        confirmLabel="Move to Trash"
        onConfirm={() => {
          setConfirmingTrash(false);
          onDeleteRequest(card.id);
        }}
        onCancel={() => setConfirmingTrash(false)}
      />
    </SidePanel>
  );
}

export default CardDetailPanel;
