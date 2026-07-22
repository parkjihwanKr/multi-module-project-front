import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminBlockedPage from "./features/admin/pages/AdminBlockedPage";
import AdminHealthCheckPage from "./features/admin/pages/AdminHealthCheckPage";
import AdminHubPage from "./features/admin/pages/AdminHubPage";
import AdminRoute from "./features/admin/components/AdminRoute";
import CartPage from "./features/cart/pages/CartPage";
import LoginPage from "./features/auth/pages/LoginPage";
import AuthenticatedRoute from "./features/auth/components/AuthenticatedRoute";
import AuthProvider from "./features/auth/components/AuthProvider";
import MainPage from "./features/home/pages/MainPage";
import CustomMemeEmojiHubPage from "./features/memeemojis/pages/CustomMemeEmojiHubPage";
import MemeEmojiAnalyticsPage from "./features/memeemojis/pages/MemeEmojiAnalyticsPage";
import MemeEmojiRegistrationStatusPage from "./features/memeemojis/pages/MemeEmojiRegistrationStatusPage";
import MemeEmojiRequestStatusPage from "./features/memeemojis/pages/MemeEmojiRequestStatusPage";
import MemeEmojiReviewPage from "./features/memeemojis/pages/MemeEmojiReviewPage";
import MemeEmojiCreatePage from "./features/memeemojis/pages/MemeEmojiCreatePage";
import MemeEmojiPackPage from "./features/memeemojis/pages/MemeEmojiPackPage";
import MemeEmojiRefundPage from "./features/memeemojis/pages/MemeEmojiRefundPage";
import MyMemeEmojisPage from "./features/memeemojis/pages/MyMemeEmojisPage";
import ForbiddenPage from "./features/navigation/pages/ForbiddenPage";
import MenuLinkedPage from "./features/navigation/pages/MenuLinkedPage";
import NotFoundPage from "./features/navigation/pages/NotFoundPage";
import OrderHubPage from "./features/orders/pages/OrderHubPage";
import OrderRefundPage from "./features/orders/pages/OrderRefundPage";
import SellerProductOrdersPage from "./features/orders/pages/SellerProductOrdersPage";
import SellerProductReviewsPage from "./features/orders/pages/SellerProductReviewsPage";
import UserProductOrdersPage from "./features/orders/pages/UserProductOrdersPage";
import CheckoutPage from "./features/orders/pages/CheckoutPage";
import MeMeowHubGuidePage from "./features/posts/pages/MeMeowHubGuidePage";
import PostCreatePage from "./features/posts/pages/PostCreatePage";
import PostDetailPage from "./features/posts/pages/PostDetailPage";
import PostImagePage from "./features/posts/pages/PostImagePage";
import PostHubPage from "./features/posts/pages/PostHubPage";
import PostsPage from "./features/posts/pages/PostsPage";
import UserPostsPage from "./features/posts/pages/UserPostsPage";
import ProductDetailPage from "./features/products/pages/ProductDetailPage";
import CategoryProductsPage from "./features/products/pages/CategoryProductsPage";
import MyProductsPage from "./features/products/pages/MyProductsPage";
import ProductDraftCreatePage from "./features/products/pages/ProductDraftCreatePage";
import ProductEditPage from "./features/products/pages/ProductEditPage";
import ProductHubPage from "./features/products/pages/ProductHubPage";
import ProductManagementRoute from "./features/products/components/ProductManagementRoute";
import ProductReviewRoute from "./features/products/components/ProductReviewRoute";
import ProductsPage from "./features/products/pages/ProductsPage";
import ProductReviewPage from "./features/products/pages/ProductReviewPage";
import ProductReviewDecisionPage from "./features/products/pages/ProductReviewDecisionPage";
import TagProductsPage from "./features/products/pages/TagProductsPage";
import MyPromotionsPage from "./features/promotions/pages/MyPromotionsPage";
import PromotionDetailPage from "./features/promotions/pages/PromotionDetailPage";
import PromotionCreatePage from "./features/promotions/pages/PromotionCreatePage";
import PromotionEditPage from "./features/promotions/pages/PromotionEditPage";
import PromotionHubPage from "./features/promotions/pages/PromotionHubPage";
import PromotionRefundPage from "./features/promotions/pages/PromotionRefundPage";
import PromotionResultsPage from "./features/promotions/pages/PromotionResultsPage";
import MyPage from "./features/users/pages/MyPage";
import ProfileEditPage from "./features/users/pages/ProfileEditPage";
import SellerApplyPage from "./features/users/pages/SellerApplyPage";
import StandardResponseErrorModal from "./components/StandardResponseErrorModal";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <StandardResponseErrorModal />
        <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/admin" element={<AdminRoute><AdminHubPage /></AdminRoute>} />
        <Route path="/health-check" element={<AdminRoute><AdminHealthCheckPage /></AdminRoute>} />
        <Route path="/admin/bug-reports" element={<AdminBlockedPage />} />
        <Route path="/admin/order-analysis" element={<AdminBlockedPage />} />
        <Route path="/admin/promotions" element={<AdminBlockedPage />} />
        <Route path="/admin/notifications" element={<AdminBlockedPage />} />
        <Route path="/promotions" element={<PromotionHubPage />} />
        <Route path="/promotions/new" element={<PromotionCreatePage />} />
        <Route path="/promotions/my" element={<MyPromotionsPage />} />
        <Route path="/promotions/my/:promotionId/edit" element={<PromotionEditPage />} />
        <Route path="/promotions/my/:promotionId/refund" element={<PromotionRefundPage />} />
        <Route path="/promotions/my/:promotionId" element={<PromotionDetailPage />} />
        <Route path="/promotions/results" element={<PromotionResultsPage />} />
        <Route
          path="/promotions/ai-analysis"
          element={<MenuLinkedPage title="프로모션 AI 분석 결과 보기" description="프로모션 AI 분석 리포트를 준비 중입니다." />}
        />
        <Route path="/meme-emojis/new" element={<MemeEmojiCreatePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AuthenticatedRoute />}>
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/mypage/profile/edit" element={<ProfileEditPage />} />
          <Route path="/mypage/seller/apply" element={<SellerApplyPage />} />
        </Route>
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/logout" element={<MenuLinkedPage title="로그아웃" description="로그아웃 처리 페이지입니다." />} />
        <Route path="/orders" element={<OrderHubPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders/products" element={<UserProductOrdersPage />} />
        <Route path="/orders/products/:orderId/refund" element={<OrderRefundPage />} />
        <Route path="/orders/seller/products" element={<SellerProductOrdersPage />} />
        <Route path="/orders/seller/reviews" element={<SellerProductReviewsPage />} />
        <Route
          path="/orders/seller/ai-analysis"
          element={<MenuLinkedPage title="나의 상품 주문 페이지 AI 분석" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route path="/posts" element={<PostHubPage />} />
        <Route path="/posts/all" element={<PostsPage />} />
        <Route path="/posts/my" element={<UserPostsPage />} />
        <Route path="/posts/new" element={<PostCreatePage />} />
        <Route path="/posts/memeowhub-guide" element={<MeMeowHubGuidePage />} />
        <Route path="/posts/:postId/image" element={<PostImagePage />} />
        <Route path="/posts/:postId" element={<PostDetailPage />} />
        <Route path="/products" element={<ProductHubPage />} />
        <Route path="/products/all" element={<ProductsPage />} />
        <Route path="/products/goods" element={<ProductsPage mode="product" />} />
        <Route path="/products/emojis" element={<ProductsPage mode="emoji" />} />
        <Route path="/products/memeemojis" element={<ProductsPage mode="mememoji" />} />
        <Route path="/products/categories" element={<CategoryProductsPage />} />
        <Route path="/products/tags" element={<TagProductsPage />} />
        <Route path="/products/my" element={<ProductManagementRoute><MyProductsPage /></ProductManagementRoute>} />
        <Route path="/products/my/:productId/edit" element={<ProductManagementRoute><ProductEditPage /></ProductManagementRoute>} />
        <Route path="/products/drafts/new" element={<ProductManagementRoute><ProductDraftCreatePage /></ProductManagementRoute>} />
        <Route path="/products/reviews" element={<ProductReviewRoute><ProductReviewPage /></ProductReviewRoute>} />
        <Route path="/products/reviews/:productId" element={<ProductReviewRoute><ProductReviewDecisionPage /></ProductReviewRoute>} />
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
        <Route path="/custom-emojis" element={<CustomMemeEmojiHubPage />} />
        <Route path="/custom-emojis/analytics" element={<MemeEmojiAnalyticsPage />} />
        <Route path="/custom-emojis/registrations" element={<MemeEmojiRegistrationStatusPage />} />
        <Route path="/custom-emojis/requests" element={<MemeEmojiRequestStatusPage />} />
        <Route path="/custom-emojis/requests/:reviewId/draft-review" element={<MemeEmojiReviewPage mode="illustratorDraft" />} />
        <Route path="/custom-emojis/admin/draft-reviews/:reviewId" element={<MemeEmojiReviewPage mode="adminDraft" />} />
        <Route path="/custom-emojis/final-submissions/:reviewId" element={<MemeEmojiReviewPage mode="finalSubmit" />} />
        <Route path="/custom-emojis/admin/final-reviews/:reviewId" element={<MemeEmojiReviewPage mode="adminFinal" />} />
        <Route path="/custom-emojis/final-reviews/:reviewId" element={<MemeEmojiReviewPage mode="ownerFinal" />} />
        <Route path="/custom-emojis/my" element={<MyMemeEmojisPage />} />
        <Route path="/custom-emojis/my/:packId" element={<MemeEmojiPackPage />} />
        <Route path="/custom-emojis/my/:packId/refund" element={<MemeEmojiRefundPage />} />
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
