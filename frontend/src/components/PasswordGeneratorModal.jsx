import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { Key, Copy, Check } from "lucide-react";

const SYMBOL_COLORS = ["#4FC3F7", "#81C784", "#BA68C8", "#F06292", "#4DD0E1"];

function colorizePassword(password) {
  let symbolIndex = 0;
  return password.split("").map((char, i) => {
    let color = "var(--text-primary)";
    if (/[0-9]/.test(char)) {
      color = "var(--warning)";
    } else if (!/[a-zA-Z]/.test(char)) {
      color = SYMBOL_COLORS[symbolIndex % SYMBOL_COLORS.length];
      symbolIndex++;
    }
    return (
      <span key={i} style={{ color }}>
        {char}
      </span>
    );
  });
}

function PasswordGeneratorModal({ isOpen, onClose, onUsePassword }) {
  const [length, setLength] = useState(24);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [generated, setGenerated] = useState("");
  const [strength, setStrength] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    invoke("generate_password_cmd", {
      length,
      uppercase: useUpper,
      lowercase: useLower,
      numbers: useNumbers,
      symbols: useSymbols,
    }).then(setGenerated);
  }, [isOpen, length, useUpper, useLower, useNumbers, useSymbols]);

  useEffect(() => {
    if (generated) {
      invoke("password_strength_cmd", { password: generated }).then(
        setStrength,
      );
    }
  }, [generated]);

  if (!isOpen) return null;

  const strengthColor =
    strength === "Strong"
      ? "var(--success)"
      : strength === "Medium"
        ? "var(--warning)"
        : "var(--error)";
  const strengthPercent =
    strength === "Strong" ? 100 : strength === "Medium" ? 60 : 25;

  async function handleCopy() {
    await writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget)
          e.currentTarget.dataset.downOnOverlay = "true";
      }}
      onClick={(e) => {
        if (
          e.target === e.currentTarget &&
          e.currentTarget.dataset.downOnOverlay === "true"
        ) {
          onClose();
        }
        e.currentTarget.dataset.downOnOverlay = "false";
      }}
    >
      <div className="modal generator-modal">
        <button className="modal-close generator-modal-close" onClick={onClose}>
          ×
        </button>

        <div className="generator-header">
          <Key size={22} color="var(--accent)" />
          <div>
            <h2 className="generator-heading">Password Generator</h2>
            <p className="modal-subtext">Generate strong, unique passwords.</p>
          </div>
        </div>

        <div className="generator-box">
          <div className="generator-row">
            <span>Length</span>
            <input
              type="range"
              min="8"
              max="32"
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
            />
            <span className="generator-length-box">{length}</span>
          </div>

          <div className="generator-checks">
            <label>
              <input
                type="checkbox"
                checked={useUpper}
                onChange={(e) => setUseUpper(e.target.checked)}
              />{" "}
              Uppercase (A-Z)
            </label>
            <label>
              <input
                type="checkbox"
                checked={useLower}
                onChange={(e) => setUseLower(e.target.checked)}
              />{" "}
              Lowercase (a-z)
            </label>
            <label>
              <input
                type="checkbox"
                checked={useNumbers}
                onChange={(e) => setUseNumbers(e.target.checked)}
              />{" "}
              Numbers (0-9)
            </label>
            <label>
              <input
                type="checkbox"
                checked={useSymbols}
                onChange={(e) => setUseSymbols(e.target.checked)}
              />{" "}
              Symbols (!@#%)
            </label>
          </div>

          <div className="generated-password-row">
            <span className="generated-password-text">
              {colorizePassword(generated)}
            </span>
            <button className="icon-btn" onClick={handleCopy} title="Copy">
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>

          {strength && (
            <div className="strength-row">
              <span>Strength:</span>
              <div className="strength-bar">
                <div
                  className="strength-fill"
                  style={{
                    width: `${strengthPercent}%`,
                    backgroundColor: strengthColor,
                  }}
                />
              </div>
              <span style={{ color: strengthColor }}>{strength}</span>
            </div>
          )}

          <p className="generator-tip">
            Tip: Use at least 16 characters for maximum security.
          </p>
        </div>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            onClick={() => {
              onUsePassword(generated);
              onClose();
            }}
          >
            Use This Password
          </button>
        </div>
      </div>
    </div>
  );
}

export default PasswordGeneratorModal;
