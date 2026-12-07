export const CARD_THEMES = [
  {
    key: "crimson",
    label: "Crimson",
    gradient: "linear-gradient(135deg, #7A2530 0%, #2A1013 100%)",
    pattern: "stripe",
  },
  {
    key: "midnight",
    label: "Midnight",
    gradient: "linear-gradient(135deg, #1E293B 0%, #0F172A 100%)",
    pattern: "dots",
  },
  {
    key: "emerald",
    label: "Emerald",
    gradient: "linear-gradient(135deg, #0D3829 0%, #123F31 100%)",
    pattern: "chevron",
  },
  {
    key: "sapphire",
    label: "Sapphire",
    gradient: "linear-gradient(135deg, #071A3A 0%, #0C2C61 100%)",
    pattern: "dots",
  },
  {
    key: "slate",
    label: "Slate",
    gradient: "linear-gradient(135deg, #303844 0%, #475363 100%)",
    pattern: "stripe",
  },
  {
    key: "platinum",
    label: "Platinum",
    gradient: "linear-gradient(135deg, #4B5563 0%, #1F2937 100%)",
    pattern: "chevron",
  },
  {
    key: "indigo",
    label: "Indigo",
    gradient: "linear-gradient(135deg, #0B1E3D 0%, #030B1A 100%)",
    pattern: "dots",
  },
  {
    key: "azure",
    label: "Azure",
    gradient: "linear-gradient(135deg, #1D4ED8 0%, #0F2A6B 100%)",
    pattern: "stripe",
  },
  {
    key: "onyx",
    label: "Onyx",
    gradient: "linear-gradient(135deg, #232323 0%, #050505 100%)",
    pattern: "chevron",
  },
  {
    key: "amber",
    label: "Amber",
    gradient: "linear-gradient(135deg, #EA580C 0%, #7C2D12 100%)",
    pattern: "stripe",
  },
  {
    key: "jade",
    label: "Jade",
    gradient: "linear-gradient(135deg, #15803D 0%, #052E16 100%)",
    pattern: "dots",
  },
  {
    key: "mint",
    label: "Mint",
    gradient: "linear-gradient(135deg, #5EEAD4 0%, #0F766E 100%)",
    pattern: "dots",
  },
  {
    key: "titanium",
    label: "Titanium",
    gradient: "linear-gradient(135deg, #9CA3AF 0%, #4B5563 50%, #1F2937 100%)",
    pattern: "chevron",
  },
  {
    key: "amethyst",
    label: "Amethyst",
    gradient: "linear-gradient(135deg, #7C6FA8 0%, #3F3663 100%)",
    pattern: "dots",
  },
];

const ISSUER_THEMES = [
  // Pakistan — banks
  { theme: "emerald", aliases: ["hbl", "habib bank"] }, // verified: turquoise/teal brand color
  { theme: "azure", aliases: ["ubl", "united bank"] }, // verified: deep blue brand color
  { theme: "jade", aliases: ["meezan"] }, // known green Islamic-banking identity
  { theme: "crimson", aliases: ["bank alfalah", "alfalah"] }, // verified: red brand
  { theme: "sapphire", aliases: ["mcb", "muslim commercial"] },
  { theme: "jade", aliases: ["faysal"] },
  { theme: "slate", aliases: ["standard chartered", "scb"] },
  { theme: "jade", aliases: ["askari"] },
  { theme: "sapphire", aliases: ["allied bank", "abl"] },

  // Pakistan — wallets
  { theme: "amber", aliases: ["nayapay"] }, // verified: signature "Electric Orange"
  { theme: "mint", aliases: ["sadapay"] }, // verified: mint green + peach identity
  { theme: "crimson", aliases: ["jazzcash", "jazz cash"] }, // verified: red/yellow brand
  { theme: "jade", aliases: ["easypaisa", "easy paisa"] }, // verified: green/black brand

  // International
  { theme: "indigo", aliases: ["chase"] },
  { theme: "azure", aliases: ["bank of america", "bofa"] },
  { theme: "crimson", aliases: ["capital one"] },
  { theme: "azure", aliases: ["citi", "citibank"] },
  { theme: "amber", aliases: ["wells fargo"] },
  { theme: "azure", aliases: ["american express", "amex"] },
  { theme: "amber", aliases: ["discover"] },
  { theme: "azure", aliases: ["barclays"] },
  { theme: "crimson", aliases: ["hsbc"] },
  { theme: "crimson", aliases: ["santander"] },
  { theme: "onyx", aliases: ["revolut"] },
  { theme: "jade", aliases: ["wise", "transferwise"] },
  { theme: "azure", aliases: ["paypal"] },
  { theme: "titanium", aliases: ["apple card", "apple"] },
  { theme: "sapphire", aliases: ["google pay", "gpay"] },
];

