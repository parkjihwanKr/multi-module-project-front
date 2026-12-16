import assert from "node:assert/strict";
import { test } from "node:test";
import { stockAllocationError } from "./timeSaleStockAllocation.ts";
import { toRegisterPromotionApiPayload } from "./registerPromotionPayload.ts";

test("selected color and size quantities reach the backend unchanged", () => {
  const allocations = [{ color: "BLACK", size: "M", quantity: 20 }, { color: "WHITE", size: "L", quantity: 5 }];
  assert.equal(stockAllocationError(allocations), "");
  assert.deepEqual(JSON.parse(JSON.stringify(toRegisterPromotionApiPayload({ type: "TIME_SALE", stockAllocations: allocations }))).stockAllocations, allocations);
});

test("default options retain the inventory key codes", () => {
  const allocations = [{ color: "DEFAULT", size: "ONE_SIZE", quantity: 10 }];
  assert.equal(stockAllocationError(allocations), "");
  assert.deepEqual(toRegisterPromotionApiPayload({ type: "TIME_SALE", stockAllocations: allocations }).stockAllocations, allocations);
});

test("empty, duplicate, fractional and excessive selections cannot be submitted", () => {
  const option = { color: "BLACK", size: "M", quantity: 1 };
  assert.notEqual(stockAllocationError([]), "");
  assert.notEqual(stockAllocationError([option, option]), "");
  assert.notEqual(stockAllocationError([{ ...option, quantity: 0 }]), "");
  assert.notEqual(stockAllocationError([{ ...option, quantity: 1.5 }]), "");
  assert.notEqual(stockAllocationError([{ ...option, size: null }]), "");
  assert.notEqual(stockAllocationError(Array.from({ length: 11 }, (_, index) => ({ ...option, size: `SIZE_${index}` }))), "");
});

test("ordinary promotions do not transmit a time sale inventory allocation", () => {
  assert.equal("stockAllocations" in toRegisterPromotionApiPayload({ type: "MAIN_BANNER", stockAllocations: [{ color: "BLACK", size: "M", quantity: 1 }] }), false);
});
