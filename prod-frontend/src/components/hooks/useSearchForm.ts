import type { ChatbotSaleStatus } from "../../features/customer-support/constants/chatbotFilters";
import { type FormEvent, useTransition } from "react";
import { useNavigate } from "react-router-dom";

type UseSearchFormParams = {
  selectedCategory: string;
  selectedTag: string;
  selectedStatus: ChatbotSaleStatus;
  searchText: string;
  onSearchSubmit: () => void;
};

export function useSearchForm({ selectedCategory, selectedTag, selectedStatus, searchText, onSearchSubmit }: UseSearchFormParams) {
  const navigate = useNavigate();
  const [isSearchPending, startTransition] = useTransition();

  const requestSearch = () => {
    const params = new URLSearchParams();
    if (searchText.trim()) params.set("q", searchText.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedTag) params.set("tag", selectedTag);
    if (selectedStatus) params.set("status", selectedStatus);
    startTransition(() => {
      navigate(`/products/search?${params.toString()}`);
      onSearchSubmit();
    });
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
