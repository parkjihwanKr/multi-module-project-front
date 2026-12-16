import assert from "node:assert/strict";
import { test } from "node:test";
import { toRegisterPromotionApiPayload } from "./registerPromotionPayload.ts";

const request = {
  targetType: "PRODUCT", targetId: "product-1", targetName: "상품", targetStatus: "ON_SALE",
  targetSaleStartAt: "2026-10-01T00:00:00Z", targetSaleEndAt: "2026-10-31T00:00:00Z",
  type: "TIME_SALE", promotionFee: "1000", startAt: "2026-10-19T07:30:00Z",
  endAt: "2026-10-19T08:15:00Z", timeZone: "Asia/Seoul",
  stockAllocations: [{ color: "BLACK", size: "M", quantity: 20 }],
};

test("TIME_SALE registration sends seller option quantities to the API", () => {
  const body = JSON.parse(JSON.stringify(toRegisterPromotionApiPayload(request)));
  assert.deepEqual(body.stockAllocations, [{ color: "BLACK", size: "M", quantity: 20 }]);
  assert.equal(body.promotionFee, "1000");
  assert.equal(body.startAt, "2026-10-19T07:30:00Z");
});

test("ordinary promotion registration does not send time sale stock allocations", () => {
  const body = toRegisterPromotionApiPayload({ ...request, type: "MAIN_BANNER" });
  assert.equal("stockAllocations" in body, false);
});
