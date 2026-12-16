import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

globalThis.require = createRequire(import.meta.url);
const bundle = await build({
  stdin: { contents: `import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
    import { MemoryRouter } from "react-router-dom";
    import ProductsPage from "./ProductsPage";
    import ProductHub from "./ProductHubPage";
    import AdminRoute from "../../admin/components/AdminRoute";
    import Answer from "../../customer-support/components/ChatbotAnswer";
    import { isAdvertisement } from "../../../components/AdvertisementBadge";
    export { isAdvertisement };
    export function render(mode) { return renderToStaticMarkup(<MemoryRouter>{mode === "hub" ? <ProductHub /> : mode === "answer" ? <Answer response={globalThis.fixtureResponse} /> : mode === "guard" ? <AdminRoute><span>ADMIN_CONTENT</span></AdminRoute> : <ProductsPage isSearchPage={mode === "search"} isPolicyViolationPage={mode === "policy"} />}</MemoryRouter>); }`,
    resolveDir: fileURLToPath(new URL(".", import.meta.url)), loader: "tsx" },
  bundle: true, write: false, format: "esm", platform: "node", jsx: "automatic",
  loader: { ".svg": "dataurl" }, define: { "import.meta.env": "{}" },
  plugins: [{ name: "page-fixture", setup(builder) {
    builder.onResolve({ filter: /hooks\/useAuth$/ }, ({ path }) => ({ path, namespace: "auth-fixture" }));
    builder.onLoad({ filter: /.*/, namespace: "auth-fixture" }, () => ({ contents: "export function useAuth() { return globalThis.fixtureAuth; }" }));
    builder.onResolve({ filter: /hooks\/useProductsPage$/ }, ({ path }) => ({ path, namespace: "products-fixture" }));
    builder.onLoad({ filter: /.*/, namespace: "products-fixture" }, () => ({ contents: "export function useProductsPage() { return globalThis.fixtureProducts; }" }));
    builder.onResolve({ filter: /\/SiteLayout$/ }, ({ path }) => ({ path, namespace: "layout-fixture" }));
    builder.onLoad({ filter: /.*/, namespace: "layout-fixture" }, () => ({ contents: "export default function Layout({children}) { return children; }" }));
  } }],
});
const { render, isAdvertisement } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
const product = (id, score) => ({ id, kind: "product", title: id, category: "FASHION", price: 10000, color: "RED", size: "S", status: "ON_SALE", type: "GENERAL", tags: [], imageLabel: "PRODUCT", searchBoostScore: score });
globalThis.fixtureProducts = { visibleProducts: [product("paid", 50), product("organic", 0)], currentPage: 1, totalPages: 1, totalProducts: 2, isCartAdded: () => false };
const setRole = (role, authStatus = "authenticated") => { globalThis.fixtureAuth = { authStatus, claims: {}, user: { role }, authorize: async (f) => f("test-token") }; };

test("only admins see policy entry and pass the direct-route guard", () => {
  for (const role of ["USER", "SELLER", "ILLUSTRATOR"]) {
    setRole(role);
    assert.doesNotMatch(render("hub"), /상품 정책 위반 결정/);
    assert.doesNotMatch(render("guard"), /ADMIN_CONTENT/);
  }
  setRole("ADMIN");
  assert.match(render("hub"), /상품 정책 위반 결정/);
  assert.match(render("guard"), /ADMIN_CONTENT/);
  setRole("ADMIN", "guest");
  assert.doesNotMatch(render("hub"), /상품 정책 위반 결정/);
});

test("policy mode shares cards but shows decision controls only on that page", () => {
  setRole("ADMIN");
  assert.match(render("policy"), /aria-label="paid 정책 위반 결정"/);
  assert.match(render("policy"), /product-policy-badge/);
  assert.doesNotMatch(render("normal"), /product-policy-badge/);
});

test("search cards label paid placements and leave zero-score products unmarked", () => {
  const html = render("search");
  assert.equal((html.match(/aria-label="유료 광고 상품"/g) ?? []).length, 1);
  assert.equal((html.match(/product-card is-advertisement/g) ?? []).length, 1);
  assert.match(html, /광고 우선 정렬/);
  for (const score of [undefined, null, 0, NaN, Infinity]) assert.equal(isAdvertisement(score), false);
  assert.equal(isAdvertisement(10), true);
});

test("recommendation cards disclose advertising with a distinct border class", () => {
  const card = { id: "p", sourceType: "PRODUCT", title: "후드", price: "10000", detailPath: "/products/p", thumbnailImageKey: "", colors: [], sizes: [], tags: [], category: "FASHION" };
  globalThis.fixtureResponse = { answer: "추천", kind: "CATALOG", sources: [], products: [{ ...card, searchBoostScore: 10 }, { ...card, id: "q", detailPath: "/products/q", searchBoostScore: 0 }] };
  const html = render("answer");
  assert.equal((html.match(/aria-label="유료 광고 상품"/g) ?? []).length, 1);
  assert.equal((html.match(/chatbot-product is-advertisement/g) ?? []).length, 1);
  assert.match(html, /광고 우선 추천/);
});