const NETWORK_THEME_MAP = {
  VISA: "sapphire",
  MASTERCARD: "onyx",
  AMEX: "azure",
  DISCOVER: "amber",
};

function normalize(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function matchIssuerTheme(issuer) {
  const norm = normalize(issuer || "");
  if (!norm) return null;
  for (const entry of ISSUER_THEMES) {
    if (entry.aliases.some((a) => norm.includes(normalize(a)))) {
      return entry.theme;
    }
  }
  return null;
}

export function getAutoTheme(issuer, cardNumber) {
  const issuerMatch = matchIssuerTheme(issuer);
  if (issuerMatch) return { theme: issuerMatch, matched: true };

  const network = detectNetwork(cardNumber);
  if (network !== "CARD" && NETWORK_THEME_MAP[network]) {
    return { theme: NETWORK_THEME_MAP[network], matched: true };
  }

  return { theme: "crimson", matched: false };
}

export function getTheme(key) {
  return CARD_THEMES.find((t) => t.key === key) || CARD_THEMES[0];
}

export function detectNetwork(cardNumber) {
  const digits = cardNumber.replace(/\D/g, "");
  if (/^4/.test(digits)) return "VISA";
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits))
    return "MASTERCARD";
  if (/^3[47]/.test(digits)) return "AMEX";
  if (/^6(011|5)/.test(digits)) return "DISCOVER";
  return "CARD";
}

export function formatCardNumber(value) {
  const digits = value.replace(/\D/g, "");
  if (detectNetwork(digits) === "AMEX") {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter(Boolean)
      .join(" ");
  }
  const capped = digits.slice(0, 19);
  return capped.match(/.{1,4}/g)?.join(" ") || capped;
}

const NETWORK_LENGTHS = {
  VISA: {
    lengths: [13, 16, 19],
    message: "Visa numbers have 13, 16 or 19 digits.",
  },
  MASTERCARD: { lengths: [16], message: "Mastercard numbers have 16 digits." },
  AMEX: {
    lengths: [15],
    message: "American Express numbers have 15 digits.",
  },
  DISCOVER: {
    lengths: [16, 17, 18, 19],
    message: "Discover numbers have 16 to 19 digits.",
  },
  CARD: {
    lengths: [13, 14, 15, 16, 17, 18, 19],
    message: "Card number must be 13 to 19 digits.",
  },
};

const MAX_EXPIRY_YEARS = 20;

function passesLuhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) digit = digit > 4 ? digit * 2 - 9 : digit * 2;
    sum += digit;
  }
  return sum > 0 && sum % 10 === 0;
}

function expiryDateError(expiry) {
  const [month, year] = expiry.split(" / ").map(Number);
  const today = new Date();
  const monthsAhead =
    (2000 + year - today.getFullYear()) * 12 + (month - 1 - today.getMonth());

  if (monthsAhead < 0) return "This expiry date is in the past.";
  if (monthsAhead > MAX_EXPIRY_YEARS * 12) return "Check the expiry year.";
  return "";
}

// Returns the first problem as { field, message }, or null if the card is fine
export function validateCard({ cardNumber, expiry, cvv, savedExpiry }) {
  const digits = cardNumber.replace(/\D/g, "");
  const network = detectNetwork(digits);
  const isAmex = network === "AMEX";

  if (!NETWORK_LENGTHS[network].lengths.includes(digits.length)) {
    return { field: "cardNumber", message: NETWORK_LENGTHS[network].message };
  }
  if (!passesLuhn(digits)) {
    return {
      field: "cardNumber",
      message: "This card number is not valid. Check it for typos.",
    };
  }
  if (expiry && !/^(0[1-9]|1[0-2]) \/ \d{2}$/.test(expiry)) {
    return {
      field: "expiry",
      message: "Enter the expiry as MM / YY, with a month from 01 to 12.",
    };
  }
  // An already saved date is left alone so an expired card can still be edited
  if (expiry && expiry !== savedExpiry) {
    const dateError = expiryDateError(expiry);
    if (dateError) return { field: "expiry", message: dateError };
  }
  if (cvv && cvv.length !== (isAmex ? 4 : 3)) {
    return {
      field: "cvv",
      message: isAmex
        ? "American Express security codes have 4 digits."
        : "The CVV must be 3 digits.",
    };
  }
  return null;
}

export function maskCardNumber(cardNumber) {
  const digits = cardNumber.replace(/\D/g, "");
  const last4 = digits.slice(-4);
  return `•••• •••• •••• ${last4}`;
}
