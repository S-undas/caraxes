import { useEffect, useRef } from "react";
import { Search } from "lucide-react";

function SearchInput({ value, onChange, placeholder = "Search…" }) {
  const ref = useRef(null);

  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (document.querySelector('[role="dialog"]')) return;
        e.preventDefault();
        ref.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="cx-search">
      <Search className="cx-icon" size={16} />
      <input
        ref={ref}
        type="text"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
      />
      <span className="cx-kbd">Ctrl K</span>
    </div>
  );
}

export default SearchInput;
