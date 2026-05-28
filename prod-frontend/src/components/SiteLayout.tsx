import { ReactNode } from "react";
import MainFooter from "./MainFooter";
import MainHeader from "./MainHeader";
import { useSiteSearch } from "./hooks/useSiteSearch";

type SiteLayoutProps = {
  children: ReactNode;
};

export default function SiteLayout({ children }: SiteLayoutProps) {
  const { searchedProductCount, searchText, setSearchText, submitSearch, submittedKeyword } = useSiteSearch();

  return (
    <main className="page-shell">
      <MainHeader
        searchText={searchText}
        submittedKeyword={submittedKeyword}
        searchedProductCount={searchedProductCount}
        onSearchTextChange={setSearchText}
        onSearchSubmit={submitSearch}
      />
      {children}
      <MainFooter />
    </main>
  );
}
