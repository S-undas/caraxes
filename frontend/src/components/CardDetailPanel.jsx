import { useState, useEffect } from "react";
import { ArrowLeft, Pin, Trash2, Eye, EyeOff } from "lucide-react";
import {
  CARD_THEMES,
  getTheme,
  formatCardNumber,
  detectNetwork,
  getAutoTheme,
} from "../utils/cardHelpers";

function CardDetailPanel({
  card,
  onClose,
  onSave,
  onTogglePin,
  onDeleteRequest,
}) {
  const [cardNumber, setCardNumber] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [nickname, setNickname] = useState("");
  const [issuer, setIssuer] = useState("");
  const [theme, setTheme] = useState(
    card ? card.theme || "crimson" : "crimson",
  );
  const [themeManuallySet, setThemeManuallySet] = useState(!!card);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showCvv, setShowCvv] = useState(false);
  const [error, setError] = useState("");
  const [themeMatched, setThemeMatched] = useState(false);

  useEffect(() => {
    setCardNumber(card ? card.card_number : "");
    setCardholderName(card ? card.cardholder_name : "");
    setExpiry(card ? card.expiry : "");
    setCvv(card ? card.cvv : "");
    setNickname(card ? card.nickname : "");
    setIssuer(card ? card.issuer : "");
    setTheme(card ? card.theme || "crimson" : "crimson");
    setThemeManuallySet(!!card);
    setShowThemePicker(false);
    setError("");
  }, [card]);

  useEffect(() => {
    if (!themeManuallySet) {
      const { theme: autoTheme, matched } = getAutoTheme(issuer, cardNumber);
      setTheme(autoTheme);
      setThemeMatched(matched);
    }
  }, [issuer, cardNumber, themeManuallySet]);

  function handleExpiryChange(e) {
    let v = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + " / " + v.slice(2);
    setExpiry(v);
  }

  function handleSave() {
    if (!cardNumber.trim() || !cardholderName.trim() || !nickname.trim()) {
      setError("Card number, cardholder name, and nickname are required.");
      return;
    }
    setError("");
    onSave(
      card ? card.nickname : null,
      cardNumber,
      cardholderName,
      expiry,
      cvv,
      nickname,
      issuer,
      theme,
    );
  }

  return (
    <div className="note-panel">
      <div className="note-panel-header">
        <button className="icon-btn" onClick={onClose} title="Back">
          <ArrowLeft size={16} />
        </button>
        <h2 className="note-panel-title">
          {card ? card.nickname : "New Card"}
        </h2>
      </div>

      <label>Card Number</label>
      <input
        value={cardNumber}
        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
        placeholder="1234 5678 9012 3456"
      />
      {cardNumber && (
        <p className="card-network-preview">{detectNetwork(cardNumber)}</p>
      )}

      <label>Cardholder Name</label>
      <input
        value={cardholderName}
        onChange={(e) => setCardholderName(e.target.value)}
        placeholder="Name on card"
      />

      <div className="card-expiry-row">
        <div>
          <label>Expiry Date</label>
          <input
            value={expiry}
            onChange={handleExpiryChange}
            placeholder="MM / YY"
          />
        </div>
        <div>
          <label>CVV</label>
          <div className="password-field">
            <input
              type={showCvv ? "text" : "password"}
              value={cvv}
              onChange={(e) =>
                setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="123"
            />
            <button className="icon-btn" onClick={() => setShowCvv(!showCvv)}>
              {showCvv ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
      </div>

      <label>Nickname</label>
      <input
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        placeholder="e.g., Personal Card"
      />

      <label>Issuer (optional)</label>
      <input
        value={issuer}
        onChange={(e) => setIssuer(e.target.value)}
        placeholder="e.g., HBL, Chase"
      />

      <label>Appearance</label>
      <div className="theme-auto-row">
        <span
          className="theme-auto-preview"
          style={{ background: getTheme(theme).gradient }}
        />
        <span className="theme-auto-label">
          {getTheme(theme).label}{" "}
          {themeMatched ? "(auto-detected)" : "(default)"}
        </span>
        <button
          type="button"
          className="btn-secondary theme-customize-btn"
          onClick={() => setShowThemePicker(!showThemePicker)}
        >
          Customize
        </button>
      </div>

      {showThemePicker && (
        <div className="note-category-pills">
          {CARD_THEMES.map((t) => (
            <span
              key={t.key}
              className={`note-category-pill ${theme === t.key ? "active" : ""}`}
              style={
                theme === t.key
                  ? {
                      background: t.gradient,
                      color: "#fff",
                      borderColor: "transparent",
                    }
                  : {}
              }
              onClick={() => {
                setTheme(t.key);
                setThemeManuallySet(true);
              }}
            >
              {t.label}
            </span>
          ))}
        </div>
      )}

      {error && (
        <p style={{ color: "var(--error)", marginTop: "8px" }}>{error}</p>
      )}

      <div className="note-panel-footer">
        <span className="note-panel-edited">
          {card
            ? `Edited ${new Date(card.updated_at * 1000).toLocaleString()}`
            : ""}
        </span>
        <div className="note-panel-actions">
          {card && (
            <>
              <button
                className={`icon-btn note-pin-btn ${card.is_favorite ? "active" : ""}`}
                onClick={() => onTogglePin(card.nickname)}
                title="Pin"
              >
                <Pin
                  size={15}
                  fill={card.is_favorite ? "currentColor" : "none"}
                />
              </button>
              <button
                className="icon-btn"
                onClick={() => {
                  onDeleteRequest(card.nickname);
                  onClose();
                }}
                title="Delete"
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
          <button onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}

export default CardDetailPanel;
