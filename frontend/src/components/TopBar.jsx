import { useEffect, useRef } from "react";
import { Search, Plus } from "lucide-react";
import vaultIcon from "../assets/vault-icon.png";

function TopBar({ search, setSearch, onAddClick }) {
  const searchRef = useRef(null);

  useEffect(() => {
    function handleShortcut(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <div className="top-bar">
      <div className="top-bar-title">
        <img src={vaultIcon} alt="" className="top-bar-icon" />
        <div>
          <h1>Vault</h1>
          <p>All your secrets, secured on your device.</p>
        </div>
      </div>

      <div className="top-bar-actions">
        <div className="search-wrapper">
          <Search size={16} className="search-icon" />
          <input
            ref={searchRef}
            type="text"
            placeholder="Search passwords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <span className="search-kbd">Ctrl K</span>
        </div>

        <button onClick={onAddClick} className="add-new-btn">
          <Plus size={16} />
          Add New
        </button>
      </div>
    </div>
  );
}

export default TopBar;
