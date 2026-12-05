import { passwordStrength } from "../../utils/passwordStrength";

const LEVELS = {
  Weak: { filled: 1, color: "var(--bad)" },
  Medium: { filled: 2, color: "var(--warn)" },
  Strong: { filled: 3, color: "var(--ok)" },
};

function StrengthBar({ password }) {
  const strength = password ? passwordStrength(password) : null;
  const level = strength ? LEVELS[strength] : null;

  return (
    <div className="cx-strength" aria-live="polite">
      <div className="cx-strength__bars">
        {[1, 2, 3].map((n) => (
          <i
            key={n}
            style={
              level && n <= level.filled
                ? { background: level.color }
                : undefined
            }
          />
        ))}
      </div>
      <b style={level ? { color: level.color } : undefined}>
        {strength || "—"}
      </b>
    </div>
  );
}

export default StrengthBar;
