import { useLayoutEffect, useRef, useState } from "react";
import BrandLogo from "./BrandLogo";
import CartAction from "./header/CartAction";
import MenuAction from "./header/MenuAction";
import NotificationAction from "./header/NotificationAction";
import SearchForm from "./header/SearchForm";
import UserAction from "./header/UserAction";

type MainHeaderProps = {
  searchText: string;
  selectedCategory: string;
  selectedTag: string;
  onSearchTextChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onTagChange: (value: string) => void;
  onSearchSubmit: () => void;
};

export default function MainHeader({
  searchText,
  selectedCategory,
  selectedTag,
  onSearchTextChange,
  onCategoryChange,
  onTagChange,
  onSearchSubmit,
}: MainHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(86);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateHeight = () => {
      const height = Math.ceil(header.getBoundingClientRect().height);
      setHeaderHeight(height);
      document.documentElement.style.setProperty("--site-header-height", `${height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <>
    <div className="site-header-spacer" style={{ height: headerHeight }} aria-hidden="true" />
    <header ref={headerRef} className="site-header" aria-label="상단 메뉴">
      <BrandLogo />

      <div className="header-row">
        <SearchForm
          searchText={searchText}
          selectedCategory={selectedCategory}
          selectedTag={selectedTag}
          onSearchTextChange={onSearchTextChange}
          onCategoryChange={onCategoryChange}
          onTagChange={onTagChange}
          onSearchSubmit={onSearchSubmit}
        />

        <div className="header-actions" aria-label="사용자 도구">
          <UserAction />
          <CartAction />
          <NotificationAction />
          <MenuAction />
        </div>
      </div>
    </header>
    </>
  );
}
