import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

const entry = new URL("./getTimeSaleProductStock.ts", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const result = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", platform: "node",
  plugins: [{ name: "stock-api-contract", setup(builder) {
    builder.onResolve({ filter: /authConfig$/ }, () => ({ path: "config", namespace: "test" }));
    builder.onResolve({ filter: /authConstants$/ }, () => ({ path: "credentials", namespace: "test" }));
    builder.onResolve({ filter: /standardResponse$/ }, () => ({ path: "response", namespace: "test" }));
    builder.onLoad({ filter: /.*/, namespace: "test" }, ({ path }) => ({ contents: path === "config"
      ? "export const API_GATEWAY = 'https://stock-api.invalid';" : path === "credentials"
      ? "export const REQUEST_CREDENTIALS = { INCLUDE: 'include' };"
      : "export async function readStandardResponse(response) { if (!response.ok) throw new Error('failed'); return (await response.json()).data; }" }));
  } }] });
const { getTimeSaleProductStock } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("inventory is read from the actual product detail API and retains zero stock", async () => {
  const previousFetch = globalThis.fetch;
  const stocks = [{ inventoryId: "p#BLACK#M", color: "BLACK", size: "M", availableQty: 7 },
    { inventoryId: "p#WHITE#L", color: "WHITE", size: "L", availableQty: 0 }];
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url.pathname, "/v1/products/product-1");
      assert.equal(options.headers.Authorization, "Bearer token");
      assert.equal(options.credentials, "include");
      return Response.json({ data: { id: "product-1", variants: stocks } });
    };
    assert.deepEqual(await getTimeSaleProductStock("product-1", "token"), stocks);
    globalThis.fetch = async () => Response.json({ data: { id: "different-product", variants: stocks } });
    await assert.rejects(() => getTimeSaleProductStock("product-1", "token"));
    globalThis.fetch = async () => Response.json({}, { status: 503 });
    await assert.rejects(() => getTimeSaleProductStock("product-1", "token"));
  } finally { globalThis.fetch = previousFetch; }
});
