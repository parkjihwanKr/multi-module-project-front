import { BrowserRouter, Route, Routes } from "react-router-dom";
import CartPage from "./features/cart/pages/CartPage";
import LoginPage from "./features/auth/pages/LoginPage";
import MainPage from "./features/home/pages/MainPage";
import CustomEmojisPage from "./features/memojis/pages/CustomEmojisPage";
import MemojiCreatePage from "./features/memojis/pages/MemojiCreatePage";
import ForbiddenPage from "./features/navigation/pages/ForbiddenPage";
import MenuLinkedPage from "./features/navigation/pages/MenuLinkedPage";
import NotFoundPage from "./features/navigation/pages/NotFoundPage";
import OrdersPage from "./features/orders/pages/OrdersPage";
import MemeCommerceGuidePage from "./features/posts/pages/MemeCommerceGuidePage";
import PostCreatePage from "./features/posts/pages/PostCreatePage";
import PostDetailPage from "./features/posts/pages/PostDetailPage";
import PostImagePage from "./features/posts/pages/PostImagePage";
import PostsPage from "./features/posts/pages/PostsPage";
import UserPostsPage from "./features/posts/pages/UserPostsPage";
import ProductDetailPage from "./features/products/pages/ProductDetailPage";
import ProductsPage from "./features/products/pages/ProductsPage";
import PromotionCreatePage from "./features/promotions/pages/PromotionCreatePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/promotions/new" element={<PromotionCreatePage />} />
        <Route path="/memojis/new" element={<MemojiCreatePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/logout" element={<MenuLinkedPage title="로그아웃" description="로그아웃 처리 페이지입니다." />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/posts" element={<PostsPage />} />
        <Route path="/posts/my" element={<UserPostsPage />} />
        <Route path="/posts/new" element={<PostCreatePage />} />
        <Route path="/posts/memecommerce-guide" element={<MemeCommerceGuidePage />} />
        <Route path="/posts/:postId/image" element={<PostImagePage />} />
        <Route path="/posts/:postId" element={<PostDetailPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/goods" element={<ProductsPage mode="product" />} />
        <Route path="/products/emojis" element={<ProductsPage mode="emoji" />} />
        <Route path="/products/meme-emojis" element={<ProductsPage mode="memeEmoji" />} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route
          path="/coupons"
          element={<MenuLinkedPage title="쿠폰" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route
          path="/reviews"
          element={<MenuLinkedPage title="리뷰" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route path="/custom-emojis" element={<CustomEmojisPage />} />
        <Route
          path="/custom-emojis/my"
          element={<MenuLinkedPage title="나의 이모지/밈모지" description="등록한 커스텀 리소스를 준비 중입니다." />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
