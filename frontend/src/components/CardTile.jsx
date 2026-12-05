import { Pin, RotateCcw, Trash2, Wifi } from "lucide-react";
import { getTheme, maskCardNumber, detectNetwork } from "../utils/cardHelpers";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";

function CardTile({
  card,
  preview,
  inTrash,
  onOpen,
  onTogglePin,
  onRestore,
  onDeleteRequest,
}) {
  const theme = getTheme(card.theme);
  const network = detectNetwork(card.card_number);

  const tile = (
    <article
      className={`cx-ccard ${inTrash ? "is-trash" : ""}`}
      data-pattern={theme.pattern}
      style={{ background: theme.gradient }}
    >
      {onOpen && (
        <button
          type="button"
          className="cx-ccard__open"
          aria-label={`Open ${card.nickname}`}
          onClick={onOpen}
        />
      )}

      <div className="cx-ccard__body">
        <div className="cx-ccard__top">
          <span className="cx-ccard__network">{card.issuer || network}</span>
          {onTogglePin && (
            <IconButton
              small
              icon={Pin}
              fillActive
              active={card.is_favorite}
              aria-pressed={card.is_favorite}
              label={card.is_favorite ? "Unpin card" : "Pin card"}
              onClick={onTogglePin}
            />
          )}
        </div>

        <div className="cx-ccard__chiprow">
          <div className="cx-ccard__chip" />
          <Wifi className="cx-ccard__wifi" />
        </div>

        <p className="cx-ccard__number">{maskCardNumber(card.card_number)}</p>

        <div className="cx-ccard__bottom">
          <div>
            <p className="cx-ccard__holder">
              {card.cardholder_name || (preview ? "Cardholder name" : "")}
            </p>
            <p className="cx-ccard__nickname">{card.nickname}</p>
          </div>
          {card.expiry && <span className="cx-ccard__expiry">{card.expiry}</span>}
        </div>
      </div>
    </article>
  );

  if (!inTrash) return tile;

  return (
    <div className="cx-ccard-wrap">
      {tile}
      <div className="cx-trash-actions">
        <Button variant="ghost" size="sm" icon={RotateCcw} onClick={onRestore}>
          Restore
        </Button>
        <Button
          variant="danger"
          size="sm"
          icon={Trash2}
          onClick={onDeleteRequest}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

export default CardTile;
