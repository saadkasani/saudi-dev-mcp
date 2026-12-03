/**
 * Saudi IBAN validation.
 *
 * A Saudi IBAN is always 24 characters:
 *   SA  03  80  000000608010167519
 *   │   │   │   └─ account number (18 digits)
 *   │   │   └───── bank code (2 digits)
 *   │   └───────── check digits (2 digits)
 *   └───────────── country code
 *
 * The check digits are verified with the international ISO 13616 "mod 97" rule.
 */

// Bank codes = positions 5-6 of a Saudi IBAN (SAMA registry).
// Merged banks (40 Samba, 50 Alawwal) stay listed because older accounts still use them.
const SAUDI_BANKS: Record<string, string> = {
  "01": "Saudi Central Bank (SAMA)",
  "05": "Alinma Bank",
  "10": "Saudi National Bank (SNB)",
  "15": "Bank Albilad",
  "20": "Riyad Bank",
  "30": "Arab National Bank",
  "40": "Saudi National Bank (SNB, formerly Samba)",
  "45": "Saudi Awwal Bank (SAB)",
  "50": "Saudi Awwal Bank (SAB, formerly Alawwal)",
  "55": "Banque Saudi Fransi",
  "60": "Bank AlJazira",
  "65": "Saudi Investment Bank",
  "71": "National Bank of Bahrain",
  "75": "National Bank of Kuwait",
  "76": "Bank Muscat",
  "80": "Al Rajhi Bank",
  "81": "Deutsche Bank",
  "82": "National Bank of Pakistan",
  "83": "State Bank of India",
  "84": "T.C. Ziraat Bankasi",
  "86": "J.P. Morgan Chase",
  "87": "Industrial and Commercial Bank of China (ICBC)",
  "90": "Gulf International Bank (GIB)",
  "95": "Emirates NBD",
  "98": "BNP Paribas",
};

export interface IbanResult {
  valid: boolean;
  iban: string; // cleaned input: no spaces, upper case
  bankCode?: string;
  bankName?: string;
  error?: string;
}

/** Removes spaces and dashes and upper-cases, so "sa03 8000 ..." works too. */
export function normalizeIban(input: string): string {
  return input.replace(/[\s-]/g, "").toUpperCase();
}

/**
 * ISO 13616 mod-97 check:
 * 1. Move the first 4 characters to the end.
 * 2. Replace each letter with a number (A=10, B=11 ... Z=35).
 * 3. The big number mod 97 must equal 1.
 * We compute the mod digit by digit, because the number is too big for JavaScript.
 */
export function mod97(iban: string): number {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const digits = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let remainder = 0;
  for (const d of digits) {
    remainder = (remainder * 10 + Number(d)) % 97;
  }
  return remainder;
}

export function validateSaudiIban(input: string): IbanResult {
  const iban = normalizeIban(input);

  if (!iban.startsWith("SA")) {
    return { valid: false, iban, error: "Saudi IBANs must start with SA" };
  }
  if (iban.length !== 24) {
    return { valid: false, iban, error: `Saudi IBANs are 24 characters, got ${iban.length}` };
  }
  if (!/^SA\d{22}$/.test(iban)) {
    return { valid: false, iban, error: "After SA, a Saudi IBAN must contain only digits" };
  }
  if (mod97(iban) !== 1) {
    return { valid: false, iban, error: "Check digits do not match (likely a typo)" };
  }

  const bankCode = iban.slice(4, 6);
  return {
    valid: true,
    iban,
    bankCode,
    bankName: SAUDI_BANKS[bankCode] ?? "Unknown bank code",
  };
}