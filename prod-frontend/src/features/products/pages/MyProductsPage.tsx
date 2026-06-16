import { useState } from "react";
import { Link } from "react-router-dom";
import editIcon from "../../../asset/icon/promotion/detail-edit.svg";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import ProductPreviewGrid from "../components/ProductPreviewGrid";
import { products } from "../constants/mockProducts";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";

const myProducts = products.slice(0, 12);

export default function MyProductsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(myProducts.length / PRODUCTS_PER_PAGE));
  const visibleProducts = myProducts.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE);

  return (
    <SiteLayout>
      <section className="products-page product-discovery-page" aria-labelledby="my-products-title">
        <header className="product-discovery-title-row">
          <div>
            <h1 id="my-products-title">나의 상품</h1>
            <p>등록한 상품과 판매 상태를 관리합니다.</p>
          </div>
        </header>
        <ProductPreviewGrid
          products={visibleProducts}
          renderAction={(product) => (
            <Link className="product-card-edit-button" to={`/products/my/${product.id}/edit`} aria-label={`${product.title} 수정`}>
              <img src={editIcon} alt="" aria-hidden="true" />
            </Link>
          )}
        />
        <Pagination
          ariaLabel="나의 상품 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </section>
    </SiteLayout>
  );
}
