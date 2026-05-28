import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { addCartItem } from "../cart/api/addCartItem";
import {
  getProductReviewComments,
  getProductReviewReplies,
  type CommentPage,
  type ProductComment,
  type ProductReply,
} from "../products/api/comments";
import { getProductDetail, prepareMockTossPayment, type ProductDetail } from "../products/api/productDetails";
import {
  getProductCommentTopReactions,
  getProductReviewTopReactions,
  type ProductReactionSummary,
} from "../products/api/reactions";
import type { ReviewPanel } from "../products/components/ProductReviews";

export function useProductDetailPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [openReviewPanel, setOpenReviewPanel] = useState<ReviewPanel | null>(null);
  const [commentsByReview, setCommentsByReview] = useState<Record<string, CommentPage<ProductComment>>>({});
  const [repliesByComment, setRepliesByComment] = useState<Record<string, CommentPage<ProductReply>>>({});
  const [reactionsByReview, setReactionsByReview] = useState<Record<string, ProductReactionSummary[]>>({});
  const [openReplyCommentId, setOpenReplyCommentId] = useState<string | null>(null);
  const [openInlineReactionId, setOpenInlineReactionId] = useState<string | null>(null);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    setIsLoading(true);
    void getProductDetail(productId).then((nextProduct) => {
      setProduct(nextProduct);
      setIsLoading(false);
      setQuantity(1);
    });
  }, [productId]);

  const totalPrice = useMemo(() => (product ? product.price * quantity : 0), [product, quantity]);

  const requestMockTossPayment = async () => {
    if (!product) {
      return;
    }

    const preparedOrder = await prepareMockTossPayment(product, quantity);
    const tossPaymentsFactory = (window as unknown as { TossPayments?: (clientKey: string) => any }).TossPayments;
    const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY || "test_ck_mock_memecommerce";

    if (typeof tossPaymentsFactory === "function") {
      try {
        const tossPayments = tossPaymentsFactory(clientKey);
        await tossPayments.requestPayment("카드", {
          amount: preparedOrder.amount,
          orderId: preparedOrder.orderId,
          orderName: preparedOrder.orderName,
          customerName: preparedOrder.customerName,
          successUrl: `${window.location.origin}/products/${product.id}?mockPayment=success`,
          failUrl: `${window.location.origin}/products/${product.id}?mockPayment=fail`,
        });
        return;
      } catch {
        // 모의 결제 화면에서는 실제 결제창 실패도 성공 안내로 대체합니다.
      }
    }

    setPaymentMessage(`${preparedOrder.orderName} 모의 결제가 준비되었습니다. 결제 금액 ${preparedOrder.amount.toLocaleString("ko-KR")}원`);
  };

  const handleAddCart = async () => {
    if (!product) {
      return;
    }

    await addCartItem(product);
    setCartMessage(`${product.title} ${quantity}개가 장바구니에 담겼습니다.`);
  };

  const loadComments = async (reviewId: string, page = 0) => {
    const response = await getProductReviewComments(reviewId, page);
    setCommentsByReview((current) => ({
      ...current,
      [reviewId]:
        page === 0
          ? response
          : {
              ...response,
              items: [...(current[reviewId]?.items ?? []), ...response.items],
            },
    }));
  };

  const loadReplies = async (commentId: string, page = 0) => {
    const response = await getProductReviewReplies(commentId, page);
    setRepliesByComment((current) => ({
      ...current,
      [commentId]:
        page === 0
          ? response
          : {
              ...response,
              items: [...(current[commentId]?.items ?? []), ...response.items],
            },
    }));
  };

  const handleToggleComments = async (reviewId: string) => {
    const isOpen = openReviewPanel?.reviewId === reviewId && openReviewPanel.type === "comments";
    setOpenReviewPanel(isOpen ? null : { reviewId, type: "comments" });

    if (!isOpen && !commentsByReview[reviewId]) {
      await loadComments(reviewId);
    }
  };

  const handleToggleReactions = async (reviewId: string) => {
    const isOpen = openReviewPanel?.reviewId === reviewId && openReviewPanel.type === "reactions";
    setOpenReviewPanel(isOpen ? null : { reviewId, type: "reactions" });

    if (!isOpen && !reactionsByReview[reviewId]) {
      const response = await getProductReviewTopReactions(reviewId);
      setReactionsByReview((current) => ({ ...current, [reviewId]: response }));
    }
  };

  const handleToggleReplies = async (commentId: string) => {
    const isOpen = openReplyCommentId === commentId;
    setOpenReplyCommentId(isOpen ? null : commentId);

    if (!isOpen && !repliesByComment[commentId]) {
      await loadReplies(commentId);
    }
  };

  const handleToggleInlineReactions = async (targetId: string) => {
    const isOpen = openInlineReactionId === targetId;
    setOpenInlineReactionId(isOpen ? null : targetId);

    if (!isOpen && !reactionsByReview[targetId]) {
      const response = await getProductCommentTopReactions(targetId);
      setReactionsByReview((current) => ({ ...current, [targetId]: response }));
    }
  };

  return {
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
  };
}
