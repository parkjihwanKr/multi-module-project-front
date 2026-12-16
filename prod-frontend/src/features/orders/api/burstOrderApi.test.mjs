import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

async function loadApi(entry) {
  const result = await build({ entryPoints: [new URL(entry, import.meta.url).pathname.replace(/^\/(\w:)/, "$1")],
    bundle: true, write: false, format: "esm", platform: "node", plugins: [{ name: "capture-order-request",
      setup(builder) {
        builder.onResolve({ filter: /orderApiClient$/ }, () => ({ path: "client", namespace: "test" }));
        builder.onLoad({ filter: /.*/, namespace: "test" }, () => ({ contents:
          "export async function requestOrderJson(path, options) { return { path, options }; }" }));
      },
    }] });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}

test("burst product and emoji intake share the prepare and polling routes", async () => {
  const { prepareBurstOrder, getQueuedBurstOrderStatus } = await loadApi("./prepareBurstOrder.ts");
  const request = { items: [{ targetId: "product-1", targetType: "PRODUCT", unitPrice: "12900", quantity: 2 }],
    useProfileShippingInfo: true };
  const intake = await prepareBurstOrder("token", request, "same-key");
  assert.equal(intake.path, "/v2/orders/burst/prepare");
  assert.equal(intake.options.method, "POST");
  assert.equal(intake.options.idempotencyKey, "same-key");
  assert.equal(intake.options.headers.Authorization, "Bearer token");
  assert.equal(intake.options.body.productId, "product-1");
  assert.equal("items" in intake.options.body, false);
  for (const targetType of ["EMOJI", "MEME_EMOJI"]) {
    const emoji = await prepareBurstOrder("token", {
      ...request, items: [{ targetId: "emoji-1", targetType, unitPrice: "100", quantity: 1 }],
    }, "emoji-key");
    assert.equal(emoji.path, intake.path);
    assert.equal(emoji.options.body.targetType, targetType);
    assert.equal(emoji.options.body.emojiItemId, "emoji-1");
  }
  const status = await getQueuedBurstOrderStatus("token", "request/1");
  assert.equal(status.path, "/v2/orders/burst/prepare/queue/request%2F1");
  assert.equal(status.options.headers.Authorization, "Bearer token");
});

test("blue-green checkout uses the same stage URL for intake and polling without a time-sale ID", async () => {
  const { prepareBurstOrder, getQueuedBurstOrderStatus } = await loadApi("./prepareBurstOrder.ts");
  const baseUrl = "https://router.example/dev";
  const request = { items: [{ targetId: "emoji-1", targetType: "EMOJI", unitPrice: "100", quantity: 1 }],
    useProfileShippingInfo: false };
  const response = await prepareBurstOrder("token", request, "stable-key", baseUrl);
  assert.equal(response.path, "https://router.example/dev/burst/prepare");
  assert.equal(response.options.idempotencyKey, "stable-key");
  assert.equal("promotionId" in response.options.body, false);
  assert.equal((await getQueuedBurstOrderStatus("token", "request/1", baseUrl)).path,
    "https://router.example/dev/burst/prepare/queue/request%2F1");
});

test("normal orders remain on the normal intake and polling endpoints", async () => {
  const { prepareOrder, getQueuedProductOrderStatus } = await loadApi("./prepareOrder.ts");
  const request = { items: [{ targetId: "product-1", targetType: "PRODUCT", unitPrice: "12900", quantity: 3 }],
    useProfileShippingInfo: true };
  const intake = await prepareOrder("token", request, "normal-key");
  assert.equal(intake.path, "/v2/orders/prepare");
  assert.deepEqual(intake.options.body, request);
  assert.equal((await getQueuedProductOrderStatus("token", "request-2")).path, "/v2/orders/prepare/queue/request-2");
});

test("payment confirmation preserves the order storage scope after returning from Toss", async () => {
  const { confirmPayment } = await loadApi("./confirmPayment.ts");
  const request = { orderId: "order-1", providerCode: "TOSS", paymentKey: "payment-key", currency: "KRW" };
  assert.equal((await confirmPayment("token", request, "key", true)).path, "/v2/payments/burst/confirm");
  assert.equal((await confirmPayment("token", request, "key")).path, "/v2/payments/confirm");
});
