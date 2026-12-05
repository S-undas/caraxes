// Mirrors password_strength in vault-core; keep in sync.
export function passwordStrength(password) {
  const length = new TextEncoder().encode(password).length;
  const hasUpper = /\p{Lu}/u.test(password);
  const hasLower = /\p{Ll}/u.test(password);
  const hasNumber = /\p{N}/u.test(password);
  const hasSymbol = /[^\p{Alphabetic}\p{N}]/u.test(password);

  const variety = [hasUpper, hasLower, hasNumber, hasSymbol].filter(
    Boolean,
  ).length;

  if (length >= 16 && variety >= 3) return "Strong";
  if (length >= 10 && variety >= 2) return "Medium";
  return "Weak";
}
