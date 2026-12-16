import { useEffect, useState } from "react";
import {Link, useNavigate} from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import ProductDetails from "../components/ProductDetails";
import ProductImage from "../components/ProductImage";
import ProductOrder from "../components/ProductOrder";
import ProductSellerInfo from "../components/ProductSellerInfo";
import {useProductDetailPage} from "../hooks/useProductDetailPage";
import ProductBenefitSection from "../components/ProductBenefitSection";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { getProductDetail } from "../api/productDetails";

import { initialProductOptions, productSelectionError, selectedProductStock } from "../utils/productPurchaseOptions";

type Props = { resourceType?: "product" | "emoji" | "meme-emoji" };

export default function ProductDetailPage({ resourceType = "product" }: Props) {
  const navigate = useNavigate();
  const {
    commentsByReview,
    isCartAdded,
    isCartStatusKnown,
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
  } = useProductDetailPage(resourceType);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [isCheckingStock, setIsCheckingStock] = useState(false);
  useEffect(() => {
    const options = product ? initialProductOptions(product) : { color: "", size: "" };
    setSelectedColor(options.color);
    setSelectedSize(options.size);
  }, [product]);
  const availableQty = product ? selectedProductStock(product, selectedColor, selectedSize) : undefined;
  const selectionError = product ? productSelectionError(product, selectedColor, selectedSize, quantity) : "";
  const changeQuantity = (value: number) => {
    const max = resourceType === "product" ? availableQty : 1;
    if (!Number.isSafeInteger(value) || value < 1 || (max !== undefined && value > max)) {
      showStandardResponseError({ status: 400, code: "VALID-ERROR", message: max !== undefined && value > max
        ? `선택한 옵션은 최대 ${max}개까지 주문할 수 있습니다.` : "주문 수량은 1 이상의 정수로 입력해 주세요." });
      return;
    }
    setQuantity(Math.max(1, Math.min(Math.floor(value) || 1, max === undefined ? Number.MAX_SAFE_INTEGER : Math.max(1, max))));
  };
  const changeOptions = (color: string, size: string) => {
    setSelectedColor(color);
    setSelectedSize(size);
    const stock = product ? selectedProductStock(product, color, size) : undefined;
    if (stock !== undefined) setQuantity(Math.max(1, Math.min(quantity, stock)));
  };
  const openCheckout = async () => {
    if (!product || isCheckingStock) return;
    if (selectionError) {
      showStandardResponseError({ status: 400, code: "VALID-ERROR", message: selectionError });
      return;
    }
    if (resourceType === "product") {
      setIsCheckingStock(true);
      try {
        const latest = await getProductDetail(product.id);
        const error = latest ? productSelectionError(latest, selectedColor, selectedSize, quantity) : "상품 재고를 확인할 수 없습니다.";
        if (error || latest?.status !== "ON_SALE") {
          showStandardResponseError({ status: 400, code: "VALID-ERROR", message: error || "현재 구매할 수 없는 상품입니다." });
          return;
        }
      } catch {
        showStandardResponseError({ status: 500, code: null, message: "상품 재고를 확인하지 못했습니다. 다시 시도해 주세요." });
        return;
      } finally {
        setIsCheckingStock(false);
      }
    }
    const params = new URLSearchParams({ productId: product.id, targetType: toCatalogTargetType(resourceType), quantity: String(quantity) });
    if (resourceType === "product") {
      if (selectedColor) params.set("color", selectedColor);
      if (selectedSize) params.set("size", selectedSize);
    }
    navigate(`/checkout?${params.toString()}`);
  };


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
                isCartStatusKnown={isCartStatusKnown}
                isCartToggling={isCartToggling}
                onToggleCart={() => void handleToggleCart()}
              />
              <ProductOrder
                product={product}
                quantity={quantity}
                totalPrice={totalPrice}
                onQuantityChange={changeQuantity}
                selectedColor={selectedColor}
                selectedSize={selectedSize}
                onOptionsChange={changeOptions}
                availableQty={resourceType === "product" ? availableQty : 1}
                selectionError={selectionError}
                onToggleCart={() => void handleToggleCart()}
                isCartAdded={isCartAdded}
                isCartStatusKnown={isCartStatusKnown}
                isCartToggling={isCartToggling}
                onOpenPayment={() => void openCheckout()}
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
                catalogType={resourceType}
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

function toCatalogTargetType(resourceType: Props["resourceType"]) {
  if (resourceType === "emoji") return "EMOJI";
  if (resourceType === "meme-emoji") return "MEME_EMOJI";
  return "PRODUCT";
}
