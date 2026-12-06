import { Check, Circle } from "lucide-react";

function PasswordChecklist({ checks }) {
  const requirements = [
    { ok: checks.hasMinLength, label: "At least 8 characters" },
    {
      ok: checks.hasLetterNumberSymbol,
      label: "Include a letter, a number and a symbol",
    },
    { ok: checks.passwordsMatch, label: "Passwords match" },
  ];

  return (
    <ul className="cx-checklist">
      {requirements.map((item) => (
        <li key={item.label} className={item.ok ? "is-ok" : ""}>
          {item.ok ? <Check size={14} /> : <Circle size={14} />}
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export default PasswordChecklist;
