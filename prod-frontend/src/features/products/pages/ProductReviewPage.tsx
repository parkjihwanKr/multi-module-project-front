import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getProductSummaryPage } from "../api/getProductSummaryPage";
import type { ProductSummary } from "../types";

const REVIEW_PAGE_SIZE = 20;

export default function ProductReviewPage() {
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");

    void authorize((accessToken) => getProductSummaryPage(accessToken, {
      cursor: currentCursor,
      mine: false,
      size: REVIEW_PAGE_SIZE,
      status: "REVIEW_PENDING",
    }))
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
        setErrorMessage("상품 검수 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => { isActive = false; };
  }, [authorize, currentCursor, currentPage]);

  return (
    <SiteLayout>
      <section className="products-page product-review-page" aria-labelledby="product-review-title">
        <header>
          <h1 id="product-review-title">상품 검수</h1>
          <p>검수 대기 상태의 상품만 조회합니다.</p>
        </header>
        {isLoading ? <p role="status">상품 검수 목록을 불러오고 있습니다.</p> : null}
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
        {!isLoading && !errorMessage ? (
          <div className="product-review-table-wrap">
            <table className="product-review-table">
              <thead><tr><th scope="col">번호</th><th scope="col">이미지</th><th scope="col">상품명</th><th scope="col">카테고리</th><th scope="col">색상</th><th scope="col">사이즈</th></tr></thead>
              <tbody>
                {products.length ? products.map((product, index) => (
                  <tr key={product.id} tabIndex={0} onClick={() => navigate(`/products/reviews/${product.id}`)} onKeyDown={(event) => { if (event.key === "Enter") navigate(`/products/reviews/${product.id}`); }}>
                    <td>{(currentPage - 1) * REVIEW_PAGE_SIZE + index + 1}</td>
                    <td>
                      <button
                        type="button"
                        className="product-review-image-link"
                        aria-label={`${product.title} 상세 보기`}
                        onClick={(event) => {
                          event.stopPropagation();
                          navigate(`/products/${product.id}`);
                        }}
                      >
                        {product.coverImageUrl ? <img src={product.coverImageUrl} alt="" /> : <span className="product-review-image-fallback">{product.imageLabel}</span>}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="product-review-name-link"
                        onClick={(event) => {
                          event.stopPropagation();
                          navigate(`/products/${product.id}`);
                        }}
                      >
                        {product.title}
                      </button>
                    </td><td>{product.category}</td><td>{product.color}</td><td>{product.size}</td>
                  </tr>
                )) : <tr><td colSpan={6}>검수 대기 중인 상품이 없습니다.</td></tr>}
              </tbody>
            </table>
          </div>
        ) : null}
        <Pagination ariaLabel="상품 검수 목록 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </section>
    </SiteLayout>
  );
}
