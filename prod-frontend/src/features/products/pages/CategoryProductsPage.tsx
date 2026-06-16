import { useMemo, useState } from "react";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import ProductPreviewGrid from "../components/ProductPreviewGrid";
import { products } from "../constants/mockProducts";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import { PRODUCT_CATEGORY_CODES, type ProductCategoryCode } from "../constants/types";

const FILTER_PAGE_SIZE = 10;

type ProductCategoryFilter = "ALL" | ProductCategoryCode;

type ProductCategoryItem = {
  label: string;
  code: ProductCategoryFilter;
};

const categoryLabels: Record<ProductCategoryCode, string> = {
  DIGITAL: "디지털",
  INTERIOR: "인테리어",
  FOOD: "푸드",
  OFFICE: "오피스",
  GOODS: "굿즈",
  LIFE: "라이프",
  FASHION: "패션",
  BEAUTY: "뷰티",
  ACCESSORY: "액세서리",
  ELECTRONICS: "전자기기",
  KITCHEN: "키친",
  FURNITURE: "가구",
  PET: "반려동물",
  SPORTS: "스포츠",
  HOBBY: "취미",
  STATIONERY: "문구",
  BOOK: "도서",
  TOY: "토이",
  BABY: "유아",
  TRAVEL: "여행",
  HEALTH: "건강",
  AUTOMOTIVE: "자동차",
  GIFT: "선물",
  CUSTOM: "커스텀",
  ETC: "기타",
};

const categories: ProductCategoryItem[] = [
  { label: "전체", code: "ALL" },
  ...PRODUCT_CATEGORY_CODES.map((category) => ({
    label: categoryLabels[category],
    code: category,
  })),
];

export default function CategoryProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleFilterCount, setVisibleFilterCount] = useState(FILTER_PAGE_SIZE);

  const visibleCategories = categories.slice(0, visibleFilterCount);
  const canLoadMoreCategories = visibleFilterCount < categories.length;

  const filteredProducts = useMemo(
    () => (selectedCategory === "ALL" ? products : products.filter((product) => product.category === selectedCategory)),
    [selectedCategory],
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const visibleProducts = filteredProducts.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE);

  const handleSelectCategory = (categoryCode: ProductCategoryFilter) => {
    setSelectedCategory(categoryCode);
    setCurrentPage(1);
  };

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
          products={visibleProducts}
          getBadge={(product) => ({
            label: selectedCategory === "ALL" ? `#${product.tags[0]}` : categoryLabels[product.category],
          })}
        />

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
