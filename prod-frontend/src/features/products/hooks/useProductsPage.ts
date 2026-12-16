import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { addCartItem, toCartItemType } from "../../cart/api/addCartItem";
import { deleteCartItems } from "../../cart/api/deleteCartItems";
import { getActiveCartSummaryPage } from "../../cart/api/getActiveCartSummaryPage";
import { useAuth } from "../../auth/hooks/useAuth";
import { getCommerceCatalogSummaryPage, getMyCommerceCatalogSummaryPage, toProductSummary } from "../api/getCommerceCatalogSummaryPage";
import { requestProductSearch, type ProductSearchRequest } from "../../search/api/searchProducts";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import type { ProductPageMode, ProductSummary } from "../types";
import { normalizeTag } from "../utils/productDisplay";
import { PRODUCT_CATEGORY_CODES, PRODUCT_TAG_CODES, type ProductCategoryCode, type ProductTagCode } from "../constants/types";

export { normalizeTag };

export function useProductsPage(mode: ProductPageMode, isSearchPage = false) {
  const { authStatus, authorize } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const searchKeyword = searchParams.get("q") ?? "";
  const searchCategory = searchParams.get("category") ?? "";
  const searchType = searchParams.get("type") ?? "";
  const searchTag = searchParams.get("tag") ?? "";
  const searchStatus = searchParams.get("status") ?? "";
  const selectedTag = searchParams.get("tag");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingCartProduct, setPendingCartProduct] = useState<ProductSummary | null>(null);
  const [pendingRemoveCartProduct, setPendingRemoveCartProduct] = useState<ProductSummary | null>(null);
  const [cartItemIdsByProductKey, setCartItemIdsByProductKey] = useState<Record<string, string[]>>({});
  const [hasCheckedCart, setHasCheckedCart] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [isCartSubmitting, setIsCartSubmitting] = useState(false);
  const [cartActionError, setCartActionError] = useState("");
  const [summaryPageProducts, setSummaryPageProducts] = useState<ProductSummary[] | null>(null);
  const [summaryPageCursorByPage, setSummaryPageCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [summaryPageHasMore, setSummaryPageHasMore] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productsErrorMessage, setProductsErrorMessage] = useState("");
  const catalogTag = selectedTag ? PRODUCT_TAG_CODES.find((tag) => tag === selectedTag.replace(/^#/, "").toUpperCase()) as ProductTagCode | undefined : undefined;
  const currentSummaryPageCursor = summaryPageCursorByPage[currentPage] ?? null;

  useEffect(() => {
    if (authStatus === "authenticated") return;
    setCartItemIdsByProductKey({});
    setHasCheckedCart(false);
  }, [authStatus]);

  const openCartAction = async (product: ProductSummary) => {
    if (authStatus === "checking" || isCartLoading || isCartSubmitting) return;
    setCartActionError("");
    if (authStatus !== "authenticated") {
      setPendingCartProduct(product);
      return;
    }

    setIsCartLoading(true);
    try {
      const items = await getActiveCartSummaryPage();
      const grouped = items.reduce<Record<string, string[]>>((result, item) => {
        const key = `${item.option}#${item.productId}`;
        result[key] = [...(result[key] ?? []), item.id];
        return result;
      }, {});
      setCartItemIdsByProductKey(grouped);
      setHasCheckedCart(true);
      const key = `${toCartItemType(product.kind)}#${product.id}`;
      if (grouped[key]?.length) setPendingRemoveCartProduct(product);
      else setPendingCartProduct(product);
    } catch {
      setCartActionError("장바구니 상태를 확인하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setIsCartLoading(false);
    }
  };

  const totalProducts = summaryPageProducts?.length ?? 0;
  const totalPages = Math.max(1, currentPage + (summaryPageHasMore ? 1 : 0));
  const visibleProducts = useMemo(() => summaryPageProducts ?? [], [summaryPageProducts]);

  useEffect(() => {
    setCurrentPage(1);
    setSummaryPageCursorByPage({ 1: null });
  }, [mode, selectedTag, searchKeyword, searchCategory, searchType, searchTag, searchStatus, isSearchPage, location.key]);

  useEffect(() => {
    if (!isSearchPage) return;
    const controller = new AbortController();
    let isActive = true;
    setIsLoadingProducts(true);
    setProductsErrorMessage("");
    setSummaryPageProducts([]);
    setSummaryPageHasMore(false);

    const validCategories: readonly string[] = ["", ...PRODUCT_CATEGORY_CODES];
    if (!validCategories.includes(searchCategory) || !["", "product", "emoji", "mememoji", "emojiItem"].includes(searchType) || !["", "ON_SALE", "COMING_SOON"].includes(searchStatus)) {
      setProductsErrorMessage("검색 조건을 다시 확인해 주세요.");
      setIsLoadingProducts(false);
      return;
    }

    void requestProductSearch({
      keyword: searchKeyword,
      cursor: currentSummaryPageCursor,
      limit: PRODUCTS_PER_PAGE,
      category: searchCategory as ProductSearchRequest["category"],
      type: searchType as ProductSearchRequest["type"],
      tag: searchTag,
      status: searchStatus as ProductSearchRequest["status"],
    }, controller.signal)
      .then((response) => {
        if (!isActive) return;
        setSummaryPageProducts(response.items.flatMap((product) => toProductSummary({
          type: product.sourceType,
          searchBoostScore: product.searchBoostScore,
          targetId: product.id,
          targetName: product.title,
          price: product.price,
          tags: product.tags as ProductTagCode[],
          categories: product.category as ProductCategoryCode,
          color: product.color,
          status: product.status,
          thumbnailImageKey: product.coverImageKey,
        })));
        setSummaryPageHasMore(response.hasMore);
        setSummaryPageCursorByPage((current) => ({ ...current, [currentPage + 1]: response.nextCursor }));
      })
      .catch(() => {
        if (!isActive) return;
        setSummaryPageProducts([]);
        setProductsErrorMessage("상품 검색 요청에 실패했습니다. 잠시 후 다시 검색해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoadingProducts(false);
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [isSearchPage, searchKeyword, searchCategory, searchType, searchTag, searchStatus, location.key, currentPage, currentSummaryPageCursor]);

  useEffect(() => {
    if (isSearchPage) return;
    if (authStatus === "checking") return;
    if (selectedTag && !catalogTag) {
      setSummaryPageProducts([]);
      setSummaryPageHasMore(false);
      setProductsErrorMessage("지원하지 않는 상품 태그입니다.");
      setIsLoadingProducts(false);
      return;
    }

    let isActive = true;
    setIsLoadingProducts(true);
    setProductsErrorMessage("");

    const request = {
        cursor: currentSummaryPageCursor,
        size: PRODUCTS_PER_PAGE,
        type: selectedTag ? "ALL" as const : catalogTypeFor(mode),
        ...(selectedTag ? { status: "ON_SALE" as const, tags: [catalogTag!] } : {}),
      };
    void (selectedTag
      ? authorize((accessToken) => getMyCommerceCatalogSummaryPage(accessToken, request))
      : getCommerceCatalogSummaryPage(request))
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

        setSummaryPageProducts([]);
        setSummaryPageHasMore(false);
        setProductsErrorMessage("상품 목록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingProducts(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, catalogTag, currentPage, currentSummaryPageCursor, mode, selectedTag, isSearchPage]);

  const handleAddCart = async () => {
    if (!pendingCartProduct || isCartLoading || isCartSubmitting) {
      return;
    }

    const product = pendingCartProduct;
    const key = `${toCartItemType(product.kind)}#${product.id}`;
    if (cartItemIdsByProductKey[key]?.length) {
      setPendingCartProduct(null);
      return;
    }
    setIsCartSubmitting(true);
    setCartActionError("");
    let cartItem;
    try {
      cartItem = await addCartItem(product);
    } catch {
      setCartActionError("장바구니에 상품을 추가하지 못했습니다. 다시 시도해 주세요.");
      return;
    } finally {
      setIsCartSubmitting(false);
    }
    setCartItemIdsByProductKey((current) => ({ ...current, [key]: [cartItem.id] }));
    setPendingCartProduct(null);
  };

  const handleRemoveCart = async () => {
    if (!pendingRemoveCartProduct || isCartSubmitting) {
      return;
    }

    const product = pendingRemoveCartProduct;
    const key = `${toCartItemType(product.kind)}#${product.id}`;
    const cartItemIds = cartItemIdsByProductKey[key] ?? [];

    setIsCartSubmitting(true);
    setCartActionError("");
    try {
    if (cartItemIds.length) {
      await deleteCartItems(cartItemIds);
    }

    setCartItemIdsByProductKey((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setPendingRemoveCartProduct(null);
    } catch {
      setCartActionError("장바구니에서 상품을 삭제하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setIsCartSubmitting(false);
    }
  };

  return {
    isCartLoading: isCartLoading || authStatus === "checking",
    isCartStatusKnown: hasCheckedCart || authStatus === "guest",
    isCartSubmitting,
    cartActionError,
    isCartAdded: (product: ProductSummary) =>
      Boolean(cartItemIdsByProductKey[`${toCartItemType(product.kind)}#${product.id}`]?.length),
    currentPage,
    pendingCartProduct,
    pendingRemoveCartProduct,
    isLoadingProducts,
    productsErrorMessage,
    selectedTag,
    totalPages,
    totalProducts,
    visibleProducts,
    handleAddCart,
    handleRemoveCart,
    openCartAction,
    setCurrentPage,
    setPendingCartProduct,
    setPendingRemoveCartProduct,
    setCartActionError,
  };
}

function catalogTypeFor(mode: ProductPageMode) {
  switch (mode) {
    case "product":
      return "PRODUCT" as const;
    case "emojiItem":
      return "EMOJI_ITEM" as const;
    case "emoji":
      return "EMOJI" as const;
    case "mememoji":
      return "MEME_EMOJI" as const;
    default:
      return "ALL" as const;
  }
}
