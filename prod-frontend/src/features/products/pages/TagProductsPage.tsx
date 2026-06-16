import { useMemo, useState } from "react";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import ProductPreviewGrid from "../components/ProductPreviewGrid";
import { products } from "../constants/mockProducts";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import { PRODUCT_TAG_CODES, type ProductTagCode } from "../constants/types";

const FILTER_PAGE_SIZE = 10;

type ProductTagFilter = "ALL" | ProductTagCode;

const tags: ProductTagFilter[] = ["ALL", ...PRODUCT_TAG_CODES];

export default function TagProductsPage() {
  const [selectedTag, setSelectedTag] = useState<ProductTagFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleFilterCount, setVisibleFilterCount] = useState(FILTER_PAGE_SIZE);

  const visibleTags = tags.slice(0, visibleFilterCount);
  const canLoadMoreTags = visibleFilterCount < tags.length;

  const filteredProducts = useMemo(
    () => (selectedTag === "ALL" ? products : products.filter((product) => product.tags.includes(selectedTag))),
    [selectedTag],
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const visibleProducts = filteredProducts.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE);

  const handleSelectTag = (tag: ProductTagFilter) => {
    setSelectedTag(tag);
    setCurrentPage(1);
  };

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
          products={visibleProducts}
          getBadge={(product) => {
            const badgeTag = selectedTag === "ALL" ? product.tags[0] : selectedTag;

            return {
              label: `#${badgeTag}`,
              to: `/products/all?tag=${encodeURIComponent(badgeTag.toLowerCase())}`,
            };
          }}
        />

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
