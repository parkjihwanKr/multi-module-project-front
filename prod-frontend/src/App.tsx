import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminBlockedPage from "./features/admin/pages/AdminBlockedPage";
import HealthCheckAdminPage from "./features/admin/pages/HealthCheckAdminPage";
import SettlementPage from "./features/settlements/pages/SettlementPage";
import AdminHubPage from "./features/admin/pages/AdminHubPage";
import NotificationAdminBroadcastPage from "./features/admin/pages/NotificationAdminBroadcastPage";
import AdminRoute from "./features/admin/components/AdminRoute";
import AdminOrIllustratorRoute from "./features/admin/components/AdminOrIllustratorRoute";
import CartPage from "./features/cart/pages/CartPage";
import LoginPage from "./features/auth/pages/LoginPage";
import AuthenticatedRoute from "./features/auth/components/AuthenticatedRoute";
import AuthProvider from "./features/auth/components/AuthProvider";
import MainPage from "./features/home/pages/MainPage";
import MemeCreatePage from "./features/memes/pages/MemeCreatePage";
import MemeManagementPage from "./features/memes/pages/MemeManagementPage";
import MemeDetailPage from "./features/memes/pages/MemeDetailPage";
import MemeEditPage from "./features/memes/pages/MemeEditPage";
import MemeDeletePage from "./features/memes/pages/MemeDeletePage";
import CustomMemeEmojiHubPage from "./features/memeemojis/pages/CustomMemeEmojiHubPage";
import MemeEmojiAnalyticsPage from "./features/memeemojis/pages/MemeEmojiAnalyticsPage";
import MemeEmojiRegistrationStatusPage from "./features/memeemojis/pages/MemeEmojiRegistrationStatusPage";
import MemeEmojiRequestStatusPage from "./features/memeemojis/pages/MemeEmojiRequestStatusPage";
import MemeEmojiReviewPage from "./features/memeemojis/pages/MemeEmojiReviewPage";
import MemeEmojiAdminFinalReviewListPage from "./features/memeemojis/pages/MemeEmojiAdminFinalReviewListPage";
import MemeEmojiReviewListPage from "./features/memeemojis/pages/MemeEmojiReviewListPage";
import AdminOrMemeEmojiOwnerRoute from "./features/admin/components/AdminOrMemeEmojiOwnerRoute";
import MemeEmojiFinalSubmitPage from "./features/memeemojis/pages/MemeEmojiFinalSubmitPage";
import MemeEmojiCreatePage from "./features/memeemojis/pages/MemeEmojiCreatePage";
import MemeEmojiCautionPage from "./features/memeemojis/pages/MemeEmojiCautionPage";
import MemeEmojiRequestDeletePage from "./features/memeemojis/pages/MemeEmojiRequestDeletePage";
import MemeEmojiPackPage from "./features/memeemojis/pages/MemeEmojiPackPage";
import MemeEmojiRefundPage from "./features/memeemojis/pages/MemeEmojiRefundPage";
import MemeEmojiRequesterFinalApprovalPage from "./features/memeemojis/pages/MemeEmojiRequesterFinalApprovalPage";
import MemeEmojiRequestFinalApprovalPage from "./features/memeemojis/pages/MemeEmojiRequestFinalApprovalPage";
import MyMemeEmojisPage from "./features/memeemojis/pages/MyMemeEmojisPage";
import PromotionFinalImageSubmitPage from "./features/promotions/pages/PromotionFinalImageSubmitPage";
import PromotionFinalImageSubmissionPage from "./features/promotions/pages/PromotionFinalImageSubmissionPage";
import PromotionDraftApprovalPage from "./features/promotions/pages/PromotionDraftApprovalPage";
import PromotionAdminFinalReviewListPage from "./features/promotions/pages/PromotionAdminFinalReviewListPage";
import PromotionAdminFinalReviewPage from "./features/promotions/pages/PromotionAdminFinalReviewPage";
import PromotionRequesterFinalApprovalListPage from "./features/promotions/pages/PromotionRequesterFinalApprovalListPage";
import PromotionRequesterFinalApprovalPage from "./features/promotions/pages/PromotionRequesterFinalApprovalPage";
import MyEntitlementPage from "./features/entitlements/pages/MyEntitlementPage";
import ForbiddenPage from "./features/navigation/pages/ForbiddenPage";
import MenuLinkedPage from "./features/navigation/pages/MenuLinkedPage";
import NotFoundPage from "./features/navigation/pages/NotFoundPage";
import OrderHubPage from "./features/orders/pages/OrderHubPage";
import OrderRefundPage from "./features/orders/refund/pages/OrderRefundPage";
import OrderCancelPage from "./features/orders/pages/OrderCancelPage";
import ProductSellerOrdersPage from "./features/orders/pages/ProductSellerOrdersPage";
import ProductSellerReviewsPage from "./features/orders/pages/ProductSellerReviewsPage";
import ProductUserOrdersPage from "./features/orders/pages/ProductUserOrdersPage";
import CheckoutPage from "./features/orders/pages/CheckoutPage";
import MeMeowHubGuidePage from "./features/posts/pages/MeMeowHubGuidePage";
import PostCreatePage from "./features/posts/pages/PostCreatePage";
import PostDetailPage from "./features/posts/pages/PostDetailPage";
import PostImagePage from "./features/posts/pages/PostImagePage";
import PostHubPage from "./features/posts/pages/PostHubPage";
import PostsPage from "./features/posts/pages/PostsPage";
import PostUserListPage from "./features/posts/pages/PostUserListPage";
import ProductDetailPage from "./features/products/pages/ProductDetailPage";
import CategoryProductsPage from "./features/products/pages/CategoryProductsPage";
import MyProductsPage from "./features/products/pages/MyProductsPage";
import ItemCreateDraftPage from "./common/pages/ItemCreateDraftPage";
import ProductEditPage from "./features/products/pages/ProductEditPage";
import ProductHubPage from "./features/products/pages/ProductHubPage";
import ProductManagementRoute from "./features/products/components/ProductManagementRoute";
import ProductReviewRoute from "./features/products/components/ProductReviewRoute";
import ProductsPage from "./features/products/pages/ProductsPage";
import ProductPolicyViolationPage from "./features/products/pages/ProductPolicyViolationPage";
import SearchCommerceCatalogPage from "./features/search/pages/SearchCommerceCatalogPage";
import ProductReviewPage from "./features/products/pages/ProductReviewPage";
import ProductReviewDecisionPage from "./features/products/pages/ProductReviewDecisionPage";
import TagProductsPage from "./features/products/pages/TagProductsPage";
import MyPromotionsPage from "./features/promotions/pages/MyPromotionsPage";
import PromotionDetailPage from "./features/promotions/pages/PromotionDetailPage";
import PromotionCreatePage from "./features/promotions/pages/PromotionCreatePage";
import PromotionEditPage from "./features/promotions/pages/PromotionEditPage";
import PromotionHubPage from "./features/promotions/pages/PromotionHubPage";
import PromotionsPage from "./features/promotions/pages/PromotionsPage";
import PromotionRefundPage from "./features/promotions/refund/pages/PromotionRefundPage";
import PromotionResultsPage from "./features/promotions/results/pages/PromotionResultsPage";
import PromotionReviewPage from "./features/promotions/pages/PromotionReviewPage";
import PromotionReviewDecisionPage from "./features/promotions/pages/PromotionReviewDecisionPage";
import MyPage from "./features/users/pages/MyPage";
import ProfileEditPage from "./features/users/pages/ProfileEditPage";
import UserSellerApplyPage from "./features/users/pages/UserSellerApplyPage";
import StandardResponseErrorModal from "./components/StandardResponseErrorModal";
import StandardResponseSuccessModal from "./components/StandardResponseSuccessModal";
import DomainGuidePage from "./components/DomainGuidePage";
import { domainGuides } from "./constants/domainGuides";
import NotificationPage from "./features/notifications/pages/NotificationPage";
import CustomerSupportWidget from "./features/customer-support/components/CustomerSupportWidget";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <StandardResponseErrorModal />
        <StandardResponseSuccessModal />
        <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/admin/settlements" element={<AdminRoute><SettlementPage admin /></AdminRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminHubPage /></AdminRoute>} />
        <Route path="/admin/guide" element={<AdminRoute><DomainGuidePage {...domainGuides.admin} /></AdminRoute>} />
        <Route path="/admin/meme-emojis/draft-reviews" element={<AdminOrIllustratorRoute><MemeEmojiReviewListPage stage="draft" /></AdminOrIllustratorRoute>} />
        <Route path="/admin/meme-emojis/draft-reviews/:reviewId" element={<AdminOrIllustratorRoute><MemeEmojiReviewPage mode="adminDraft" /></AdminOrIllustratorRoute>} />
        <Route path="/admin/meme-emojis/final-reviews" element={<AdminOrMemeEmojiOwnerRoute><MemeEmojiAdminFinalReviewListPage /></AdminOrMemeEmojiOwnerRoute>} />
        <Route path="/admin/meme-emojis/final-reviews/:reviewId" element={<AdminOrMemeEmojiOwnerRoute><MemeEmojiReviewPage mode="adminFinal" /></AdminOrMemeEmojiOwnerRoute>} />
        <Route path="/meme" element={<AdminOrIllustratorRoute><MemeCreatePage /></AdminOrIllustratorRoute>} />
        <Route path="/memes" element={<AdminOrIllustratorRoute><MemeManagementPage /></AdminOrIllustratorRoute>} />
        <Route path="/memes/:memeId" element={<AdminOrIllustratorRoute><MemeDetailPage /></AdminOrIllustratorRoute>} />
        <Route path="/memes/:memeId/edit" element={<AdminOrIllustratorRoute><MemeEditPage /></AdminOrIllustratorRoute>} />
        <Route path="/memes/:memeId/delete" element={<AdminOrIllustratorRoute><MemeDeletePage /></AdminOrIllustratorRoute>} />
        <Route path="/health-check" element={<AdminOrIllustratorRoute><HealthCheckAdminPage /></AdminOrIllustratorRoute>} />
        <Route path="/admin/bug-reports" element={<AdminBlockedPage />} />
        <Route path="/admin/order-analysis" element={<AdminBlockedPage />} />
        <Route path="/admin/promotions" element={<AdminBlockedPage />} />
        <Route path="/admin/notifications" element={<AdminRoute><NotificationAdminBroadcastPage /></AdminRoute>} />
        <Route path="/promotions" element={<PromotionHubPage />} />
        <Route path="/promotions/all" element={<PromotionsPage />} />
        <Route path="/promotions/:promotionId" element={<PromotionDetailPage />} />
        <Route path="/promotions/guide" element={<DomainGuidePage {...domainGuides.promotion} />} />
                <Route path="/promotions/new" element={<PromotionCreatePage />} />
            <Route path="/promotions/my" element={<MyPromotionsPage />} />
          <Route path="/promotions/my/:promotionId/edit" element={<PromotionEditPage />} />
          <Route path="/promotions/my/:promotionId/refund" element={<PromotionRefundPage />} />
        <Route path="/promotions/my/:promotionId" element={<PromotionDetailPage />} />
        <Route path="/promotions/final-submit" element={<PromotionFinalImageSubmissionPage />} />
        <Route path="/promotions/draft-approvals" element={<AdminRoute><PromotionDraftApprovalPage /></AdminRoute>} />
        <Route path="/promotions/admin/final-reviews" element={<AdminRoute><PromotionAdminFinalReviewListPage /></AdminRoute>} />
        <Route path="/promotions/admin/final-reviews/:promotionId" element={<AdminRoute><PromotionAdminFinalReviewPage /></AdminRoute>} />
        <Route path="/promotions/reviews" element={<AdminRoute><PromotionReviewPage /></AdminRoute>} />
        <Route path="/promotions/reviews/:promotionId" element={<AdminRoute><PromotionReviewDecisionPage /></AdminRoute>} />
        <Route path="/promotions/results" element={<PromotionResultsPage />} />
        <Route
          path="/promotions/ai-analysis"
          element={<MenuLinkedPage title="프로모션 AI 분석 결과 보기" description="프로모션 AI 분석 리포트를 준비 중입니다." />}
        />
        <Route path="/meme-emojis/new" element={<MemeEmojiCreatePage />} />
        <Route path="/meme-emojis/caution" element={<MemeEmojiCautionPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AuthenticatedRoute />}>
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/mypage/profile/edit" element={<ProfileEditPage />} />
          <Route path="/mypage/seller/apply" element={<UserSellerApplyPage />} />
          <Route path="/promotions/requester-final-approvals" element={<PromotionRequesterFinalApprovalListPage />} />
          <Route path="/promotions/requester-final-approvals/:promotionId" element={<PromotionRequesterFinalApprovalPage />} />
        </Route>
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/logout" element={<MenuLinkedPage title="로그아웃" description="로그아웃 처리 페이지입니다." />} />
        <Route path="/orders" element={<OrderHubPage />} />
        <Route path="/orders/guide" element={<DomainGuidePage {...domainGuides.order} />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders/products" element={<ProductUserOrdersPage />} />
        <Route path="/orders/products/:orderId/refund" element={<OrderRefundPage />} />
        <Route path="/orders/products/:orderId/cancel" element={<OrderCancelPage />} />
        <Route path="/orders/seller/settlements" element={<SettlementPage />} />
        <Route path="/orders/seller/products" element={<ProductSellerOrdersPage />} />
        <Route path="/orders/seller/reviews" element={<ProductSellerReviewsPage />} />
        <Route
          path="/orders/seller/ai-analysis"
          element={<MenuLinkedPage title="나의 상품 주문 페이지 AI 분석" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route path="/posts" element={<PostHubPage />} />
        <Route path="/posts/guide" element={<DomainGuidePage {...domainGuides.post} />} />
        <Route path="/posts/all" element={<PostsPage />} />
        <Route path="/posts/my" element={<PostUserListPage />} />
        <Route path="/posts/new" element={<PostCreatePage />} />
        <Route path="/posts/memeowhub-guide" element={<MeMeowHubGuidePage />} />
        <Route path="/posts/:postId/image" element={<PostImagePage />} />
        <Route path="/posts/:postId" element={<PostDetailPage />} />
        <Route path="/products" element={<ProductHubPage />} />
        <Route path="/products/guide" element={<DomainGuidePage {...domainGuides.product} />} />
        <Route path="/products/all" element={<ProductsPage />} />
        <Route path="/products/policy-violations" element={<AdminRoute><ProductPolicyViolationPage /></AdminRoute>} />
        <Route path="/products/search" element={<SearchCommerceCatalogPage />} />
        <Route path="/products/goods" element={<ProductsPage mode="product" />} />
        <Route path="/products/emoji-items" element={<ProductsPage mode="emojiItem" />} />
        <Route path="/products/emojis" element={<ProductsPage mode="emoji" />} />
        <Route path="/products/memeemojis" element={<ProductsPage mode="mememoji" />} />
        <Route path="/entitlements/emojis" element={<MyEntitlementPage type="emoji" />} />
        <Route path="/entitlements/meme-emojis" element={<MyEntitlementPage type="meme-emoji" />} />
        <Route path="/emojis/:emojiId" element={<ProductDetailPage resourceType="emoji" />} />
        <Route path="/meme-emojis/:memeEmojiId" element={<ProductDetailPage resourceType="meme-emoji" />} />
        <Route path="/products/categories" element={<CategoryProductsPage />} />
        <Route path="/products/tags" element={<TagProductsPage />} />
        <Route path="/products/my" element={<ProductManagementRoute><MyProductsPage /></ProductManagementRoute>} />
        <Route path="/products/my/:productId/edit" element={<ProductManagementRoute><ProductEditPage /></ProductManagementRoute>} />
        <Route path="/products/drafts/new" element={<ProductManagementRoute><ItemCreateDraftPage /></ProductManagementRoute>} />
        <Route path="/products/reviews" element={<ProductReviewRoute><ProductReviewPage /></ProductReviewRoute>} />
        <Route path="/products/reviews/emojis/:emojiId" element={<ProductReviewRoute><ProductReviewDecisionPage /></ProductReviewRoute>} />
        <Route path="/products/reviews/:productId" element={<ProductReviewRoute><ProductReviewDecisionPage /></ProductReviewRoute>} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/notifications" element={<NotificationPage />} />
        <Route
          path="/coupons"
          element={<MenuLinkedPage title="쿠폰" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route
          path="/reviews"
          element={<MenuLinkedPage title="리뷰" description="아직 미구현된 기능입니다." isNotImplemented />}
        />
        <Route path="/custom-emojis" element={<CustomMemeEmojiHubPage />} />
        <Route path="/custom-emojis/guide" element={<DomainGuidePage {...domainGuides.memeEmoji} />} />
        <Route path="/custom-emojis/analytics" element={<MemeEmojiAnalyticsPage />} />
        <Route path="/custom-emojis/registrations" element={<MemeEmojiRegistrationStatusPage />} />
        <Route path="/custom-emojis/requests" element={<MemeEmojiRequestStatusPage />} />
        <Route path="/custom-emojis/requests/:memeEmojiId/delete" element={<MemeEmojiRequestDeletePage />} />
        <Route path="/custom-emojis/draft-reviews" element={<MemeEmojiReviewListPage stage="draft" reviewer="illustrator" />} />
        <Route path="/custom-emojis/draft-reviews/:reviewId" element={<MemeEmojiReviewPage mode="illustratorDraft" />} />
        <Route path="/custom-emojis/requests/:reviewId/draft-review" element={<MemeEmojiReviewPage mode="illustratorDraft" />} />
        <Route path="/custom-emojis/requests/:reviewId/final-approval" element={<MemeEmojiRequesterFinalApprovalPage />} />
        <Route path="/custom-emojis/requester-final-approvals" element={<MemeEmojiRequestFinalApprovalPage />} />
        <Route path="/custom-emojis/requester-final-approvals/:reviewId" element={<MemeEmojiRequesterFinalApprovalPage />} />
        <Route path="/custom-emojis/admin/draft-reviews/:reviewId" element={<AdminOrIllustratorRoute><MemeEmojiReviewPage mode="adminDraft" /></AdminOrIllustratorRoute>} />
        <Route path="/custom-emojis/final-submissions" element={<MemeEmojiFinalSubmitPage />} />
        <Route path="/custom-emojis/final-submissions/:reviewId" element={<MemeEmojiReviewPage mode="finalSubmit" />} />
        <Route path="/custom-emojis/admin/final-reviews/:reviewId" element={<AdminOrIllustratorRoute><MemeEmojiReviewPage mode="adminFinal" /></AdminOrIllustratorRoute>} />
        <Route path="/custom-emojis/final-reviews" element={<MemeEmojiReviewListPage stage="final" reviewer="owner" />} />
        <Route path="/custom-emojis/final-reviews/:reviewId" element={<MemeEmojiRequesterFinalApprovalPage />} />
        <Route path="/promotions/my/:id/final-submit" element={<PromotionFinalImageSubmitPage />} />
        <Route path="/custom-emojis/my" element={<MyMemeEmojisPage />} />
        <Route path="/custom-emojis/my/:packId" element={<MemeEmojiPackPage />} />
        <Route path="/custom-emojis/my/:packId/refund" element={<MemeEmojiRefundPage />} />
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <CustomerSupportWidget />
      </BrowserRouter>
    </AuthProvider>
  );
}
