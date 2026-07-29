import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { addCartItem } from "../../cart/api/addCartItem";
import { deleteCartItems } from "../../cart/api/deleteCartItems";
import { getCommerceCatalogSummaryPage } from "../api/getCommerceCatalogSummaryPage";
import { getProductSummaryPage } from "../api/getProductSummaryPage";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import { products } from "../constants/mockProducts";
import type { ProductPageMode, ProductSummary } from "../types";
import { hasProductTag, matchesProductPageMode, normalizeTag } from "../utils/productDisplay";

export { normalizeTag };

export function useProductsPage(mode: ProductPageMode) {
  const { authStatus, authorize } = useAuth();
  const [searchParams] = useSearchParams();
  const selectedTag = searchParams.get("tag");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingCartProduct, setPendingCartProduct] = useState<ProductSummary | null>(null);
  const [pendingRemoveCartProduct, setPendingRemoveCartProduct] = useState<ProductSummary | null>(null);
  const [addedProductIds, setAddedProductIds] = useState<string[]>([]);
  const [cartItemIdsByProductId, setCartItemIdsByProductId] = useState<Record<string, string>>({});
  const [summaryPageProducts, setSummaryPageProducts] = useState<ProductSummary[] | null>(null);
  const [summaryPageCursorByPage, setSummaryPageCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [summaryPageHasMore, setSummaryPageHasMore] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productsErrorMessage, setProductsErrorMessage] = useState("");
  const usesCatalogPageApi = mode === "all" && !selectedTag;
  const usesSummaryPageApi = usesCatalogPageApi || (mode === "product" && !selectedTag);
  const currentSummaryPageCursor = summaryPageCursorByPage[currentPage] ?? null;

  const filteredProducts = useMemo(() => {
    if (usesSummaryPageApi) {
      return summaryPageProducts ?? [];
    }

    const scopedProducts = products.filter((product) => matchesProductPageMode(product, mode));

    if (!selectedTag) {
      return scopedProducts;
    }

    return scopedProducts.filter((product) => hasProductTag(product, selectedTag));
  }, [mode, selectedTag, summaryPageProducts, usesSummaryPageApi]);

  const totalPages = usesSummaryPageApi
    ? Math.max(1, currentPage + (summaryPageHasMore ? 1 : 0))
    : Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const visibleProducts = useMemo(() => {
    if (usesSummaryPageApi) {
      return filteredProducts;
    }

    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  }, [currentPage, filteredProducts, usesSummaryPageApi]);

  useEffect(() => {
    setCurrentPage(1);
    setSummaryPageCursorByPage({ 1: null });
  }, [mode, selectedTag]);

  useEffect(() => {
    if (!usesSummaryPageApi) {
      setSummaryPageProducts(null);
      setSummaryPageHasMore(false);
      setProductsErrorMessage("");
      return;
    }

    if (!usesCatalogPageApi && authStatus !== "authenticated") {
      setSummaryPageProducts(null);
      setSummaryPageHasMore(false);
      return;
    }

    let isActive = true;
    setIsLoadingProducts(true);
    setProductsErrorMessage("");

    void (usesCatalogPageApi
      ? getCommerceCatalogSummaryPage({
        cursor: currentSummaryPageCursor,
        size: PRODUCTS_PER_PAGE,
        type: "ALL",
      })
      : authorize((accessToken) => getProductSummaryPage(accessToken, {
        cursor: currentSummaryPageCursor,
        mine: false,
        size: PRODUCTS_PER_PAGE,
        status: "ON_SALE",
      })))
      .then((page) => {
        if (!isActive) {
          return;
        }

        setSummaryPageProducts(page.items);
        setSummaryPageHasMore(page.hasMore);
        setSummaryPageCursorByPage((current) => ({
          ...current,
          [currentPage + 1]: page.nextCursor,
        }));
      })
      .catch(() => {
        if (!isActive) {
          return;
        }

        setSummaryPageProducts(null);
        setSummaryPageHasMore(false);
        setProductsErrorMessage("상품 목록을 불러오지 못해 임시 목록을 표시하고 있습니다.");
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingProducts(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, currentPage, currentSummaryPageCursor, usesCatalogPageApi, usesSummaryPageApi]);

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
    isLoadingProducts,
    productsErrorMessage,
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
