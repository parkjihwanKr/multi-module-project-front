import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({
  entryPoints: [fileURLToPath(new URL("./recommendProducts.ts", import.meta.url))],
  bundle: true, write: false, format: "esm", platform: "node",
  plugins: [{ name: "recommendations-contract", setup(builder) {
    builder.onResolve({ filter: /authConfig|standardResponse|authConstants$/ },
      ({ path }) => ({ path, namespace: "stub" }));
    builder.onLoad({ filter: /.*/, namespace: "stub" }, ({ path }) => ({ contents:
      path.endsWith("authConfig") ? 'export const API_GATEWAY = "https://catalog-api.invalid";'
      : path.endsWith("authConstants") ? 'export const REQUEST_CREDENTIALS = { INCLUDE: "include" };'
      : 'export async function readStandardResponse(r, name, options) { if (!options.suppressErrorModal) throw new Error("modal enabled"); if (!r.ok) throw new Error("failed"); return (await r.json()).data; }' }));
  } }],
});
const { recommendProducts } = await import(
  `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("recommendations use semantic GET endpoint and map cards to product detail routes", async () => {
  const original = globalThis.fetch;
  try {
    const types = ["PRODUCT", "EMOJI", "MEME_EMOJI", "EMOJI_ITEM"];
    globalThis.fetch = async (url, options) => {
      assert.equal(url.pathname, "/v1/commerce-catalogs/search/recommendations");
      assert.equal(options.method, "GET");
      assert.equal(options.body, undefined);
      assert.deepEqual(Object.fromEntries(url.searchParams), { q: "귀여운 후드", nextToken: "next+/=", limit: "5", sort: "RELEVANCE" });
      return Response.json({ data: { items: types.map((sourceType, i) => ({ id: `id${i}`, sourceType, title: "후드", price: "12000", coverImageKey: "image", category: "HOODIE", color: ["BLACK"], size: ["M"], tags: ["CUTE"], searchBoostScore: i === 0 ? 30 : 0 })), nextCursor: "more", hasMore: true } });
    };
    const result = await recommendProducts(" 귀여운 후드 ", undefined, "next+/=");
    assert.equal(result.response.kind, "CATALOG");
    assert.equal(result.nextCursor, "more");
    assert.deepEqual(result.response.products.map((p) => p.detailPath), ["/products/id0", "/emojis/id1", "/meme-emojis/id2", "/products/id3"]);
    assert.equal(result.response.products[0].thumbnailImageKey, "image");
    assert.equal(result.response.products[0].searchBoostScore, 30);
    assert.equal(result.response.products[1].searchBoostScore, 0);
    assert.deepEqual(result.response.products[0].colors, ["BLACK"]);
  } finally { globalThis.fetch = original; }
});

test("empty pages explain whether more candidates exist, and failures propagate", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ data: { items: [], nextCursor: "next", hasMore: true } });
    const more = await recommendProducts("선물");
    assert.match(more.response.answer, /다음 추천/);
    assert.equal(more.nextCursor, "next");
    globalThis.fetch = async () => Response.json({ data: { items: [], nextCursor: null, hasMore: false } });
    const empty = await recommendProducts("선물");
    assert.match(empty.response.answer, /관련 상품을 찾지 못/);
    assert.equal(empty.nextCursor, null);
    globalThis.fetch = async () => Response.json({}, { status: 500 });
    await assert.rejects(() => recommendProducts("선물"));
  } finally { globalThis.fetch = original; }
});

test("structured meme emoji request sends all five fields and preserves its cursor", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      assert.deepEqual(Object.fromEntries(url.searchParams), {
        name: "고양이 밈모지", description: "큐트한 표정의 이미지", type: "MEME_EMOJI",
        category: "DIGITAL", tags: "CUTE,ROMANTIC", nextToken: "same+/=", limit: "5", sort: "RELEVANCE",
      });
      return Response.json({ data: { items: [], hasMore: false } });
    };
    await recommendProducts({ name: " 고양이 밈모지 ", description: " 큐트한 표정의 이미지 ", type: "mememoji",
      category: "DIGITAL", tags: ["CUTE", "ROMANTIC"] }, undefined, "same+/=");
  } finally { globalThis.fetch = original; }
});
