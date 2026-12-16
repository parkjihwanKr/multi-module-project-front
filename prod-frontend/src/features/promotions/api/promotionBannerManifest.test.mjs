import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("./getPromotionBannerManifest.ts", import.meta.url))],
  bundle: true, write: false, format: "esm", platform: "node",
  define: { "import.meta.env": JSON.stringify({
    VITE_PUBLIC_JSON_ORIGIN: "https://json.example/", VITE_PUBLIC_ASSET_ORIGIN: "https://assets.example",
  }) },
});
const { getPromotionBannerManifest } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`
);

test("banner manifest selects mobile assets and preserves legacy desktop fallback", async () => {
  const originalFetch = globalThis.fetch;
  const now = Date.now();
  const banner = {
    status: "ACTIVE", imageKey: "public/desktop.png",
    startAt: new Date(now - 60000).toISOString(), endAt: new Date(now + 60000).toISOString(),
  };
  try {
    globalThis.fetch = async (url) => {
      assert.equal(url, "https://json.example/promotion/main-banner-promotion.json");
      return Response.json({ promotions: [
      { ...banner, id: "pair", sequence: 2, mobileImageKey: "public/mobile.webp" },
      { ...banner, id: "legacy", sequence: 1 },
      { ...banner, id: "pending", sequence: 0, status: "COMING_SOON" },
      ] });
    };
    const result = await getPromotionBannerManifest();
    assert.deepEqual(result.map((item) => item.id), ["legacy", "pair"]);
    assert.equal(result[0].mobileImageSrc, result[0].imageSrc);
    assert.match(result[1].mobileImageSrc, /\/public\/mobile\.webp$/);
    assert.match(result[1].imageSrc, /\/public\/desktop\.png$/);
    assert.equal(new URL(result[1].imageSrc).origin, "https://assets.example");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
