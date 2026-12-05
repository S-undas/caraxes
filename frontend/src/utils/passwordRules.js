export function getPasswordChecks(password, confirmation) {
  return {
    hasMinLength: password.length >= 8,
    hasNumberAndSymbol:
      /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password),
    passwordsMatch: password.length > 0 && password === confirmation,
  };
}
