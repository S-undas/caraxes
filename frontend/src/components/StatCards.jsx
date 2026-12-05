import { Lock, ShieldAlert, Layers, Clock } from "lucide-react";

function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

function StatCards({ stats }) {
  if (!stats) return null;
  const [total, weak, duplicates, recentlyAdded] = stats;

  const cards = [
    {
      label: "Total passwords",
      value: total,
      icon: Lock,
      hint: total === 0 ? "Nothing saved yet" : "Saved on this device",
    },
    {
      label: "Weak",
      value: weak,
      icon: ShieldAlert,
      tone: weak > 0 ? "warn" : undefined,
      hint: weak > 0 ? "Worth updating" : "All passwords look solid",
    },
    {
      label: "Reused",
      value: duplicates,
      icon: Layers,
      tone: duplicates > 0 ? "bad" : undefined,
      hint: duplicates > 0 ? "Same password on multiple sites" : "No reuse found",
    },
    {
      label: "Recently added",
      value: recentlyAdded,
      icon: Clock,
      tone: "good",
      hint: `${plural(recentlyAdded, "entry", "entries")} in the last 7 days`,
    },
  ];

  return (
    <section className="cx-stats" aria-label="Vault summary">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`cx-stat ${card.tone ? `cx-stat--${card.tone}` : ""}`}
          >
            <p className="cx-stat__label">
              <Icon className="cx-icon" size={14} />
              {card.label}
            </p>
            <p className="cx-stat__value">{card.value}</p>
            <p className="cx-stat__hint">{card.hint}</p>
          </div>
        );
      })}
    </section>
  );
}

export default StatCards;
