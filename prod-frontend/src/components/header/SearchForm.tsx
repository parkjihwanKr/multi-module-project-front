import { FormEvent, useState } from "react";
import searchIcon from "../../asset/icon/search-orange.svg";
import { requestProductSearch } from "../../features/search/api/searchProducts";

type SearchFormProps = {
  searchText: string;
  submittedKeyword: string;
  searchedProductCount: number;
  onSearchTextChange: (value: string) => void;
  onSearchSubmit: () => void;
};

export default function SearchForm({
  searchText,
  submittedKeyword,
  searchedProductCount,
  onSearchTextChange,
  onSearchSubmit,
}: SearchFormProps) {
  const [isSearchPending, setIsSearchPending] = useState(false);

  const requestSearch = async () => {
    setIsSearchPending(true);
    try {
      await requestProductSearch({ keyword: searchText.trim() });
      onSearchSubmit();
    } finally {
      setIsSearchPending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void requestSearch();
  };

  return (
    <form className="header-search" onSubmit={handleSubmit} aria-label="상품 검색">
      <label>
        <span className="sr-only">검색어</span>
        <input
          type="search"
          value={searchText}
          onChange={(event) => onSearchTextChange(event.target.value)}
          placeholder="Search"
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
      {submittedKeyword ? (
        <div className="search-result" role="status">
          <strong>{submittedKeyword}</strong>
          <span>{searchedProductCount ? `${searchedProductCount}개 상품` : "검색 결과 없음"}</span>
        </div>
      ) : null}
    </form>
  );
}
