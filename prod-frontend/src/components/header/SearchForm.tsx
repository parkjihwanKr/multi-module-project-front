import searchIcon from "../../asset/icon/common/search.svg";
import { productCategoryOptions, productTagOptions } from "../../features/products/constants/productFilters";
import CommerceSelect from "../CommerceSelect";
import { useSearchForm } from "../hooks/useSearchForm";

type SearchFormProps = {
  searchText: string;
  selectedCategory: string;
  selectedTag: string;
  submittedKeyword: string;
  searchedProductCount: number;
  onSearchTextChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onTagChange: (value: string) => void;
  onSearchSubmit: () => void;
};

export default function SearchForm({
  searchText,
  selectedCategory,
  selectedTag,
  submittedKeyword,
  searchedProductCount,
  onSearchTextChange,
  onCategoryChange,
  onTagChange,
  onSearchSubmit,
}: SearchFormProps) {
  const { handleSubmit, isSearchPending, requestSearch } = useSearchForm({ searchText, onSearchSubmit });

  return (
    <form className="header-search" onSubmit={handleSubmit} aria-label="상품 검색">
      <CommerceSelect ariaLabel="상품 카테고리 필터" options={productCategoryOptions} value={selectedCategory} onChange={onCategoryChange} />
      <CommerceSelect ariaLabel="상품 태그 필터" options={productTagOptions} value={selectedTag} onChange={onTagChange} />
      <label>
        <span className="sr-only">검색어</span>
        <input
          type="search"
          value={searchText}
          onChange={(event) => onSearchTextChange(event.target.value)}
          placeholder="Products Search"
        />
      </label>
      <button
        className="header-search-icon-button"
        type="button"
        aria-label="검색 요청"
        disabled={isSearchPending}
        onClick={() => void requestSearch()}
      >
        <img className="header-search-icon" src={searchIcon} alt="" aria-hidden="true" />
      </button>
      {submittedKeyword || selectedCategory || selectedTag ? (
        <div className="search-result" role="status">
          <strong>{submittedKeyword || "필터 결과"}</strong>
          <span>{searchedProductCount ? `${searchedProductCount}개 상품` : "검색 결과 없음"}</span>
        </div>
      ) : null}
    </form>
  );
}
