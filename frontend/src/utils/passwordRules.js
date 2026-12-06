export function getPasswordChecks(password, confirmation) {
  return {
    hasMinLength: Array.from(password).length >= 8,
    hasLetterNumberSymbol:
      /\p{Alphabetic}/u.test(password) &&
      /[0-9]/.test(password) &&
      /[^\p{Alphabetic}\p{N}]/u.test(password),
    passwordsMatch: password.length > 0 && password === confirmation,
  };
}
