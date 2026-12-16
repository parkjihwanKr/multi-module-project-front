import { Link, useSearchParams } from "react-router-dom";
import { useRef, useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { markCatalogPolicyViolation, catalogIdForProduct } from "../api/markCatalogPolicyViolation";
import { productIcons } from "../constants/productIcons";
import AdvertisementBadge, { isAdvertisement } from "../../../components/AdvertisementBadge";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import ApiModal from "../../../components/ApiModal";
import cartIcon from "../../../asset/icon/cart/cart.svg";
import { productPageTabs, productPageTitles } from "../constants/productPage";
import { useProductsPage } from "../hooks/useProductsPage";
import type { ProductPageMode, ProductSummary } from "../types";
import { getProductTagLabel } from "../utils/productDisplay";
import ProductCardPrice from "../components/ProductCardPrice";
import { fillProductGridItems, isEmptyProductGridItem } from "../utils/productGridPlaceholders";
import { toPublicProductImageUrl } from "../utils/productImage";
import { formatProductStatus } from "../constants/productStatus";

type ProductsPageProps = {
  mode?: ProductPageMode;
  isSearchPage?: boolean;
  isPolicyViolationPage?: boolean;
};

export default function ProductsPage({ mode = "all", isSearchPage = false, isPolicyViolationPage = false }: ProductsPageProps) {
  const { authorize } = useAuth();
  const [policyProduct, setPolicyProduct] = useState<ProductSummary | null>(null);
  const [isPolicySubmitting, setIsPolicySubmitting] = useState(false);
  const policySubmission = useRef(false);
  const [policyError, setPolicyError] = useState("");
  const [hiddenCatalogIds, setHiddenCatalogIds] = useState<Set<string>>(() => new Set());
  const [policySuccess, setPolicySuccess] = useState("");
  const [searchParams] = useSearchParams();
  const searchKeyword = searchParams.get("q")?.trim() ?? "";
  const searchType = searchParams.get("type") ?? "";
  const selectedMode = isSearchPage ? searchType || "all" : mode;
  const {
    isCartAdded,
    isCartLoading,
    isCartStatusKnown,
    isCartSubmitting,
    cartActionError,
    currentPage,
    isLoadingProducts,
    pendingCartProduct,
    pendingRemoveCartProduct,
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
  } = useProductsPage(mode, isSearchPage);
  const availableProducts = visibleProducts.filter((product) => !hiddenCatalogIds.has(catalogIdForProduct(product)));
  const gridProducts = isSearchPage || isPolicyViolationPage ? availableProducts : fillProductGridItems(availableProducts);
  const confirmPolicyViolation = async () => {
    if (!policyProduct || policySubmission.current) return;
    const product = policyProduct;
    policySubmission.current = true;
    setIsPolicySubmitting(true);
    setPolicyError("");
    try {
      await authorize((token) => markCatalogPolicyViolation(token, product));
      setHiddenCatalogIds((current) => new Set([...current, catalogIdForProduct(product)]));
      setPolicySuccess(`“${product.title}” 상품을 정책 위반으로 처리했습니다.`);
      setPolicyProduct(null);
    } catch (error) {
      setPolicyError(error instanceof Error ? error.message : "정책 위반 결정을 처리하지 못했습니다.");
    } finally {
      policySubmission.current = false;
      setIsPolicySubmitting(false);
    }
  };
  const getTabPath = (tabMode: ProductPageMode, path: string) => {
    if (isPolicyViolationPage) return `/products/policy-violations?type=${tabMode}`;
    if (!isSearchPage) return path;
    const params = new URLSearchParams(searchParams);
    if (tabMode === "all") params.delete("type");
    else params.set("type", tabMode);
    return `/products/search?${params.toString()}`;
  };

  return (
    <SiteLayout>
      <section className="products-page product-catalog-page" aria-labelledby="products-page-title">
        <header>
          <h1 id="products-page-title">{isPolicyViolationPage ? "상품 정책 위반 결정" : isSearchPage ? searchKeyword ? `“${searchKeyword}” 검색 결과` : "상품 검색 결과" : selectedTag ? `#${selectedTag} 상품` : productPageTitles[mode]}</h1>
          {isPolicyViolationPage ? <p>상품을 확인한 뒤 카드 오른쪽 위의 정책 위반 버튼으로 검색·추천 노출을 중단할 수 있습니다.</p> : null}
          {isSearchPage ? <p className="advertisement-notice">광고 우선 정렬 · 검색 조건에 맞는 상품을 광고 점수가 높은 순으로 보여드리며, 같은 점수는 관련도를 반영합니다.</p> : null}
          {isSearchPage ? (
            <p role="status" aria-live="polite">{isLoadingProducts ? "상품을 검색하고 있습니다." : `현재 페이지에 관련 상품 ${totalProducts}개가 있습니다.`}</p>
          ) : <p>한 페이지에 20개씩 상품을 확인할 수 있습니다.</p>}
          <nav className="product-page-tabs" aria-label="상품 유형 선택">
            {productPageTabs.map((tab) => (
              <Link className={tab.mode === selectedMode ? "is-active" : undefined} key={tab.mode} to={getTabPath(tab.mode, tab.path)}>
                {tab.label}
              </Link>
            ))}
          </nav>
        </header>
        {policySuccess ? <p className="products-status" role="status">{policySuccess}</p> : null}
        {isPolicyViolationPage && !isLoadingProducts && !availableProducts.length && !productsErrorMessage ? <p className="products-status" role="status">현재 페이지에 결정할 상품이 없습니다.</p> : null}
        {isLoadingProducts ? (
          <p className="products-status" role="status">loading...</p>
        ) : (
          <div className="product-grid products-page-grid">
            {gridProducts.map((product) => {
            const isAdded = isCartAdded(product);
            const isPlaceholder = isEmptyProductGridItem(product);
            const thumbnailImageUrl = product.thumbnailImageKey
              ? toPublicProductImageUrl(product.thumbnailImageKey)
              : undefined;

            return (
              <article className={`product-card${isPlaceholder ? " product-card-placeholder" : ""}${isSearchPage && isAdvertisement(product.searchBoostScore) ? " is-advertisement" : ""}`} key={`${product.kind}:${product.id}`}>
                {!isPlaceholder && isPolicyViolationPage ? (
                  <button className="product-cart-badge product-policy-badge" type="button"
                    aria-label={`${product.title} 정책 위반 결정`} title="정책 위반" disabled={isPolicySubmitting}
                    onClick={() => { setPolicyError(""); setPolicyProduct(product); }}>
                    <img src={productIcons.policyViolation} alt="" aria-hidden="true" />
                  </button>
                ) : null}
                {!isPlaceholder && isSearchPage && isAdvertisement(product.searchBoostScore) ? <div className="product-advertisement"><AdvertisementBadge /></div> : null}
                {!isPlaceholder ? (
                  <button
                  className={`product-cart-badge${isAdded ? " is-added" : ""}`}
                  type="button"
                  onClick={() => void openCartAction(product)}
                  aria-label={!isCartStatusKnown ? `${product.title} 장바구니 상태 확인` : isAdded ? `${product.title} 장바구니 제거` : `${product.title} 장바구니 담기`}
                  aria-pressed={isCartStatusKnown ? isAdded : undefined}
                  disabled={isCartLoading || isCartSubmitting}
                >
                  <img src={cartIcon} alt="" aria-hidden="true" />
                  </button>
                ) : null}
                {isPlaceholder ? (
                  <div className="product-card-link product-card-link-placeholder" aria-label="상품 준비 중">
                    <div className="product-image" aria-hidden="true">
                      <span>{product.imageLabel}</span>
                    </div>
                    <h3>{product.title}</h3>
                  </div>
                ) : (
                  <Link className="product-card-link" to={getProductDetailPath(product)}>
                  <div className="product-image" aria-hidden={thumbnailImageUrl ? undefined : true}>
                    {thumbnailImageUrl ? (
                      <img src={thumbnailImageUrl} alt={`${product.title} 썸네일`} />
                    ) : (
                      <span>{product.imageLabel}</span>
                    )}
                    {product.tags[0] ? <span className="product-image-tag">{getProductTagLabel(product)}</span> : null}
                  </div>
                  <h3>{product.title}</h3>
                  </Link>
                )}
                {!isPlaceholder && product.status === "TEMPORARILY_SOLD_OUT" ? (
                  <span className="product-detail-badge">{formatProductStatus(product.status)}</span>
                ) : null}
                {isPlaceholder ? <span className="product-coming-soon-tag">COMING SOON</span> : <ProductCardPrice price={product.price} />}
              </article>
            );
            })}
          </div>
        )}
        {productsErrorMessage ? <p className="products-status" role="status">{productsErrorMessage}</p> : null}
        {isSearchPage ? (
          <nav className="pagination" aria-label="검색 결과 페이지 이동">
            <button type="button" disabled={isLoadingProducts || currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}>이전</button>
            <span aria-current="page">{currentPage} 페이지</span>
            <button type="button" disabled={isLoadingProducts || Boolean(productsErrorMessage) || currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}>다음</button>
          </nav>
        ) : <Pagination
          ariaLabel="상품 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />}
        {pendingCartProduct ? (
          <ApiModal
            actionLabel="추가"
            errorMessage={cartActionError}
            isSubmitting={isCartLoading || isCartSubmitting}
            onCancel={() => setPendingCartProduct(null)}
            onConfirm={() => void handleAddCart()}
            title="장바구니 추가"
          >
            <p>해당 상품을 장바구니에 추가하겠습니까?</p>
            <strong>{pendingCartProduct.title}</strong>
          </ApiModal>
        ) : null}
        {policyProduct ? (
          <ApiModal title="상품 정책 위반 결정" actionLabel="정책 위반으로 처리" errorMessage={policyError}
            isSubmitting={isPolicySubmitting} onConfirm={() => void confirmPolicyViolation()}
            onCancel={() => { if (!policySubmission.current) setPolicyProduct(null); }}>
            <strong>{policyProduct.title}</strong>
            <p>이 상품을 정책 위반 상태로 변경하고 검색 및 추천에서 제외하시겠습니까?</p>
            <p>이 화면에서는 결정을 되돌릴 수 없습니다.</p>
          </ApiModal>
        ) : null}
        {pendingRemoveCartProduct ? (
          <ApiModal
            actionLabel="삭제"
            cancelLabel="아니오"
            errorMessage={cartActionError}
            isSubmitting={isCartSubmitting}
            onCancel={() => setPendingRemoveCartProduct(null)}
            onConfirm={() => void handleRemoveCart()}
            title="장바구니 삭제"
          >
            <p>해당 상품을 장바구니에서 제거하시겠습니까?</p>
            <strong>{pendingRemoveCartProduct.title}</strong>
          </ApiModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}

function getProductDetailPath(product: ProductSummary) {
  switch (product.kind) {
    case "emoji":
      return `/emojis/${product.id}`;
    case "mememoji":
      return `/meme-emojis/${product.id}`;
    default:
      return `/products/${product.id}`;
  }
}
