import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({
  entryPoints: [fileURLToPath(new URL("./searchProducts.ts", import.meta.url))],
  bundle: true, write: false, format: "esm", platform: "node",
  plugins: [{ name: "catalog-search-contract", setup(builder) {
    builder.onResolve({ filter: /authConfig|standardResponse|authConstants$/ },
      ({ path }) => ({ path, namespace: "stub" }));
    builder.onLoad({ filter: /.*/, namespace: "stub" }, ({ path }) => ({ contents:
      path.endsWith("authConfig") ? 'export const API_GATEWAY = "https://catalog-api.invalid";'
      : path.endsWith("authConstants") ? 'export const REQUEST_CREDENTIALS = { INCLUDE: "include" };'
      : 'export async function readStandardResponse(r, name, options) { if (!options.suppressErrorModal) throw new Error("global modal enabled"); if (!r.ok) throw new Error("failed"); return (await r.json()).data; }' }));
  } }],
});
const { requestProductSearch } = await import(
  `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("search calls catalog GET with selected filters and preserves opaque cursor", async () => {
  const original = globalThis.fetch;
  const page = { items: [{ id: "p1", sourceType: "PRODUCT", title: "고양이" }], nextCursor: "next+/=", hasMore: true };
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url.pathname, "/v1/commerce-catalogs/search");
      assert.equal(options.method, "GET");
      assert.equal(options.body, undefined);
      assert.equal(options.credentials, "include");
      assert.deepEqual(Object.fromEntries(url.searchParams), {
        q: "고양이", type: "PRODUCT", category: "FASHION", tags: "CUTE", status: "COMING_SOON",
        nextToken: "before+/=", limit: "20", sort: "RELEVANCE",
      });
      return Response.json({ data: page });
    };
    assert.deepEqual(await requestProductSearch({ keyword: " 고양이 ", type: "product", category: "FASHION", tag: "#cute",
      status: "COMING_SOON", cursor: "before+/=", limit: 20 }), page);
  } finally { globalThis.fetch = original; }
});

test("first page omits cursor and can continue after all candidates are filtered out", async () => {
  const original = globalThis.fetch;
  try {
    const page = { items: [], nextCursor: "next", hasMore: true };
    globalThis.fetch = async (url) => {
      assert.equal(url.searchParams.has("nextToken"), false);
      assert.equal(url.searchParams.get("type"), "EMOJI");
      return Response.json({ data: page });
    };
    assert.deepEqual(await requestProductSearch({ keyword: "고양이", type: "emoji" }), page);
    globalThis.fetch = async () => Response.json({}, { status: 500 });
    await assert.rejects(() => requestProductSearch({ keyword: "고양이" }));
  } finally { globalThis.fetch = original; }
});

test("literal Korean product title preserves spaces and hash number in the relevance query", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      assert.equal(url.searchParams.get("q"), "관계 없는 상품#1");
      assert.equal(url.searchParams.get("sort"), "RELEVANCE");
      assert.equal(url.hash, "");
      assert.equal(url.searchParams.has("category"), false);
      return Response.json({ data: { items: [], nextCursor: null, hasMore: false } });
    };
    await requestProductSearch({ keyword: "관계 없는 상품#1" });
  } finally { globalThis.fetch = original; }
});
