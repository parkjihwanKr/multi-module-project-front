import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { addCartItem } from "../cart/api/addCartItem";
import { products } from "../products/data/mockProducts";
import type { ProductSummary } from "../products/types";

const PRODUCTS_PER_PAGE = 20;

export type ProductPageMode = "all" | "product" | "emoji" | "memeEmoji";

export const productPageTabs: { label: string; mode: ProductPageMode; path: string }[] = [
  { label: "통합 상품", mode: "all", path: "/products" },
  { label: "일반 상품", mode: "product", path: "/products/goods" },
  { label: "이모지 상품", mode: "emoji", path: "/products/emojis" },
  { label: "밈모지 상품", mode: "memeEmoji", path: "/products/meme-emojis" },
];

export const productPageTitles: Record<ProductPageMode, string> = {
  all: "이모지/밈모지 통합 상품",
  product: "일반 상품",
  emoji: "이모지 전용 상품",
  memeEmoji: "밈모지 상품",
};

export function normalizeTag(tag: string) {
  return tag.replace(/^#/, "").toLowerCase();
}

export function useProductsPage(mode: ProductPageMode) {
  const [searchParams] = useSearchParams();
  const selectedTag = searchParams.get("tag");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingCartProduct, setPendingCartProduct] = useState<ProductSummary | null>(null);
  const [addedProductIds, setAddedProductIds] = useState<string[]>([]);

  const filteredProducts = useMemo(() => {
    const scopedProducts = mode === "all" ? products : products.filter((product) => product.kind === mode);

    if (!selectedTag) {
      return scopedProducts;
    }

    return scopedProducts.filter((product) => normalizeTag(product.tag) === normalizeTag(selectedTag));
  }, [mode, selectedTag]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const visibleProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  }, [currentPage, filteredProducts]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTag]);

  const handleAddCart = async () => {
    if (!pendingCartProduct) {
      return;
    }

    const product = pendingCartProduct;
    await addCartItem(product);
    setAddedProductIds((currentIds) => (currentIds.includes(product.id) ? currentIds : [...currentIds, product.id]));
    setPendingCartProduct(null);
  };

  return {
    addedProductIds,
    currentPage,
    pendingCartProduct,
    selectedTag,
    totalPages,
    visibleProducts,
    handleAddCart,
    setCurrentPage,
    setPendingCartProduct,
  };
}
