import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { addCartItem } from "../../cart/api/addCartItem";
import { deleteCartItems } from "../../cart/api/deleteCartItems";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import { products } from "../constants/mockProducts";
import type { ProductPageMode, ProductSummary } from "../types";
import { hasProductTag, matchesProductPageMode, normalizeTag } from "../utils/productDisplay";

export { normalizeTag };

export function useProductsPage(mode: ProductPageMode) {
  const [searchParams] = useSearchParams();
  const selectedTag = searchParams.get("tag");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingCartProduct, setPendingCartProduct] = useState<ProductSummary | null>(null);
  const [pendingRemoveCartProduct, setPendingRemoveCartProduct] = useState<ProductSummary | null>(null);
  const [addedProductIds, setAddedProductIds] = useState<string[]>([]);
  const [cartItemIdsByProductId, setCartItemIdsByProductId] = useState<Record<string, string>>({});

  const filteredProducts = useMemo(() => {
    const scopedProducts = products.filter((product) => matchesProductPageMode(product, mode));

    if (!selectedTag) {
      return scopedProducts;
    }

    return scopedProducts.filter((product) => hasProductTag(product, selectedTag));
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
    const cartItem = await addCartItem(product);
    setCartItemIdsByProductId((current) => ({ ...current, [product.id]: cartItem.id }));
    setAddedProductIds((currentIds) => (currentIds.includes(product.id) ? currentIds : [...currentIds, product.id]));
    setPendingCartProduct(null);
  };

  const handleRemoveCart = async () => {
    if (!pendingRemoveCartProduct) {
      return;
    }

    const product = pendingRemoveCartProduct;
    const cartItemId = cartItemIdsByProductId[product.id];

    if (cartItemId) {
      await deleteCartItems([cartItemId]);
    }

    setAddedProductIds((currentIds) => currentIds.filter((id) => id !== product.id));
    setCartItemIdsByProductId((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
    setPendingRemoveCartProduct(null);
  };

  return {
    addedProductIds,
    currentPage,
    pendingCartProduct,
    pendingRemoveCartProduct,
    selectedTag,
    totalPages,
    visibleProducts,
    handleAddCart,
    handleRemoveCart,
    setCurrentPage,
    setPendingCartProduct,
    setPendingRemoveCartProduct,
  };
}
