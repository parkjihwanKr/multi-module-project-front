import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true }, appType: "custom" });
try {
  const policy = await server.ssrLoadModule("/src/features/products/constants/productOptionPolicies.ts");
  const { default: Fields } = await server.ssrLoadModule("/src/features/products/components/ProductOptionFields.tsx");
  const valid = (category, colors, sizes) => assert.equal(policy.validateProductOptions(category, colors, sizes), null);
  const invalid = (category, colors, sizes) => assert.ok(policy.validateProductOptions(category, colors, sizes));
  valid("SHOES", ["DEFAULT"], ["230", "235", "300"]);
  invalid("SHOES", ["BLACK"], ["M"]);
  invalid("SHOES", ["BLACK"], []);
  valid("BOOK", ["DEFAULT"], ["ONE_SIZE"]);
  valid("BOOK", ["RED"], ["ONE_SIZE"]);
  invalid("BOOK", ["DEFAULT"], ["M"]);
  invalid("BOOK", ["DEFAULT", "BLACK"], ["ONE_SIZE"]);
  valid("BOTTOM", ["DEFAULT"], ["WAIST_24_IN", "WAIST_40_IN"]);
  invalid("BOTTOM", ["BLACK"], ["S", "WAIST_28_IN"]);
  valid("ACCESSORY", ["DEFAULT"], ["RING_12"]);
  valid("ACCESSORY", ["DEFAULT"], ["LENGTH_40_CM"]);
  valid("FURNITURE", ["BROWN"], ["DIMENSIONS_1200X600X750_MM"]);
  invalid("FURNITURE", ["BROWN"], ["DIMENSIONS_0X600_MM"]);
  valid("STATIONERY", ["DEFAULT"], ["A5"]);
  valid("DIGITAL", ["DEFAULT"], ["ONE_SIZE"]);
  invalid("DIGITAL", ["BLACK"], ["M"]);
  assert.deepEqual(policy.defaultProductOptions("SHOES"), { color: ["DEFAULT"], size: [] });
  assert.deepEqual(policy.defaultProductOptions("BOOK"), { color: ["DEFAULT"], size: ["ONE_SIZE"] });
  const render = (category, colors, sizes) => renderToStaticMarkup(React.createElement(Fields, {
    category, colors, sizes, onColorsChange() {}, onSizesChange() {},
  }));
  const shoes = render("SHOES", ["DEFAULT"], ["230"]);
  assert.ok(shoes.includes('value="230"') && shoes.includes('value="300"'));
  assert.ok(!shoes.includes('value="M"'));
  const book = render("BOOK", ["DEFAULT"], ["ONE_SIZE"]);
  assert.ok(book.includes("색상 옵션 사용") && !book.includes('name="size"'));
  const ring = render("ACCESSORY", ["DEFAULT"], ["RING_12"]);
  assert.ok(ring.includes('value="RING_12"'));
  const dimensions = render("TOY", ["DEFAULT"], ["DIMENSIONS_300X200_MM"]);
  assert.ok(dimensions.includes("가로 (mm)") && dimensions.includes("규격 추가"));
  assert.ok(policy.PRODUCT_OPTION_CAUTIONS.some(text => text.includes("도서") && text.includes("완구")));
  console.log("Product option policy and rendered fields: passed");
} finally {
  await server.close();
}
