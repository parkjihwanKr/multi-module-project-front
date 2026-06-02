import { BrowserRouter, Route, Routes } from "react-router-dom";
import CartPage from "./features/cart/pages/CartPage";
import LoginPage from "./features/auth/pages/LoginPage";
import MainPage from "./features/home/pages/MainPage";
import CustomEmojisPage from "./features/memeemojis/pages/CustomEmojisPage";
import MemeEmojiCreatePage from "./features/memeemojis/pages/MemeEmojiCreatePage";
import ForbiddenPage from "./features/navigation/pages/ForbiddenPage";
import MenuLinkedPage from "./features/navigation/pages/MenuLinkedPage";
import NotFoundPage from "./features/navigation/pages/NotFoundPage";
import OrdersPage from "./features/orders/pages/OrdersPage";
import SellerProductOrdersPage from "./features/orders/pages/SellerProductOrdersPage";
import SellerProductReviewsPage from "./features/orders/pages/SellerProductReviewsPage";
import UserProductOrdersPage from "./features/orders/pages/UserProductOrdersPage";
import MemeCommerceGuidePage from "./features/posts/pages/MemeCommerceGuidePage";
import PostCreatePage from "./features/posts/pages/PostCreatePage";
import PostDetailPage from "./features/posts/pages/PostDetailPage";
import PostImagePage from "./features/posts/pages/PostImagePage";
import PostsPage from "./features/posts/pages/PostsPage";
import UserPostsPage from "./features/posts/pages/UserPostsPage";
import ProductDetailPage from "./features/products/pages/ProductDetailPage";
import ProductsPage from "./features/products/pages/ProductsPage";
import MyPromotionsPage from "./features/promotions/pages/MyPromotionsPage";
import PromotionDetailPage from "./features/promotions/pages/PromotionDetailPage";
import PromotionCreatePage from "./features/promotions/pages/PromotionCreatePage";
import PromotionsPage from "./features/promotions/pages/PromotionsPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/promotions" element={<PromotionsPage />} />
        <Route path="/promotions/new" element={<PromotionCreatePage />} />
        <Route path="/promotions/my" element={<MyPromotionsPage />} />
        <Route path="/promotions/my/:promotionId" element={<PromotionDetailPage />} />
        <Route
          path="/promotions/results"
          element={<MenuLinkedPage title="프로모션 결과 보기" description="프로모션 성과 결과 화면을 준비 중입니다." />}
        />
        <Route
          path="/promotions/ai-analysis"
          element={<MenuLinkedPage title="프로모션 AI 분석 결과 보기" description="프로모션 AI 분석 리포트를 준비 중입니다." />}
        />
        <Route path="/meme-emojis/new" element={<MemeEmojiCreatePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/logout" element={<MenuLinkedPage title="로그아웃" description="로그아웃 처리 페이지입니다." />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/products" element={<UserProductOrdersPage />} />
        <Route path="/orders/seller/products" element={<SellerProductOrdersPage />} />
        <Route path="/orders/seller/reviews" element={<SellerProductReviewsPage />} />
        <Route
          path="/orders/seller/ai-analysis"
          element={<MenuLinkedPage title="나의 상품 주문 페이지 AI 분석" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route path="/posts" element={<PostsPage />} />
        <Route path="/posts/my" element={<UserPostsPage />} />
        <Route path="/posts/new" element={<PostCreatePage />} />
        <Route path="/posts/memecommerce-guide" element={<MemeCommerceGuidePage />} />
        <Route path="/posts/:postId/image" element={<PostImagePage />} />
        <Route path="/posts/:postId" element={<PostDetailPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/goods" element={<ProductsPage mode="product" />} />
        <Route path="/products/emojis" element={<ProductsPage mode="emoji" />} />
        <Route path="/products/memeemojis" element={<ProductsPage mode="mememoji" />} />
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
