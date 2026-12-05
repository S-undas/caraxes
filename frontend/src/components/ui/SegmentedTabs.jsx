function SegmentedTabs({ tabs, value, onChange, label }) {
  return (
    <div className="cx-tabs" role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          className={`cx-tab ${value === tab.id ? "is-on" : ""}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          {tab.count != null && <span className="cx-tab__n">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export default SegmentedTabs;
