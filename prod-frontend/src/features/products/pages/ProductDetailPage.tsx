import { Link } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import SiteLayout from "../../../components/SiteLayout";
import HeaderModal from "../../../components/header/HeaderModal";
import ProductDetails from "../components/ProductDetails";
import ProductImage from "../components/ProductImage";
import ProductOrder from "../components/ProductOrder";
import ProductReviews from "../components/ProductReviews";
import ProductSellerInfo from "../components/ProductSellerInfo";
import { paymentProviders } from "../constants/paymentProviders";
import { useProductDetailPage } from "../hooks/useProductDetailPage";

export default function ProductDetailPage() {
  const {
    cartMessage,
    commentsByReview,
    isLoading,
    isPaymentOpen,
    openInlineReactionId,
    openReplyCommentId,
    openReviewPanel,
    paymentMessage,
    product,
    quantity,
    reactionsByReview,
    repliesByComment,
    totalPrice,
    handleAddCart,
    handleToggleComments,
    handleToggleInlineReactions,
    handleToggleReactions,
    handleToggleReplies,
    loadComments,
    loadReplies,
    requestMockTossPayment,
    setIsPaymentOpen,
    setOpenReviewPanel,
    setQuantity,
  } = useProductDetailPage();

  return (
    <SiteLayout>
      <section className="product-detail-page" aria-labelledby="product-detail-title">
        {isLoading ? <p className="product-detail-empty">상품 정보를 불러오고 있습니다.</p> : null}
        {!isLoading && !product ? (
          <div className="product-detail-empty">
            <p>상품을 찾을 수 없습니다.</p>
            <Link to="/products">상품 목록으로 이동</Link>
          </div>
        ) : null}
        {product ? (
          <>
            <div className="product-detail-hero">
              <ProductImage product={product} />
              <ProductOrder
                product={product}
                quantity={quantity}
                totalPrice={totalPrice}
                cartMessage={cartMessage}
                onQuantityChange={setQuantity}
                onAddCart={() => void handleAddCart()}
                onOpenPayment={() => setIsPaymentOpen(true)}
              />
            </div>
            <section className="product-seller-block" aria-labelledby="product-seller-title">
              <h2 id="product-seller-title">판매자 정보</h2>
              <ProductSellerInfo seller={product.seller} />
            </section>
            <div className="product-detail-content">
              <ProductDetails product={product} />
              <ProductReviews
                product={product}
                openReviewPanel={openReviewPanel}
                commentsByReview={commentsByReview}
                repliesByComment={repliesByComment}
                reactionsByReview={reactionsByReview}
                openReplyCommentId={openReplyCommentId}
                openInlineReactionId={openInlineReactionId}
                onToggleComments={(reviewId) => void handleToggleComments(reviewId)}
                onToggleReviewReactions={(reviewId) => void handleToggleReactions(reviewId)}
                onToggleReplies={(commentId) => void handleToggleReplies(commentId)}
                onToggleInlineReactions={(targetId) => void handleToggleInlineReactions(targetId)}
                onLoadMoreComments={(reviewId, page) => void loadComments(reviewId, page)}
                onLoadMoreReplies={(commentId, page) => void loadReplies(commentId, page)}
                onCloseComments={() => setOpenReviewPanel(null)}
              />
            </div>
          </>
        ) : null}
        {isPaymentOpen && product ? (
          <HeaderModal labelledBy="payment-provider-title" onClose={() => setIsPaymentOpen(false)}>
            <header className="header-modal-header">
              <h2 id="payment-provider-title">결제수단 선택</h2>
              <button type="button" aria-label="결제수단 선택 모달 닫기" onClick={() => setIsPaymentOpen(false)}>
                <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
              </button>
            </header>
            <div className="payment-provider-grid">
              {paymentProviders.map((provider) => (
                <button
                  type="button"
                  key={provider.id}
                  disabled={provider.disabled}
                  onClick={() => {
                    if (provider.id === "TOSS") {
                      void requestMockTossPayment();
                    }
                  }}
                >
                  <img src={provider.icon} alt="" aria-hidden="true" />
                  <span>{provider.label}</span>
                  {provider.disabled ? <small>준비중</small> : <small>모의 결제</small>}
                </button>
              ))}
            </div>
            {paymentMessage ? <p className="payment-mock-message">{paymentMessage}</p> : null}
          </HeaderModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}
