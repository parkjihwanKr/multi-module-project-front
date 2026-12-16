import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("./markCatalogPolicyViolation.ts", import.meta.url))],
  bundle: true, write: false, format: "esm", platform: "node",
  plugins: [{ name: "api-fixture", setup(builder) {
    builder.onResolve({ filter: /authConfig|standardResponse|authConstants$/ }, ({ path }) => ({ path, namespace: "fixture" }));
    builder.onLoad({ filter: /.*/, namespace: "fixture" }, ({ path }) => ({ contents:
      path.endsWith("authConfig") ? 'export const API_GATEWAY = "https://catalog.invalid";'
      : path.endsWith("authConstants") ? 'export const REQUEST_CREDENTIALS = { INCLUDE: "include" };'
      : 'export async function readStandardResponse(r, name, options) { if (!options.suppressErrorModal) throw Error("duplicate modal"); if (!r.ok) throw Error("failed"); return (await r.json()).data; }' }));
  } }],
});
const { catalogIdForProduct, markCatalogPolicyViolation } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

test("catalog identity uses source type, including digital products and encoded separators", () => {
  assert.equal(catalogIdForProduct({ kind: "product", type: "EMOJI_ITEM", id: "p" }), "PRODUCT#p");
  assert.equal(catalogIdForProduct({ kind: "emoji", id: "e" }), "EMOJI#e");
  assert.equal(catalogIdForProduct({ kind: "mememoji", id: "m" }), "MEME_EMOJI#m");
});

test("policy decision sends authenticated body-free PATCH and propagates failure for inline modal", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url.pathname, "/v1/commerce-catalogs/PRODUCT%23id%2F1/policy-violation");
      assert.equal(url.hash, "");
      assert.equal(options.method, "PATCH");
      assert.equal(options.credentials, "include");
      assert.equal(options.headers.Authorization, "Bearer test-token");
      assert.equal(options.body, undefined);
      return Response.json({ data: { id: "PRODUCT#id/1", status: "POLICY_VIOLATION", searchable: false } });
    };
    assert.equal((await markCatalogPolicyViolation("test-token", { kind: "product", id: "id/1" })).searchable, false);
    globalThis.fetch = async () => Response.json({}, { status: 403 });
    await assert.rejects(() => markCatalogPolicyViolation("test-token", { kind: "emoji", id: "e" }));
  } finally { globalThis.fetch = original; }
});
