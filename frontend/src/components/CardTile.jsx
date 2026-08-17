import { Pin, Wifi } from "lucide-react";
import { getTheme, maskCardNumber, detectNetwork } from "../utils/cardHelpers";

function CardTile({ card, onClick, onTogglePin, trashMode }) {
  const theme = getTheme(card.theme);
  const network = detectNetwork(card.card_number);

  return (
    <div
      className="card-tile"
      data-pattern={theme.pattern}
      style={{ background: theme.gradient }}
      onClick={onClick}
    >
      <div className="card-tile-top">
        <span className="card-tile-network">{card.issuer || network}</span>
        {!trashMode && (
          <Pin
            size={16}
            fill={card.is_favorite ? "currentColor" : "none"}
            className={`note-pin-icon ${card.is_favorite ? "active" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(card.nickname);
            }}
          />
        )}
      </div>

      <div className="card-tile-chip-row">
        <div className="card-tile-chip" />
        <Wifi size={20} className="card-tile-contactless" />
      </div>

      <p className="card-tile-number">{maskCardNumber(card.card_number)}</p>

      <div className="card-tile-bottom">
        <div>
          <p className="card-tile-holder">{card.cardholder_name}</p>
          <p className="card-tile-nickname">{card.nickname}</p>
        </div>
        {card.expiry && <span className="card-tile-expiry">{card.expiry}</span>}
      </div>
    </div>
  );
}

export default CardTile;
