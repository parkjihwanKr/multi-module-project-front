import { ReactNode } from "react";
import MainFooter from "./MainFooter";
import MainHeader from "./MainHeader";
import { useSiteSearch } from "./hooks/useSiteSearch";

type SiteLayoutProps = {
  children: ReactNode;
  className?: string;
  topContent?: ReactNode;
};

function SideAd({ side }: { side: "left" | "right" }) {
  return (
    <aside className={`site-standard-ad site-standard-ad-${side}`} aria-label={`${side === "left" ? "왼쪽" : "오른쪽"} 광고`}>
      <div className="site-standard-ad-slot" data-ad-sizes="150x300,728x90,320x100,300x100">
        <span>AD</span>
        <strong>Google Ads</strong>
      </div>
    </aside>
  );
}

export default function SiteLayout({ children, className, topContent }: SiteLayoutProps) {
  const {
    searchText,
    selectedCategory,
    selectedTag,
    setSearchText,
    setSelectedCategory,
    setSelectedTag,
    submitSearch,
  } = useSiteSearch();

  return (
    <main className={`page-shell${className ? ` ${className}` : ""}`}>
      <MainHeader
        searchText={searchText}
        selectedCategory={selectedCategory}
        selectedTag={selectedTag}
        onSearchTextChange={setSearchText}
        onCategoryChange={setSelectedCategory}
        onTagChange={setSelectedTag}
        onSearchSubmit={submitSearch}
      />
      <div className="site-ad-layout site-ad-layout-standard">
        <SideAd side="left" />
        <div className="site-ad-content">
          {topContent}
          {children}
        </div>
        <SideAd side="right" />
      </div>
      <MainFooter />
    </main>
  );
}
