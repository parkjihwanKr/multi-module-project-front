import { BrowserRouter, Route, Routes } from "react-router-dom";
import CartPage from "./features/cart/pages/CartPage";
import MainPage from "./features/home/pages/MainPage";
import MemojiCreatePage from "./features/memojis/pages/MemojiCreatePage";
import MenuLinkedPage from "./features/navigation/pages/MenuLinkedPage";
import PromotionCreatePage from "./features/promotions/pages/PromotionCreatePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/promotions/new" element={<PromotionCreatePage />} />
        <Route path="/memojis/new" element={<MemojiCreatePage />} />
        <Route path="/login" element={<MenuLinkedPage title="로그인" description="로그인 페이지입니다." />} />
        <Route path="/logout" element={<MenuLinkedPage title="로그아웃" description="로그아웃 처리 페이지입니다." />} />
        <Route path="/orders" element={<MenuLinkedPage title="주문" description="주문 내역을 확인하는 페이지입니다." />} />
        <Route path="/bookmarks" element={<MenuLinkedPage title="북마크" description="북마크한 상품을 확인하는 페이지입니다." />} />
        <Route path="/posts" element={<MenuLinkedPage title="게시글" description="게시글을 관리하는 페이지입니다." />} />
        <Route path="/cart" element={<CartPage />} />
        <Route
          path="/coupons"
          element={<MenuLinkedPage title="쿠폰" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route
          path="/reviews"
          element={<MenuLinkedPage title="리뷰" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route
          path="/custom-emojis"
          element={<MenuLinkedPage title="커스텀 이모지" description="커스텀 이모지를 관리하는 페이지입니다." />}
        />
      </Routes>
    </BrowserRouter>
  );
}
