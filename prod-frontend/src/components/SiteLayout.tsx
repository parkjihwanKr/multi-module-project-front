import { ReactNode } from "react";
import MainFooter from "./MainFooter";
import MainHeader from "./MainHeader";
import { useSiteSearch } from "./hooks/useSiteSearch";

type SiteLayoutProps = {
  children: ReactNode;
  topContent?: ReactNode;
};

function SideAd({ side }: { side: "left" | "right" }) {
  return (
    <aside className={`site-side-ad site-side-ad-${side}`} aria-label={`${side === "left" ? "왼쪽" : "오른쪽"} 광고`}>
      <span>AD</span>
      <strong>Google Ads</strong>
    </aside>
  );
}

export default function SiteLayout({ children, topContent }: SiteLayoutProps) {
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
      {topContent}
      <div className="site-ad-layout">
        <SideAd side="left" />
        <div className="site-ad-content">{children}</div>
        <SideAd side="right" />
      </div>
      <MainFooter />
    </main>
  );
}
