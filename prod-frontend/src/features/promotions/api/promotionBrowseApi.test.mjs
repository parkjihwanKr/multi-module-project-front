import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

const result = await build({
  stdin: {
    contents: 'export { getPromotionSummaryPage } from "./getPromotionSummaryPage"; export { getPromotion } from "./getPromotion";',
    resolveDir: new URL(".", import.meta.url).pathname.replace(/^\/(\w:)/, "$1"),
    loader: "ts",
  },
  bundle: true, write: false, format: "esm", platform: "node",
  plugins: [{ name: "promotion-api-config", setup(builder) {
    builder.onResolve({ filter: /authConfig$/ }, () => ({ path: "config", namespace: "test" }));
    builder.onResolve({ filter: /authConstants$/ }, () => ({ path: "credentials", namespace: "test" }));
    builder.onResolve({ filter: /standardResponse$/ }, () => ({ path: "response", namespace: "test" }));
    builder.onLoad({ filter: /.*/, namespace: "test" }, ({ path }) => ({ contents: path === "config"
      ? "export const API_GATEWAY = 'https://promotion-api.invalid';" : path === "credentials"
      ? "export const REQUEST_CREDENTIALS = { INCLUDE: 'include' };"
      : "export async function readStandardResponse(response) { if (!response.ok) throw new Error('failed'); return (await response.json()).data; }" }));
  } }],
});
const api = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("active promotion browsing passes cursor and size, then opens the selected detail", async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  const item = { id: "promotion/one", title: "진행 중인 프로모션", status: "ACTIVE" };
  const nextCursor = "cursor+/=";
  try {
    globalThis.fetch = async (url, options) => {
      requests.push(url);
      assert.equal(options.credentials, "include");
      assert.equal(options.method, "GET");
      if (url.pathname === "/v1/promotions/") {
        assert.equal(url.searchParams.get("status"), "ACTIVE");
        assert.equal(url.searchParams.get("size"), "5");
        return Response.json({ data: { items: [item], hasMore: true, nextCursor } });
      }
      assert.equal(url.pathname, "/v1/promotions/promotion%2Fone");
      return Response.json({ data: item });
    };
    const page = await api.getPromotionSummaryPage({ status: "ACTIVE", size: 5 });
    assert.deepEqual(page.items, [item]);
    assert.equal(requests[0].searchParams.has("cursor"), false);
    await api.getPromotionSummaryPage({ status: "ACTIVE", size: 5, cursor: page.nextCursor });
    assert.equal(requests[1].searchParams.get("cursor"), nextCursor);
    assert.deepEqual(await api.getPromotion(page.items[0].id), item);
  } finally { globalThis.fetch = originalFetch; }
});

test("empty pages stay empty and request failures propagate to the page", async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ data: { items: [], hasMore: false, nextCursor: null } });
    assert.deepEqual((await api.getPromotionSummaryPage({ status: "ACTIVE", size: 20 })).items, []);
    globalThis.fetch = async () => Response.json({}, { status: 503 });
    await assert.rejects(() => api.getPromotionSummaryPage({ status: "ACTIVE" }));
    await assert.rejects(() => api.getPromotion("missing"));
  } finally { globalThis.fetch = originalFetch; }
});
