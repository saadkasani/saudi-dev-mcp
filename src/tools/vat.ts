/**
 * Saudi VAT calculation. YOUR TURN, Saad.
 *
 * Saudi VAT is 15%. Build a function that handles both directions:
 *
 *   - "exclusive": the amount does NOT include VAT yet.
 *       amount 1000 -> vat 150, total 1150
 *
 *   - "inclusive": the amount ALREADY includes VAT and you extract it.
 *       amount 1150 -> net 1000, vat 150
 *       hint: net = amount / 1.15
 *
 * Rules:
 *   - Round money to 2 decimal places (halalas).
 *   - Throw an Error for negative amounts or non-numbers.
 *
 * The tests in test/vat.test.ts already describe what "done" means.
 * Run `npm test` and keep going until they all pass.
 */

export const SAUDI_VAT_RATE = 0.15;

export type VatMode = "exclusive" | "inclusive";

export interface VatResult {
  net: number; // amount before VAT
  vat: number; // VAT amount
  total: number; // amount after VAT
  rate: number; // 0.15
}

// تقريب لأقرب هللة (رقمين بعد الفاصلة)
function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateVat(amount: number, mode: VatMode = "exclusive"): VatResult {
  // 1) التحقق من المدخل
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("Amount must be a non-negative number");
  }

  // 2) المبلغ بدون ضريبة: نضيف 15% فوقه
  if (mode === "exclusive") {
    const net = roundMoney(amount);
    const vat = roundMoney(amount * SAUDI_VAT_RATE);
    const total = roundMoney(net + vat);
    return { net, vat, total, rate: SAUDI_VAT_RATE };
  }

  // 3) المبلغ شامل الضريبة: نستخرج الضريبة منه
  const total = roundMoney(amount);
  const net = roundMoney(amount / (1 + SAUDI_VAT_RATE));
  const vat = roundMoney(total - net);
  return { net, vat, total, rate: SAUDI_VAT_RATE };
}