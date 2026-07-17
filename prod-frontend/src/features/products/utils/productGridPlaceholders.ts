import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import type { ProductSummary } from "../types";

const EMPTY_PRODUCT_ID_PREFIX = "empty-product-slot-";

export const emptyProductGridItems: ProductSummary[] = Array.from({ length: PRODUCTS_PER_PAGE }, (_, index) => ({
  id: `${EMPTY_PRODUCT_ID_PREFIX}${index + 1}`,
  title: "-",
  category: "ETC",
  kind: "product",
  tag: "#COMING SOON",
  tags: ["NEW"],
  color: "GRAY",
  size: "M",
  status: "COMING_SOON",
  type: "ALL",
  imageLabel: "COMING SOON",
}));

export function fillProductGridItems(products: ProductSummary[]) {
  if (products.length >= PRODUCTS_PER_PAGE) {
    return products;
  }

  return [...products, ...emptyProductGridItems.slice(0, PRODUCTS_PER_PAGE - products.length)];
}

export function isEmptyProductGridItem(product: ProductSummary) {
  return product.id.startsWith(EMPTY_PRODUCT_ID_PREFIX);
}
