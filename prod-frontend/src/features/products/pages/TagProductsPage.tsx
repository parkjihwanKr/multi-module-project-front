import { useEffect, useState } from "react";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { getCommerceCatalogSummaryPage } from "../api/getCommerceCatalogSummaryPage";
import ProductPreviewGrid from "../components/ProductPreviewGrid";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import { PRODUCT_TAG_CODES, type ProductTagCode } from "../constants/types";
import { PRODUCT_MOOD_TAG_CODES } from "../constants/catalogClassification";
import type { ProductSummary } from "../types";

const FILTER_PAGE_SIZE = 10;

type ProductTagFilter = "ALL" | ProductTagCode;

const tags: ProductTagFilter[] = ["ALL", ...new Set<ProductTagCode>([...PRODUCT_MOOD_TAG_CODES, ...PRODUCT_TAG_CODES])];

export default function TagProductsPage() {
  const [selectedTag, setSelectedTag] = useState<ProductTagFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleFilterCount, setVisibleFilterCount] = useState(FILTER_PAGE_SIZE);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;

  const visibleTags = tags.slice(0, visibleFilterCount);
  const canLoadMoreTags = visibleFilterCount < tags.length;

  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  const handleSelectTag = (tag: ProductTagFilter) => {
    setSelectedTag(tag);
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  };

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");

    void getCommerceCatalogSummaryPage({
      cursor: currentCursor,
      size: PRODUCTS_PER_PAGE,
      status: "ON_SALE",
      tags: selectedTag === "ALL" ? undefined : [selectedTag],
    })
      .then((page) => {
        if (!isActive) return;

        setProducts(page.items);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({
          ...current,
          [currentPage + 1]: page.nextCursor,
        }));
      })
      .catch(() => {
        if (!isActive) return;

        setProducts([]);
        setHasMore(false);
        setErrorMessage("태그 상품 목록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [currentCursor, currentPage, selectedTag]);

  return (
    <SiteLayout>
      <section className="products-page product-discovery-page" aria-labelledby="tag-products-title">
        <header>
          <h1 id="tag-products-title">태그별 상품</h1>
          <p>태그를 선택해 관련 상품을 빠르게 확인하세요.</p>
          <nav className="product-page-tabs product-filter-tabs" aria-label="상품 태그 선택">
            {visibleTags.map((tag) => (
              <button
                className={selectedTag === tag ? "is-active" : undefined}
                type="button"
                key={tag}
                onClick={() => handleSelectTag(tag)}
              >
                {tag === "ALL" ? "전체" : `#${tag}`}
              </button>
            ))}
            {canLoadMoreTags ? (
              <button
                className="product-page-tabs-more"
                type="button"
                onClick={() => setVisibleFilterCount((count) => Math.min(count + FILTER_PAGE_SIZE, tags.length))}
              >
                더보기
              </button>
            ) : null}
          </nav>
        </header>

        <ProductPreviewGrid
          products={products}
          getBadge={(product) => {
            const badgeTag = selectedTag === "ALL" ? product.tags[0] : selectedTag;

            return {
              label: `#${badgeTag}`,
              to: `/products/all?tag=${encodeURIComponent(badgeTag.toLowerCase())}`,
            };
          }}
        />
        {isLoading ? <p className="products-status" role="status">상품 목록을 불러오고 있습니다.</p> : null}
        {errorMessage ? <p className="products-status" role="alert">{errorMessage}</p> : null}

        <Pagination
          ariaLabel="태그 상품 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </section>
    </SiteLayout>
  );
}
