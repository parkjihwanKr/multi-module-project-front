import { useEffect, useState } from "react";
import { productCategoryOptions } from "../../features/products/constants/productFilters";
import { useLocation, useSearchParams } from "react-router-dom";

export function useSiteSearch() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  useEffect(() => {
    if (pathname !== "/products/search") return;
    setSearchText(searchParams.get("q") ?? "");
    const category = searchParams.get("category") ?? "";
    setSelectedCategory(productCategoryOptions.some((option) => option.value === category) ? category : "");
    setSelectedTag(searchParams.get("tag") ?? "");
  }, [pathname, searchParams]);

  const submitSearch = () => undefined;

  return {
    selectedCategory,
    selectedTag,
    searchText,
    setSelectedCategory,
    setSelectedTag,
    setSearchText,
    submitSearch,
  };
}
