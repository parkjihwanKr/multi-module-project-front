import BrandLogo from "./BrandLogo";
import CartAction from "./header/CartAction";
import MenuAction from "./header/MenuAction";
import NotificationAction from "./header/NotificationAction";
import SearchForm from "./header/SearchForm";
import UserAction from "./header/UserAction";

type MainHeaderProps = {
  searchText: string;
  submittedKeyword: string;
  searchedProductCount: number;
  onSearchTextChange: (value: string) => void;
  onSearchSubmit: () => void;
};

export default function MainHeader({
  searchText,
  submittedKeyword,
  searchedProductCount,
  onSearchTextChange,
  onSearchSubmit,
}: MainHeaderProps) {
  return (
    <header className="site-header" aria-label="상단 메뉴">
      <BrandLogo />

      <div className="header-row">
        <SearchForm
          searchText={searchText}
          submittedKeyword={submittedKeyword}
          searchedProductCount={searchedProductCount}
          onSearchTextChange={onSearchTextChange}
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
  );
}
