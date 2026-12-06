import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { Sparkles, Copy, RefreshCw } from "lucide-react";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import IconButton from "./ui/IconButton";
import Checkbox from "./ui/Checkbox";
import StrengthBar from "./ui/StrengthBar";
import { useToast } from "./ui/toastContext";

function colorizePassword(password) {
  return password.split("").map((char, i) => {
    let className = "";
    if (/[0-9]/.test(char)) {
      className = "cx-gen__digit";
    } else if (!/[a-zA-Z]/.test(char)) {
      className = "cx-gen__symbol";
    }
    return (
      <span key={i} className={className}>
        {char}
      </span>
    );
  });
}

const MIN_LENGTH = 8;
const MAX_LENGTH = 32;

function PasswordGeneratorModal({ isOpen, onClose, onUsePassword }) {
  const toast = useToast();
  const [length, setLength] = useState(24);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [generated, setGenerated] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    invoke("generate_password_cmd", {
      length,
      uppercase: useUpper,
      lowercase: useLower,
      numbers: useNumbers,
      symbols: useSymbols,
    }).then(setGenerated);
  }, [isOpen, length, useUpper, useLower, useNumbers, useSymbols, refreshCount]);

  async function handleCopy() {
    await writeText(generated);
    toast("Password copied");
  }

  const lengthPercent = ((length - MIN_LENGTH) / (MAX_LENGTH - MIN_LENGTH)) * 100;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      icon={Sparkles}
      title="Password generator"
      subtitle="Generate strong, unique passwords."
      width={520}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!generated}
            onClick={() => {
              onUsePassword(generated);
              onClose();
            }}
          >
            Use this password
          </Button>
        </>
      }
    >
      <div className="cx-gen__length">
        <span>Length</span>
        <input
          type="range"
          className="cx-range"
          min={MIN_LENGTH}
          max={MAX_LENGTH}
          value={length}
          style={{ "--fill": `${lengthPercent}%` }}
          aria-label="Password length"
          onChange={(e) => setLength(Number(e.target.value))}
        />
        <span className="cx-gen__count">{length}</span>
      </div>

      <div className="cx-gen__options">
        <Checkbox label="Uppercase (A-Z)" checked={useUpper} onChange={setUseUpper} />
        <Checkbox label="Lowercase (a-z)" checked={useLower} onChange={setUseLower} />
        <Checkbox label="Numbers (0-9)" checked={useNumbers} onChange={setUseNumbers} />
        <Checkbox label="Symbols (!@#%)" checked={useSymbols} onChange={setUseSymbols} />
      </div>

      <div className="cx-gen__output">
        <span className="cx-gen__password">{colorizePassword(generated)}</span>
        <IconButton
          small
          icon={RefreshCw}
          label="Generate another"
          onClick={() => setRefreshCount((n) => n + 1)}
        />
        <IconButton
          small
          icon={Copy}
          label="Copy password"
          disabled={!generated}
          onClick={handleCopy}
        />
      </div>

      <StrengthBar password={generated} />

      <p className="cx-gen__tip">
        {generated
          ? "Tip: Use at least 16 characters for maximum security."
          : "Select at least one character type."}
      </p>
    </Modal>
  );
}

export default PasswordGeneratorModal;
