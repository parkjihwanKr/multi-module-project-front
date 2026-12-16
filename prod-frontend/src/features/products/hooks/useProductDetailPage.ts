import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import type { OwnedReactionResource } from "../../../components/CommentReactionThread";
import { guestSession } from "../../auth/api/authSession";
import { useAuth } from "../../auth/hooks/useAuth";
import { addCartItem, toCartItemType } from "../../cart/api/addCartItem";
import { deleteCartItems } from "../../cart/api/deleteCartItems";
import { getActiveCartSummaryPage } from "../../cart/api/getActiveCartSummaryPage";
import { createComment, createReply, deleteComment, deleteReply, patchComment, patchReply } from "../../posts/api/comments";
import { createReaction, deleteReaction } from "../../posts/api/reactionActions";
import {
  getProductReviewComments,
  getProductReviewReplies,
  type CommentPage,
  type ProductComment,
  type ProductReply,
} from "../api/comments";
import { getEmojiLikeProductDetail, getProductDetail, prepareMockTossPayment, type ProductDetail } from "../api/productDetails";
import {
  getProductCommentTopReactions,
  getProductReviewTopReactions,
  type ProductReactionSummary,
} from "../api/reactions";
import type { ReviewPanel } from "../components/ProductReviews";

export function useProductDetailPage(resourceType: "product" | "emoji" | "meme-emoji" = "product") {
  const { productId, emojiId, memeEmojiId } = useParams();
  const resourceId = resourceType === "emoji" ? emojiId : resourceType === "meme-emoji" ? memeEmojiId : productId;
  const { authStatus, authorize } = useAuth();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [openReviewPanel, setOpenReviewPanel] = useState<ReviewPanel | null>(null);
  const [commentsByReview, setCommentsByReview] = useState<Record<string, CommentPage<ProductComment>>>({});
  const [repliesByComment, setRepliesByComment] = useState<Record<string, CommentPage<ProductReply>>>({});
  const [reactionsByReview, setReactionsByReview] = useState<Record<string, ProductReactionSummary[]>>({});
  const [myReactionIdsByTarget, setMyReactionIdsByTarget] = useState<Record<string, string | undefined>>({});
  const [openReplyCommentId, setOpenReplyCommentId] = useState<string | null>(null);
  const [openInlineReactionId, setOpenInlineReactionId] = useState<string | null>(null);
  const [cartItemIds, setCartItemIds] = useState<string[]>([]);
  const [hasCheckedCart, setHasCheckedCart] = useState(false);
  const [isCartToggling, setIsCartToggling] = useState(false);

  useEffect(() => {
    if (authStatus === "checking") {
      return;
    }

    setIsLoading(true);
    const detailRequest = resourceType === "product"
      ? getProductDetail(resourceId)
      : getEmojiLikeProductDetail(resourceType, resourceId);

    void detailRequest
      .then((nextProduct) => {
        setProduct(nextProduct);
        setQuantity(1);
        setCartItemIds([]);
        setHasCheckedCart(false);
        setMyReactionIdsByTarget({});
      })
      .catch(() => setProduct(null))
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, resourceId, resourceType]);

  const totalPrice = useMemo(() => (product ? product.price * quantity : 0), [product, quantity]);

  const requestMockTossPayment = async () => {
    if (!product) return;

    const preparedOrder = await prepareMockTossPayment(product, quantity);
    const tossPaymentsFactory = (window as unknown as { TossPayments?: (clientKey: string) => any }).TossPayments;
    const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY || "test_ck_mock_memeowhub";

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
        // Mock checkout falls back to an inline status message when the payment widget is unavailable.
      }
    }

    setPaymentMessage(`${preparedOrder.orderName} 모의 결제가 준비되었습니다. 결제 금액 ${preparedOrder.amount.toLocaleString("ko-KR")}원`);
  };

  const handleToggleCart = async () => {
    if (!product || authStatus === "checking" || isCartToggling) return;

    setIsCartToggling(true);
    try {
      const existingIds = authStatus === "authenticated"
        ? (await getActiveCartSummaryPage())
            .filter((item) => item.productId === product.id && item.option === toCartItemType(product.kind))
            .map((item) => item.id)
        : [];
      setHasCheckedCart(true);
      if (existingIds.length) {
        await deleteCartItems(existingIds);
        setCartItemIds([]);
        return;
      }

      const item = await addCartItem(product);
      setCartItemIds([item.id]);
    } catch {
      // API 오류는 공통 오류 모달에서 표시합니다.
    } finally {
      setIsCartToggling(false);
    }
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

  const handleCreateComment = async (reviewId: string, content: string) => {
    const response = await createComment(reviewId, content);
    const nextComment: ProductComment = {
      id: response.id ?? `${reviewId}-comment-${Date.now()}`,
      nickname: getSessionNickname(),
      content,
      replyCount: 0,
    };

    setCommentsByReview((current) => {
      const currentPage = current[reviewId] ?? { hasNext: false, items: [], page: 0 };
      return {
        ...current,
        [reviewId]: {
          ...currentPage,
          items: [...currentPage.items, nextComment],
        },
      };
    });
    setOpenReviewPanel({ reviewId, type: "comments" });
  };

  const handleCreateReply = async (commentId: string, content: string) => {
    const response = await createReply(commentId, content);
    const nextReply: ProductReply = {
      id: response.id ?? `${commentId}-reply-${Date.now()}`,
      nickname: getSessionNickname(),
      content,
      createdAt: new Date().toISOString(),
      replyCount: 0,
    };

    setRepliesByComment((current) => {
      const currentPage = current[commentId] ?? { hasNext: false, items: [], page: 0 };
      return {
        ...current,
        [commentId]: {
          ...currentPage,
          items: [...currentPage.items, nextReply],
        },
      };
    });
    setOpenReplyCommentId(commentId);
  };

  const handleEditComment = async (commentId: string, content: string) => {
    const previous = commentsByReview;
    setCommentsByReview((current) => updateCommentContentByReview(current, commentId, content));
    try {
      await patchComment(commentId, content);
    } catch {
      setCommentsByReview(previous);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const previousComments = commentsByReview;
    const previousReplies = repliesByComment;
    setCommentsByReview((current) => removeCommentByReview(current, commentId));
    setRepliesByComment((current) => {
      const { [commentId]: _removed, ...next } = current;
      return next;
    });
    if (openReplyCommentId === commentId) setOpenReplyCommentId(null);

    try {
      await deleteComment(commentId);
    } catch {
      setCommentsByReview(previousComments);
      setRepliesByComment(previousReplies);
    }
  };

  const handleEditReply = async (commentId: string, replyId: string, content: string) => {
    const previous = repliesByComment;
    setRepliesByComment((current) => updateReplyContent(current, commentId, replyId, content));
    try {
      await patchReply(commentId, replyId, content);
    } catch {
      setRepliesByComment(previous);
    }
  };

  const handleDeleteReply = async (commentId: string, replyId: string) => {
    const previousReplies = repliesByComment;
    const previousComments = commentsByReview;
    setRepliesByComment((current) => removeReply(current, commentId, replyId));
    setCommentsByReview((current) => decrementReplyCount(current, commentId));

    try {
      await deleteReply(commentId, replyId);
    } catch {
      setRepliesByComment(previousReplies);
      setCommentsByReview(previousComments);
    }
  };

  const handleCreateReaction = async (targetId: string, targetType: "COMMENT" | "REVIEW") => {
    await createReaction({ emojiId: "emoji-1", targetId, targetType });
    setReactionsByReview((current) => ({
      ...current,
      [targetId]: incrementReaction(current[targetId], { id: "emoji-1", label: "좋아요", symbol: "👍", type: "emoji" }),
    }));
  };

  const handleToggleCommentReaction = async (targetId: string, resource: OwnedReactionResource) => {
    const existingReactionId = myReactionIdsByTarget[targetId];

    if (existingReactionId) {
      await deleteReaction(existingReactionId);
      setMyReactionIdsByTarget((current) => ({ ...current, [targetId]: undefined }));
      setReactionsByReview((current) => ({
        ...current,
        [targetId]: decrementReaction(current[targetId], resource.symbol),
      }));
      return;
    }

    const response = await createReaction({
      ...(resource.type === "emoji" ? { emojiId: resource.id } : { memeEmojiId: resource.id }),
      targetId,
      targetType: "COMMENT",
    });
    setMyReactionIdsByTarget((current) => ({ ...current, [targetId]: response.id }));
    setReactionsByReview((current) => ({
      ...current,
      [targetId]: incrementReaction(current[targetId], resource),
    }));
  };

  return {
    isCartAdded: cartItemIds.length > 0,
    isCartStatusKnown: hasCheckedCart || authStatus === "guest",
    isCartToggling: isCartToggling || authStatus === "checking",
    commentsByReview,
    isLoading,
    isPaymentOpen,
    myReactionIdsByTarget,
    openInlineReactionId,
    openReplyCommentId,
    openReviewPanel,
    paymentMessage,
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
    handleToggleCommentReaction,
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

function getSessionNickname() {
  return guestSession.nickname ?? guestSession.username;
}

function updateCommentContentByReview(
  pages: Record<string, CommentPage<ProductComment>>,
  commentId: string,
  content: string,
) {
  return Object.fromEntries(
    Object.entries(pages).map(([reviewId, page]) => [
      reviewId,
      {
        ...page,
        items: page.items.map((comment) => (comment.id === commentId ? { ...comment, content } : comment)),
      },
    ]),
  );
}

function removeCommentByReview(pages: Record<string, CommentPage<ProductComment>>, commentId: string) {
  return Object.fromEntries(
    Object.entries(pages).map(([reviewId, page]) => [
      reviewId,
      {
        ...page,
        items: page.items.filter((comment) => comment.id !== commentId),
      },
    ]),
  );
}

function updateReplyContent(
  pages: Record<string, CommentPage<ProductReply>>,
  commentId: string,
  replyId: string,
  content: string,
) {
  const page = pages[commentId];
  if (!page) return pages;

  return {
    ...pages,
    [commentId]: {
      ...page,
      items: page.items.map((reply) => (reply.id === replyId ? { ...reply, content } : reply)),
    },
  };
}

function removeReply(pages: Record<string, CommentPage<ProductReply>>, commentId: string, replyId: string) {
  const page = pages[commentId];
  if (!page) return pages;

  return {
    ...pages,
    [commentId]: {
      ...page,
      items: page.items.filter((reply) => reply.id !== replyId),
    },
  };
}

function decrementReplyCount(pages: Record<string, CommentPage<ProductComment>>, commentId: string) {
  return Object.fromEntries(
    Object.entries(pages).map(([reviewId, page]) => [
      reviewId,
      {
        ...page,
        items: page.items.map((comment) =>
          comment.id === commentId ? { ...comment, replyCount: Math.max(0, comment.replyCount - 1) } : comment,
        ),
      },
    ]),
  );
}

function incrementReaction(items: ProductReactionSummary[] = [], resource: OwnedReactionResource): ProductReactionSummary[] {
  const emoji = resource.symbol;
  const hasReaction = items.some((reaction) => reaction.emoji === emoji);
  if (hasReaction) {
    return items.map((reaction) => (reaction.emoji === emoji ? { ...reaction, count: reaction.count + 1 } : reaction));
  }

  return [{ emoji, count: 1 }, ...items];
}

function decrementReaction(items: ProductReactionSummary[] = [], emoji: string): ProductReactionSummary[] {
  return items
    .map((reaction) => (reaction.emoji === emoji ? { ...reaction, count: Math.max(0, reaction.count - 1) } : reaction))
    .filter((reaction) => reaction.count > 0);
}
