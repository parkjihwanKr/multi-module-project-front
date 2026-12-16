import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { chatbotSaleStatusOptions, type ChatbotSaleStatus } from "../../features/customer-support/constants/chatbotFilters";
import searchIcon from "../../asset/icon/common/search.svg";
import { productCategoryOptions, productTagOptions } from "../../features/products/constants/productFilters";
import CommerceSelect from "../CommerceSelect";
import { useSearchForm } from "../hooks/useSearchForm";

type SearchFormProps = {
  searchText: string;
  selectedCategory: string;
  selectedTag: string;
  onSearchTextChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onTagChange: (value: string) => void;
  onSearchSubmit: () => void;
};

export default function SearchForm({
  searchText,
  selectedCategory,
  selectedTag,
  onSearchTextChange,
  onCategoryChange,
  onTagChange,
  onSearchSubmit,
}: SearchFormProps) {
  const [selectedStatus, setSelectedStatus] = useState<ChatbotSaleStatus>("");
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  useEffect(() => {
    if (pathname !== "/products/search") return;
    const status = searchParams.get("status");
    setSelectedStatus(status === "ON_SALE" || status === "COMING_SOON" ? status : "");
  }, [pathname, searchParams]);
  const { handleSubmit, isSearchPending } = useSearchForm({
    selectedCategory,
    selectedTag,
    selectedStatus,
    searchText,
    onSearchSubmit,
  });

  return (
    <form className="header-search" onSubmit={handleSubmit} aria-label="상품 검색">
      <CommerceSelect ariaLabel="상품 카테고리 필터" options={productCategoryOptions} value={selectedCategory} onChange={onCategoryChange} />
      <CommerceSelect ariaLabel="상품 태그 필터" options={productTagOptions} value={selectedTag} onChange={onTagChange} />
      <CommerceSelect ariaLabel="상품 판매 상태 필터" options={chatbotSaleStatusOptions} value={selectedStatus} onChange={setSelectedStatus} disabled={isSearchPending} />
      <label>
        <span className="sr-only">검색어</span>
        <input
          type="search"
          value={searchText}
          onChange={(event) => onSearchTextChange(event.target.value)}
          placeholder="상품명을 입력해주세요."
        />
      </label>
      <button
        className="header-search-icon-button"
        type="submit"
        aria-label="검색 요청"
        disabled={isSearchPending}
      >
        <img className="header-search-icon" src={searchIcon} alt="" aria-hidden="true" />
      </button>
    </form>
  );
}
