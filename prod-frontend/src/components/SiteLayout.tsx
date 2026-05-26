import { ReactNode, useMemo, useState } from "react";
import MainFooter from "./MainFooter";
import MainHeader from "./MainHeader";
import { orderedProducts } from "../features/orders/data/mockOrderRankings";
import { products } from "../features/products/data/mockProducts";

type SiteLayoutProps = {
  children: ReactNode;
};

export default function SiteLayout({ children }: SiteLayoutProps) {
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

  return (
    <main className="page-shell">
      <MainHeader
        searchText={searchText}
        submittedKeyword={submittedKeyword}
        searchedProductCount={searchedProducts.length}
        onSearchTextChange={setSearchText}
        onSearchSubmit={() => setSubmittedKeyword(searchText)}
      />
      {children}
      <MainFooter />
    </main>
  );
}
