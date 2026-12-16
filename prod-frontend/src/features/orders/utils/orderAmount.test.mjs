import assert from "node:assert/strict";
import test from "node:test";
import { formatOrderAmount, sumOrderAmounts, toPaymentAmount } from "./orderAmount.ts";

test("large order amounts retain every digit when displayed and added", () => {
  assert.equal(formatOrderAmount("12345678901234567890.50"), "12,345,678,901,234,567,890.5");
  assert.equal(sumOrderAmounts(["12345678901234567890.50", "0.01"]), "12345678901234567890.51");
});

test("summary totals combine mixed scales and empty order lists", () => {
  assert.equal(sumOrderAmounts(["0.1", "0.20", "12000"]), "12000.30");
  assert.equal(sumOrderAmounts([]), "0");
});

test("payment SDK receives only positive safe integer amounts", () => {
  assert.equal(toPaymentAmount("24000.00"), 24000);
  for (const value of ["9007199254740993", "12.50", "0", "-1", "NaN", "1e3"]) {
    assert.throws(() => toPaymentAmount(value));
  }
});
