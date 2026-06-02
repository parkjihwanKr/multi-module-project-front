import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { addCartItem } from "../../cart/api/addCartItem";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import { products } from "../constants/mockProducts";
import type { ProductPageMode, ProductSummary } from "../types";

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
