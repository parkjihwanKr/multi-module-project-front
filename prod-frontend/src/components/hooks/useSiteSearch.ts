import { useMemo, useState } from "react";
import { orderedProducts } from "../../features/orders/constants/mockOrderRankings";
import { products } from "../../features/products/constants/mockProducts";

export function useSiteSearch() {
  const [searchText, setSearchText] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  const searchedProducts = useMemo(() => {
    const keyword = submittedKeyword.trim().toLowerCase();

    const searchableProducts = [
      ...products,
      ...orderedProducts.map((product) => ({ title: product.title, tag: "#Top10", imageLabel: product.imageLabel, kind: "product" as const })),
    ];

    return searchableProducts.filter((product) => {
      const matchesKeyword = !keyword || product.title.toLowerCase().includes(keyword) || product.tag.toLowerCase().includes(keyword);
      const matchesCategory = !selectedCategory || product.kind === selectedCategory;
      const matchesTag = !selectedTag || product.tag.toLowerCase() === selectedTag.toLowerCase();
      return matchesKeyword && matchesCategory && matchesTag;
    });
  }, [selectedCategory, selectedTag, submittedKeyword]);

  const submitSearch = () => setSubmittedKeyword(searchText);

  return {
    searchedProductCount: searchedProducts.length,
    selectedCategory,
    selectedTag,
    searchText,
    setSelectedCategory,
    setSelectedTag,
    setSearchText,
    submitSearch,
    submittedKeyword,
  };
}
