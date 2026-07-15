import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import editIcon from "../../../asset/icon/promotion/detail-edit.svg";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getProductSummaryPage } from "../api/getProductSummaryPage";
import ProductPreviewGrid from "../components/ProductPreviewGrid";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import type { ProductStatusCode, ProductSummary } from "../types";

const statusOptions: CommerceSelectOption<ProductStatusCode>[] = [
  { label: "판매 중", value: "ON_SALE" },
  { label: "판매 예정", value: "COMING_SOON" },
  { label: "품절", value: "SOLD_OUT" },
  { label: "심사 대기", value: "REVIEW_PENDING" },
  { label: "반려", value: "REJECTED" },
  { label: "활성", value: "ACTIVE" },
  { label: "삭제", value: "DELETED" },
];

export default function MyProductsPage() {
  const { authStatus, authorize } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState<ProductStatusCode>("ON_SALE");
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  useEffect(() => {
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  }, [status]);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setProducts([]);
      setHasMore(false);
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");

    void authorize((accessToken) =>
      getProductSummaryPage(accessToken, {
        cursor: currentCursor,
        mine: true,
        size: PRODUCTS_PER_PAGE,
        status,
      }),
    )
      .then((page) => {
        if (!isActive) return;
        setProducts(page.items);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        if (!isActive) return;
        setProducts([]);
        setHasMore(false);
        setErrorMessage("나의 상품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, currentCursor, currentPage, status]);

  return (
    <SiteLayout>
      <section className="products-page product-discovery-page" aria-labelledby="my-products-title">
        <header className="product-discovery-title-row">
          <div>
            <h1 id="my-products-title">나의 상품</h1>
            <p>등록한 상품과 판매 상태를 관리합니다.</p>
          </div>
          <CommerceSelect
            ariaLabel="나의 상품 판매 상태 필터"
            className="my-products-status-filter"
            options={statusOptions}
            value={status}
            onChange={setStatus}
          />
        </header>
        {isLoading ? <p role="status">나의 상품을 불러오고 있습니다.</p> : null}
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
        {!isLoading && !errorMessage && products.length === 0 ? <p role="status">선택한 상태의 상품이 없습니다.</p> : null}
        <ProductPreviewGrid
          products={products}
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
