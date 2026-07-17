import { Link } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import HeaderModal from "../../../components/header/HeaderModal";
import cartIcon from "../../../asset/icon/cart/cart.svg";
import closeIcon from "../../../asset/icon/common/close.svg";
import { productPageTabs, productPageTitles } from "../constants/productPage";
import { useProductsPage } from "../hooks/useProductsPage";
import type { ProductPageMode } from "../types";
import { getProductTagLabel, getProductTagPathValue } from "../utils/productDisplay";
import { fillProductGridItems, isEmptyProductGridItem } from "../utils/productGridPlaceholders";

type ProductsPageProps = {
  mode?: ProductPageMode;
};

export default function ProductsPage({ mode = "all" }: ProductsPageProps) {
  const {
    addedProductIds,
    currentPage,
    isLoadingProducts,
    pendingCartProduct,
    pendingRemoveCartProduct,
    productsErrorMessage,
    selectedTag,
    totalPages,
    visibleProducts,
    handleAddCart,
    handleRemoveCart,
    setCurrentPage,
    setPendingCartProduct,
    setPendingRemoveCartProduct,
  } = useProductsPage(mode);
  const gridProducts = fillProductGridItems(visibleProducts);

  return (
    <SiteLayout>
      <section className="products-page" aria-labelledby="products-page-title">
        <header>
          <h1 id="products-page-title">{selectedTag ? `#${selectedTag} 상품` : productPageTitles[mode]}</h1>
          <p>한 페이지에 20개씩 상품을 확인할 수 있습니다.</p>
          <nav className="product-page-tabs" aria-label="상품 유형 선택">
            {productPageTabs.map((tab) => (
              <Link className={tab.mode === mode ? "is-active" : undefined} key={tab.mode} to={tab.path}>
                {tab.label}
              </Link>
            ))}
          </nav>
        </header>
        <div className="product-grid products-page-grid">
          {gridProducts.map((product) => {
            const isAdded = addedProductIds.includes(product.id);
            const isPlaceholder = isEmptyProductGridItem(product);

            return (
              <article className={`product-card${isPlaceholder ? " product-card-placeholder" : ""}`} key={product.id}>
                {!isPlaceholder ? (
                  <button
                  className={`product-cart-badge${isAdded ? " is-added" : ""}`}
                  type="button"
                  onClick={() => (isAdded ? setPendingRemoveCartProduct(product) : setPendingCartProduct(product))}
                  aria-label={isAdded ? `${product.title} 장바구니 제거` : `${product.title} 장바구니 담기`}
                  aria-pressed={isAdded}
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
                  <Link className="product-card-link" to={`/products/${product.id}`}>
                  <div className="product-image" aria-hidden="true">
                    <span>{product.imageLabel}</span>
                  </div>
                  <h3>{product.title}</h3>
                  </Link>
                )}
                {isPlaceholder ? <span className="product-tag-link">#COMING SOON</span> : (
                  <Link className="product-tag-link" to={`/products/all?tag=${encodeURIComponent(getProductTagPathValue(product))}`}>
                  {getProductTagLabel(product)}
                  </Link>
                )}
              </article>
            );
          })}
        </div>
        {isLoadingProducts ? <p className="products-status" role="status">상품 목록을 불러오고 있습니다.</p> : null}
        {productsErrorMessage ? <p className="products-status" role="status">{productsErrorMessage}</p> : null}
        <Pagination
          ariaLabel="상품 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
        {pendingCartProduct ? (
          <HeaderModal labelledBy="cart-confirm-title" onClose={() => setPendingCartProduct(null)}>
            <header className="header-modal-header">
              <h2 id="cart-confirm-title">장바구니 추가</h2>
              <button type="button" aria-label="장바구니 추가 모달 닫기" onClick={() => setPendingCartProduct(null)}>
                <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
              </button>
            </header>
            <div className="header-modal-content">
              <strong className="modal-center-message">{pendingCartProduct.title}</strong>
              <span className="modal-center-message">해당 상품을 장바구니에 추가하겠습니까?</span>
              <div className="modal-action-row">
                <button type="button" onClick={() => void handleAddCart()}>
                  추가
                </button>
                <button type="button" onClick={() => setPendingCartProduct(null)}>
                  취소
                </button>
              </div>
            </div>
          </HeaderModal>
        ) : null}
        {pendingRemoveCartProduct ? (
          <HeaderModal labelledBy="cart-remove-confirm-title" onClose={() => setPendingRemoveCartProduct(null)}>
            <header className="header-modal-header">
              <h2 id="cart-remove-confirm-title">장바구니 삭제</h2>
              <button type="button" aria-label="장바구니 삭제 모달 닫기" onClick={() => setPendingRemoveCartProduct(null)}>
                <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
              </button>
            </header>
            <div className="header-modal-content">
              <strong className="modal-center-message">{pendingRemoveCartProduct.title}</strong>
              <span className="modal-center-message">해당 상품을 장바구니에서 제거하시겠습니까?</span>
              <div className="modal-action-row">
                <button type="button" onClick={() => void handleRemoveCart()}>
                  예
                </button>
                <button type="button" onClick={() => setPendingRemoveCartProduct(null)}>
                  아니오
                </button>
              </div>
            </div>
          </HeaderModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}
