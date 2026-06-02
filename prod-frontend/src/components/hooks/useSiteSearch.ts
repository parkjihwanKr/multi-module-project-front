import { useMemo, useState } from "react";
import { orderedProducts } from "../../features/orders/constants/mockOrderRankings";
import { products } from "../../features/products/constants/mockProducts";

export function useSiteSearch() {
  const [searchText, setSearchText] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");

  const searchedProducts = useMemo(() => {
    const keyword = submittedKeyword.trim().toLowerCase();

    if (!keyword) {
      return [];
    }

    return [
      ...products,
      ...orderedProducts.map((product) => ({ title: product.title, tag: "#Top10", imageLabel: product.imageLabel })),
    ].filter((product) => product.title.toLowerCase().includes(keyword) || product.tag.toLowerCase().includes(keyword));
  }, [submittedKeyword]);

  const submitSearch = () => setSubmittedKeyword(searchText);

  return {
    searchedProductCount: searchedProducts.length,
    searchText,
    setSearchText,
    submitSearch,
    submittedKeyword,
  };
}
