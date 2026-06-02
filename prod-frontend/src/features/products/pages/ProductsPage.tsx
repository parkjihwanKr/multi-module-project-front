import { Link } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import HeaderModal from "../../../components/header/HeaderModal";
import cartActiveIcon from "../../../asset/icon/cart/cart-active.svg";
import cartIcon from "../../../asset/icon/cart/cart.svg";
import closeIcon from "../../../asset/icon/common/close.svg";
import { productPageTabs, productPageTitles } from "../constants/productPage";
import { normalizeTag, useProductsPage } from "../hooks/useProductsPage";
import type { ProductPageMode } from "../types";

type ProductsPageProps = {
  mode?: ProductPageMode;
};

export default function ProductsPage({ mode = "all" }: ProductsPageProps) {
  const {
    addedProductIds,
    currentPage,
    pendingCartProduct,
    selectedTag,
    totalPages,
    visibleProducts,
    handleAddCart,
    setCurrentPage,
    setPendingCartProduct,
  } = useProductsPage(mode);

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
          {visibleProducts.map((product) => {
            const isAdded = addedProductIds.includes(product.id);

            return (
              <article className="product-card" key={product.id}>
                <button
                  className={`product-cart-badge${isAdded ? " is-added" : ""}`}
                  type="button"
                  onClick={() => setPendingCartProduct(product)}
                  aria-label={`${product.title} 장바구니 담기`}
                  aria-pressed={isAdded}
                >
                  <img src={isAdded ? cartActiveIcon : cartIcon} alt="" aria-hidden="true" />
                </button>
                <Link className="product-card-link" to={`/products/${product.id}`}>
                  <div className="product-image" aria-hidden="true">
                    <span>{product.imageLabel}</span>
                  </div>
                  <h3>{product.title}</h3>
                </Link>
                <Link className="product-tag-link" to={`/products?tag=${encodeURIComponent(normalizeTag(product.tag))}`}>
                  {product.tag}
                </Link>
              </article>
            );
          })}
        </div>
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
      </section>
    </SiteLayout>
  );
}
