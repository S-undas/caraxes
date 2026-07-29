import { Lock, ShieldAlert, Layers, Clock } from "lucide-react";

function StatCards({ stats }) {
  if (!stats) return null;
  const [total, weak, duplicates, recentlyAdded] = stats;

  const cards = [
    { label: "Total Passwords", value: total, icon: Lock, tone: "neutral" },
    { label: "Weak Passwords", value: weak, icon: ShieldAlert, tone: "error" },
    {
      label: "Duplicate Passwords",
      value: duplicates,
      icon: Layers,
      tone: "warning",
    },
    {
      label: "Recently Added",
      value: recentlyAdded,
      icon: Clock,
      tone: "success",
    },
  ];

  return (
    <div className="stat-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="stat-card">
            <div className={`stat-icon stat-icon-${card.tone}`}>
              <Icon size={25} />
            </div>
            <div>
              <p className="stat-label">{card.label}</p>
              <p className={`stat-value stat-value-${card.tone}`}>
                {card.value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default StatCards;
