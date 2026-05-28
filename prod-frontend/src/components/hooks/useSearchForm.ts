import { type FormEvent, useState } from "react";
import { requestProductSearch } from "../../features/search/api/searchProducts";

type UseSearchFormParams = {
  searchText: string;
  onSearchSubmit: () => void;
};

export function useSearchForm({ searchText, onSearchSubmit }: UseSearchFormParams) {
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

  return {
    handleSubmit,
    isSearchPending,
    requestSearch,
  };
}
