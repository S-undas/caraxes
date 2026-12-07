import { useEffect, useState } from "react";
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
  const [manualTheme, setManualTheme] = useState(() => {
    if (!card) return null;
    const saved = card.theme || "crimson";
    const automatic = getAutoTheme(card.issuer, card.card_number).theme;
    return saved === automatic ? null : saved;
  });
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [error, setError] = useState(null);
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

  // The field with the problem may be scrolled out of view
  useEffect(() => {
    if (!error?.field) return;
    const field = document.querySelector(".cx-panel .cx-field.is-invalid");
    field?.querySelector("input").focus({ preventScroll: true });
    field?.scrollIntoView({ block: "nearest" });
  }, [error]);

  const errorFor = (field) => (error?.field === field ? error.message : "");

  function change(field, setValue, value) {
    setValue(value);
    if (error?.field === field) setError(null);
  }

  function handleExpiryChange(e) {
    let v = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + " / " + v.slice(2);
    change("expiry", setExpiry, v);
  }

  async function handleSave() {
    const missing = [
      ["cardNumber", cardNumber, "Card number is required."],
      ["cardholderName", cardholderName, "Cardholder name is required."],
      ["nickname", nickname, "Nickname is required."],
    ].find(([, value]) => !value.trim());
    const invalid = missing
      ? { field: missing[0], message: missing[2] }
      : validateCard({ cardNumber, expiry, cvv, savedExpiry: card?.expiry });
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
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
    if (result) {
      const field = result.startsWith("A card named") ? "nickname" : "";
      setError({ field, message: result });
    }
  }

  return (
    <SidePanel
      title={card ? "Edit card" : "New card"}
      onClose={onClose}
      error={error && !error.field ? error.message : ""}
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
        onChange={(e) =>
          change("cardNumber", setCardNumber, formatCardNumber(e.target.value))
        }
        error={errorFor("cardNumber")}
        autoFocus={!card}
        right={network !== "CARD" && <span className="cx-tag">{network}</span>}
      />

      <TextField
        label="Cardholder name"
        placeholder="Name on card"
        value={cardholderName}
        onChange={(e) =>
          change("cardholderName", setCardholderName, e.target.value)
        }
        error={errorFor("cardholderName")}
      />

      <div className="cx-fieldrow">
        <TextField
          label="Expiry date"
          placeholder="MM / YY"
          value={expiry}
          onChange={handleExpiryChange}
          error={errorFor("expiry")}
        />
        <PasswordField
          label="CVV"
          placeholder="123"
          value={cvv}
          onChange={(e) =>
            change(
              "cvv",
              setCvv,
              e.target.value.replace(/\D/g, "").slice(0, 4),
            )
          }
          error={errorFor("cvv")}
        />
      </div>

      <TextField
        label="Nickname"
        placeholder="e.g., Personal Card"
        value={nickname}
        onChange={(e) => change("nickname", setNickname, e.target.value)}
        error={errorFor("nickname")}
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
