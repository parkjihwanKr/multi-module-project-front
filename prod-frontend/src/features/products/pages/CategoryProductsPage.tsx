import { useEffect, useState } from "react";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { getCommerceCatalogSummaryPage } from "../api/getCommerceCatalogSummaryPage";
import ProductPreviewGrid from "../components/ProductPreviewGrid";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import { PRODUCT_CATEGORY_CODES, type ProductCategoryCode } from "../constants/types";
import type { ProductSummary } from "../types";

import { categoryLabels, PRODUCT_DETAIL_CATEGORY_CODES } from "../constants/catalogClassification";

const FILTER_PAGE_SIZE = 10;

type ProductCategoryFilter = "ALL" | ProductCategoryCode;

type ProductCategoryItem = {
  label: string;
  code: ProductCategoryFilter;
};

const categories: ProductCategoryItem[] = [
  { label: "전체", code: "ALL" },
  ...[...new Set<ProductCategoryCode>([...PRODUCT_DETAIL_CATEGORY_CODES, ...PRODUCT_CATEGORY_CODES])].map((category) => ({
    label: categoryLabels[category],
    code: category,
  })),
];

export default function CategoryProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleFilterCount, setVisibleFilterCount] = useState(FILTER_PAGE_SIZE);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;

  const visibleCategories = categories.slice(0, visibleFilterCount);
  const canLoadMoreCategories = visibleFilterCount < categories.length;

  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  const handleSelectCategory = (categoryCode: ProductCategoryFilter) => {
    setSelectedCategory(categoryCode);
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  };

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");

    void getCommerceCatalogSummaryPage({
      category: selectedCategory === "ALL" ? undefined : selectedCategory,
      cursor: currentCursor,
      size: PRODUCTS_PER_PAGE,
      status: "ON_SALE",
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
        setErrorMessage("카테고리 상품 목록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [currentCursor, currentPage, selectedCategory]);

  return (
    <SiteLayout>
      <section className="products-page product-discovery-page" aria-labelledby="category-products-title">
        <header>
          <h1 id="category-products-title">카테고리별 상품</h1>
          <p>관심 있는 카테고리를 선택해 상품을 둘러보세요.</p>
          <nav className="product-page-tabs product-filter-tabs" aria-label="상품 카테고리 선택">
            {visibleCategories.map((category) => (
              <button
                className={selectedCategory === category.code ? "is-active" : undefined}
                type="button"
                key={category.code}
                onClick={() => handleSelectCategory(category.code)}
              >
                {category.label}
              </button>
            ))}
            {canLoadMoreCategories ? (
              <button
                className="product-page-tabs-more"
                type="button"
                onClick={() => setVisibleFilterCount((count) => Math.min(count + FILTER_PAGE_SIZE, categories.length))}
              >
                더보기
              </button>
            ) : null}
          </nav>
        </header>

        <ProductPreviewGrid
          products={products}
          getBadge={(product) => ({
            label: selectedCategory === "ALL" ? `#${product.tags[0]}` : categoryLabels[selectedCategory],
          })}
        />
        {isLoading ? <p className="products-status" role="status">상품 목록을 불러오고 있습니다.</p> : null}
        {errorMessage ? <p className="products-status" role="alert">{errorMessage}</p> : null}

        <Pagination
          ariaLabel="카테고리 상품 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </section>
    </SiteLayout>
  );
}
