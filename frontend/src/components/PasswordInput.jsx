import { useState, useRef, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";

function PasswordInput({ label, value, onChange, onEnter, autoFocus }) {
  const [visible, setVisible] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  function handleKeyDown(e) {
    if (e.key === "Enter" && onEnter) {
      onEnter();
    }
  }

  return (
    <div className="password-input-group">
      {label && <label className="field-label">{label}</label>}
      <div className="password-input-wrapper">
        <input
          ref={inputRef}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

export default PasswordInput;
