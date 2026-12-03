import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateVat } from "../src/tools/vat.ts";

// These tests describe the finished calculateVat. Make them pass.

test("exclusive: adds 15% on top", () => {
  assert.deepEqual(calculateVat(1000, "exclusive"), { net: 1000, vat: 150, total: 1150, rate: 0.15 });
});

test("exclusive is the default mode", () => {
  assert.equal(calculateVat(200).total, 230);
});

test("inclusive: extracts VAT from a total", () => {
  assert.deepEqual(calculateVat(1150, "inclusive"), { net: 1000, vat: 150, total: 1150, rate: 0.15 });
});

test("rounds to 2 decimals (halalas)", () => {
  const r = calculateVat(1250, "exclusive");
  assert.equal(r.vat, 187.5);
  assert.equal(r.total, 1437.5);
  assert.equal(calculateVat(99.99, "exclusive").vat, 15);
});

test("zero is fine", () => {
  assert.equal(calculateVat(0).total, 0);
});

test("throws on negative amounts", () => {
  assert.throws(() => calculateVat(-5));
});

test("throws on NaN", () => {
  assert.throws(() => calculateVat(Number.NaN));
});
