import assert from "node:assert/strict";
import { test } from "node:test";
import { timeSalePurchaseError, toBurstPrepareRequest } from "./timeSaleCheckout.ts";

const promotion = { id: "sale-1", targetId: "product-1", targetType: "PRODUCT", type: "TIME_SALE",
  status: "ACTIVE", startAt: "2026-10-19T07:30:00Z", endAt: "2026-10-19T08:15:00Z",
  timeSale: { unitPrice: "12900", stockAllocations: [{ color: "BLACK", size: "M", quantity: 100 }] } };

test("sale accepts 16:30 Seoul and closes exactly at 17:15", () => {
  assert.notEqual(timeSalePurchaseError(promotion, "product-1", Date.parse(promotion.startAt) - 1), "");
  assert.equal(timeSalePurchaseError(promotion, "product-1", Date.parse(promotion.startAt)), "");
  assert.equal(timeSalePurchaseError(promotion, "product-1", Date.parse(promotion.endAt) - 1), "");
  assert.notEqual(timeSalePurchaseError(promotion, "product-1", Date.parse(promotion.endAt)), "");
});

test("unapproved and unrelated products cannot use the sale purchase path", () => {
  const now = Date.parse(promotion.startAt);
  for (const status of ["DRAFT", "REVIEW_PENDING", "CANCELED", "ENDED"]) {
    assert.notEqual(timeSalePurchaseError({ ...promotion, status }, "product-1", now), "");
  }
  assert.notEqual(timeSalePurchaseError(promotion, "other-product", now), "");
  assert.notEqual(timeSalePurchaseError({ ...promotion, type: "MAIN_BANNER" }, "product-1", now), "");
  assert.notEqual(timeSalePurchaseError({ ...promotion, startAt: "2026-10-19T01:00:00Z", endAt: "2026-10-19T02:59:59Z" },
    "product-1", Date.parse("2026-10-19T01:30:00Z")), "");
});

const request = { items: [{ targetId: "product-1", targetType: "PRODUCT", unitPrice: "12900", quantity: 2,
  targetItemColor: "BLACK", targetItemSize: "M", cartItemId: "cart-1" }], useProfileShippingInfo: false,
  recipientName: "구매자", recipientPhoneNumber: "01012345678", recipientAddress: "서울", shippingMemo: "문 앞" };

test("digital time sale preserves the campaign and accepts exactly one item", () => {
  const digital = { ...request, promotionId: "sale-emoji", items: [{ targetId: "emoji-1", targetType: "EMOJI", quantity: 1, unitPrice: "100" }] };
  const result = toBurstPrepareRequest(digital);
  assert.equal(result.emojiItemId, "emoji-1");
  assert.equal(result.promotionId, "sale-emoji");
  assert.equal(result.targetType, "EMOJI");
  assert.equal(timeSalePurchaseError({ ...promotion, targetType: "EMOJI", targetId: "emoji-1" }, "emoji-1", Date.parse(promotion.startAt)), "");
});

test("BurstPrepareProductDto receives flat product fields and shipping, without items or cartItemId", () => {
  assert.deepEqual(toBurstPrepareRequest(request), { productId: "product-1", targetType: "PRODUCT", unitPrice: "12900",
    quantity: 2, targetItemColor: "BLACK", targetItemSize: "M", useProfileShippingInfo: false,
    recipientName: "구매자", recipientPhoneNumber: "01012345678", recipientAddress: "서울", shippingMemo: "문 앞" });
});

test("burst rejects mixed carts, digital products and quantities beyond 1 to 2", () => {
  assert.throws(() => toBurstPrepareRequest({ ...request, items: [] }));
  assert.throws(() => toBurstPrepareRequest({ ...request, items: [...request.items, ...request.items] }));
  for (const quantity of [0, 3, 1.5]) {
    assert.throws(() => toBurstPrepareRequest({ ...request, items: [{ ...request.items[0], quantity }] }));
  }
  assert.throws(() => toBurstPrepareRequest({ ...request, items: [{ ...request.items[0], targetType: "EMOJI" }] }));
});
