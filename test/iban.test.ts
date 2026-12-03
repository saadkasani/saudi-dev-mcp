import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSaudiIban, normalizeIban, mod97 } from "../src/tools/iban.ts";

// Builds a valid test IBAN for a bank code by computing the real check digits.
function makeIban(bankCode: string): string {
  const bban = bankCode + "0".repeat(17) + "1";
  const check = 98 - mod97("SA00" + bban);
  return "SA" + String(check).padStart(2, "0") + bban;
}

test("accepts a valid Al Rajhi IBAN", () => {
  const r = validateSaudiIban("SA0380000000608010167519");
  assert.equal(r.valid, true);
  assert.equal(r.bankCode, "80");
  assert.equal(r.bankName, "Al Rajhi Bank");
});

test("accepts spaces, dashes and lower case", () => {
  assert.equal(normalizeIban("sa03 8000-0000 6080 1016 7519"), "SA0380000000608010167519");
  assert.equal(validateSaudiIban("sa03 8000 0000 6080 1016 7519").valid, true);
});

test("rejects a typo (one digit changed)", () => {
  const r = validateSaudiIban("SA0380000000608010167518");
  assert.equal(r.valid, false);
  assert.match(r.error!, /Check digits/);
});

test("rejects wrong length", () => {
  assert.equal(validateSaudiIban("SA038000000060801016751").valid, false);
});

test("rejects non-Saudi IBANs", () => {
  const r = validateSaudiIban("AE070331234567890123456");
  assert.equal(r.valid, false);
  assert.match(r.error!, /start with SA/);
});

test("rejects letters after SA", () => {
  assert.equal(validateSaudiIban("SA03800000006080101675AB").valid, false);
});

test("recognizes banks from the code list", () => {
  assert.equal(validateSaudiIban(makeIban("45")).bankName, "Saudi Awwal Bank (SAB)");
  assert.equal(validateSaudiIban(makeIban("05")).bankName, "Alinma Bank");
});

test("maps merged banks to their current bank", () => {
  assert.match(validateSaudiIban(makeIban("40")).bankName!, /Saudi National Bank/);
  assert.match(validateSaudiIban(makeIban("50")).bankName!, /Saudi Awwal Bank/);
});

test("valid IBAN with an unlisted bank code is still valid", () => {
  const r = validateSaudiIban(makeIban("99"));
  assert.equal(r.valid, true);
  assert.equal(r.bankName, "Unknown bank code");
});
