import { Link, useNavigate } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import benefitSafeIcon from "../../../asset/icon/products/benefit-safe.svg";
import benefitShippingIcon from "../../../asset/icon/products/benefit-shipping.svg";
import benefitTodayIcon from "../../../asset/icon/products/benefit-today.svg";
import ProductDetails from "../components/ProductDetails";
import ProductImage from "../components/ProductImage";
import ProductOrder from "../components/ProductOrder";
import ProductSellerInfo from "../components/ProductSellerInfo";
import { useProductDetailPage } from "../hooks/useProductDetailPage";
import ProductBenefitSection from "../components/ProductBenefitSection";

export default function ProductDetailPage() {
  const navigate = useNavigate();
  const {
    commentsByReview,
    isCartAdded,
    isCartToggling,
    isLoading,
    openInlineReactionId,
    openReplyCommentId,
    openReviewPanel,
    myReactionIdsByTarget,
    product,
    quantity,
    reactionsByReview,
    repliesByComment,
    totalPrice,
    handleCreateComment,
    handleCreateReaction,
    handleCreateReply,
    handleDeleteComment,
    handleDeleteReply,
    handleEditComment,
    handleEditReply,
    handleToggleCart,
    handleToggleComments,
    handleToggleInlineReactions,
    handleToggleReactions,
    handleToggleCommentReaction,
    handleToggleReplies,
    loadComments,
    loadReplies,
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
              <ProductImage
                product={product}
                isCartAdded={isCartAdded}
                isCartToggling={isCartToggling}
                onToggleCart={() => void handleToggleCart()}
              />
              <ProductOrder
                product={product}
                quantity={quantity}
                totalPrice={totalPrice}
                onQuantityChange={setQuantity}
                onToggleCart={() => void handleToggleCart()}
                onOpenPayment={() => navigate(`/checkout?productId=${product.id}&quantity=${quantity}`)}
              />
            </div>
            <ProductBenefitSection />
            <section className="product-seller-block" aria-labelledby="product-seller-title">
              <h2 id="product-seller-title">판매자 정보</h2>
              <ProductSellerInfo seller={product.seller} />
            </section>
            <div className="product-detail-content">
              <ProductDetails
                product={product}
                openReviewPanel={openReviewPanel}
                commentsByReview={commentsByReview}
                repliesByComment={repliesByComment}
                reactionsByReview={reactionsByReview}
                openReplyCommentId={openReplyCommentId}
                openInlineReactionId={openInlineReactionId}
                myReactionIdsByTarget={myReactionIdsByTarget}
                onToggleComments={(reviewId) => void handleToggleComments(reviewId)}
                onToggleReviewReactions={(reviewId) => void handleToggleReactions(reviewId)}
                onToggleReplies={(commentId) => void handleToggleReplies(commentId)}
                onToggleInlineReactions={(targetId) => void handleToggleInlineReactions(targetId)}
                onLoadMoreComments={(reviewId, page) => void loadComments(reviewId, page)}
                onLoadMoreReplies={(commentId, page) => void loadReplies(commentId, page)}
                onCloseComments={() => setOpenReviewPanel(null)}
                onCreateComment={(reviewId, content) => void handleCreateComment(reviewId, content)}
                onCreateReaction={(targetId, targetType) => void handleCreateReaction(targetId, targetType)}
                onToggleCommentReaction={(targetId, resource) => void handleToggleCommentReaction(targetId, resource)}
                onCreateReply={(commentId, content) => void handleCreateReply(commentId, content)}
                onEditComment={(commentId, content) => void handleEditComment(commentId, content)}
                onDeleteComment={(commentId) => void handleDeleteComment(commentId)}
                onEditReply={(commentId, replyId, content) => void handleEditReply(commentId, replyId, content)}
                onDeleteReply={(commentId, replyId) => void handleDeleteReply(commentId, replyId)}
              />
            </div>
          </>
        ) : null}
      </section>
    </SiteLayout>
  );
}
