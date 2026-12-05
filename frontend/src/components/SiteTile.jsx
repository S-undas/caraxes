import { getSiteIcon } from "../utils/siteIcons";

const FALLBACK_COLORS = [
  "#8B5CF6",
  "#4CAF50",
  "#FFB300",
  "#2E9AFE",
  "#F06292",
  "#7A7D85",
  "#E8622C",
];

function getFallbackColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}

function SiteTile({ site }) {
  const iconSrc = getSiteIcon(site);
  if (iconSrc) {
    return (
      <div className="cx-tile cx-tile--brand">
        <img src={iconSrc} alt="" />
      </div>
    );
  }

  const color = getFallbackColor(site);
  return (
    <div
      className="cx-tile"
      style={{
        background: `linear-gradient(145deg, ${color}, color-mix(in srgb, ${color} 55%, #000))`,
      }}
    >
      {site.charAt(0).toUpperCase()}
    </div>
  );
}

export default SiteTile;
