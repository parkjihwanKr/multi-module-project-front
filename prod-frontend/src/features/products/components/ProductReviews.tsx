import { useState } from "react";
import commentIcon from "../../../asset/icon/comments/comment.svg";
import menuDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import emojiIcon from "../../../asset/icon/reactions/emoji.svg";
import reactionIcon from "../../../asset/icon/reactions/reaction.svg";
import ActionDropdown from "../../../components/ActionDropdown";
import HeaderModal from "../../../components/header/HeaderModal";
import sellerUserIcon from "../../../asset/icon/products/seller-user.svg";
import typeTagIcon from "../../../asset/icon/products/type-tag.svg";
import registeredCalendarIcon from "../../../asset/icon/products/registered-calendar.svg";
import mascot01 from "../../../asset/mascots/mascot-cat-01.png";
import mascot02 from "../../../asset/mascots/mascot-cat-02.png";
import mascot03 from "../../../asset/mascots/mascot-cat-03.png";
import mascot04 from "../../../asset/mascots/mascot-cat-04.png";
import mascot05 from "../../../asset/mascots/mascot-cat-05.png";
import mascot06 from "../../../asset/mascots/mascot-cat-06.png";
import mascot07 from "../../../asset/mascots/mascot-cat-07.png";
import mascot08 from "../../../asset/mascots/mascot-cat-08.png";
import mascot09 from "../../../asset/mascots/mascot-cat-09.png";
import mascot10 from "../../../asset/mascots/mascot-cat-10.png";
import CommentReactionThread, {
  type CommentThreadItem,
  type CommentThreadPage,
  type CommentThreadReaction,
  type CommentThreadReply,
  type OwnedReactionResource,
} from "../../../components/CommentReactionThread";
import type { CommentPage, ProductComment, ProductReply } from "../api/comments";
import type { ProductDetail } from "../api/productDetails";
import type { ProductReactionSummary } from "../api/reactions";

export type ReviewPanel = { reviewId: string; type: "comments" | "reactions" };

type ProductReviewsProps = {
  product: ProductDetail;
  openReviewPanel: ReviewPanel | null;
  commentsByReview: Record<string, CommentPage<ProductComment>>;
  repliesByComment: Record<string, CommentPage<ProductReply>>;
  reactionsByReview: Record<string, ProductReactionSummary[]>;
  openReplyCommentId: string | null;
  openInlineReactionId: string | null;
  myReactionIdsByTarget: Record<string, string | undefined>;
  onToggleComments: (reviewId: string) => void;
  onToggleReviewReactions: (reviewId: string) => void;
  onToggleReplies: (commentId: string) => void;
  onToggleInlineReactions: (targetId: string) => void;
  onLoadMoreComments: (reviewId: string, page: number) => void;
  onLoadMoreReplies: (commentId: string, page: number) => void;
  onCloseComments: () => void;
  onCreateComment: (reviewId: string, content: string) => void;
  onCreateReaction: (targetId: string, targetType: "COMMENT" | "REVIEW") => void;
  onToggleCommentReaction: (targetId: string, resource: OwnedReactionResource) => void;
  onCreateReply: (commentId: string, content: string) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  onEditReply: (commentId: string, replyId: string, content: string) => void;
  onDeleteReply: (commentId: string, replyId: string) => void;
};

export default function ProductReviews({
  product,
  openReviewPanel,
  commentsByReview,
  repliesByComment,
  reactionsByReview,
  openReplyCommentId,
  openInlineReactionId,
  myReactionIdsByTarget,
  onToggleComments,
  onToggleReviewReactions,
  onToggleReplies,
  onToggleInlineReactions,
  onLoadMoreComments,
  onLoadMoreReplies,
  onCloseComments,
  onCreateComment,
  onCreateReaction,
  onToggleCommentReaction,
  onCreateReply,
  onEditComment,
  onDeleteComment,
  onEditReply,
  onDeleteReply,
}: ProductReviewsProps) {
  const [commentComposerReviewId, setCommentComposerReviewId] = useState<string | null>(null);
  const [openActionMenuReviewId, setOpenActionMenuReviewId] = useState<string | null>(null);
  const [openReviewReactionPickerId, setOpenReviewReactionPickerId] = useState<string | null>(null);
  const [threadDropdownResetKey, setThreadDropdownResetKey] = useState(0);
  const [commentFocusKey, setCommentFocusKey] = useState(0);
  const [isEmptyReplyModalOpen, setIsEmptyReplyModalOpen] = useState(false);

  return (
    <section className="product-review-section" id="product-reviews">
      <ul className="product-review-list">
        {product.reviews.map((review, index) => {
          const commentPage = toThreadCommentPage(commentsByReview[review.id], reactionsByReview);
          const reactionItems = reactionsByReview[review.id] ?? [];
          const isCommentOpen = openReviewPanel?.reviewId === review.id && openReviewPanel.type === "comments";
          const isReactionPickerOpen = openReviewReactionPickerId === review.id;

          const openComments = (withComposer: boolean) => {
            setThreadDropdownResetKey((current) => current + 1);
            if (isCommentOpen && !withComposer) {
              setCommentComposerReviewId(null);
              setOpenActionMenuReviewId(null);
              setOpenReviewReactionPickerId(null);
              onToggleComments(review.id);
              return;
            }
            if (!withComposer && review.commentCount <= 0) {
              setOpenActionMenuReviewId(null);
              setIsEmptyReplyModalOpen(true);
              return;
            }
            setCommentComposerReviewId(withComposer ? review.id : null);
            if (withComposer) setCommentFocusKey((current) => current + 1);
            setOpenActionMenuReviewId(null);
            setOpenReviewReactionPickerId(null);
            if (!isCommentOpen) onToggleComments(review.id);
          };

          const openReactions = () => {
            setOpenActionMenuReviewId(null);
            setOpenReviewReactionPickerId(null);
            onToggleReviewReactions(review.id);
          };

          return (
            <li className={`product-review-card${index === 0 ? " is-best" : ""}`} key={review.id}>
              {index === 0 ? (
                <span className="product-review-ribbon" aria-label="베스트 댓글">
                  <span aria-hidden="true">♛</span>
                  베스트 댓글
                </span>
              ) : null}
              <div className={`product-review-menu${openActionMenuReviewId === review.id ? " is-open" : ""}`}>
                <button
                  className={`product-review-menu-button${openActionMenuReviewId === review.id ? " is-open" : ""}`}
                  type="button"
                  aria-expanded={openActionMenuReviewId === review.id}
                  aria-label="댓글 메뉴"
                  onClick={() => {
                    setOpenActionMenuReviewId((current) => (current === review.id ? null : review.id));
                    setOpenReviewReactionPickerId(null);
                    setThreadDropdownResetKey((current) => current + 1);
                  }}
                >
                  <img src={menuDotsIcon} alt="" aria-hidden="true" />
                </button>
                {openActionMenuReviewId === review.id ? (
                  <ActionDropdown
                    items={[
                      { icon: commentIcon, key: "toggle-comments", label: isCommentOpen ? "답글 접기" : "답글 보기", onClick: () => openComments(false) },
                      { icon: commentIcon, key: "write-comment", label: "댓글 작성", onClick: () => openComments(true) },
                      { icon: reactionIcon, key: "view-reactions", label: "리액션 보기", onClick: openReactions },
                      {
                        icon: emojiIcon,
                        key: "write-reaction",
                        label: "리액션 달기",
                        onClick: () => {
                          setThreadDropdownResetKey((current) => current + 1);
                          setOpenReviewReactionPickerId((current) => (current === review.id ? null : review.id));
                        },
                      },
                    ]}
                  >
                    {isReactionPickerOpen ? (
                      <ReviewReactionPicker
                        onSelect={() => {
                          onCreateReaction(review.id, "REVIEW");
                          setOpenActionMenuReviewId(null);
                          setOpenReviewReactionPickerId(null);
                        }}
                      />
                    ) : null}
                  </ActionDropdown>
                ) : null}
              </div>
              <div className="product-review-card-grid">
                <div className="product-review-identity">
                  <span className="product-review-avatar" aria-hidden="true">
                    <img src={reviewAvatarIcons[index % reviewAvatarIcons.length]} alt="" />
                  </span>
                  <div className="product-review-meta">
                    <strong title={review.author}>{review.author}</strong>
                    <time dateTime="2026-05-20">{formatReviewDate(index)}</time>
                  </div>
                </div>
                <p className="product-review-content">{review.content}</p>
                <div className="product-review-actions" aria-label="댓글 요약">
                  <button type="button" onClick={() => openComments(false)}>
                    <img src={commentIcon} alt="" aria-hidden="true" />
                    <span>{review.commentCount}</span>
                  </button>
                  <button type="button" onClick={openReactions}>
                    <img src={reactionIcon} alt="" aria-hidden="true" />
                    <span>{review.reactionCount}</span>
                  </button>
                </div>
              </div>

              <CommentReactionThread
                allowNestedReplies={false}
                commentPlaceholder="댓글을 입력하세요"
                commentFocusKey={commentFocusKey}
                comments={commentPage}
                dropdownResetKey={threadDropdownResetKey}
                isCommentsOpen={isCommentOpen}
                myReactionIdsByTarget={myReactionIdsByTarget}
                openReactionId={openInlineReactionId}
                openReplyCommentId={openReplyCommentId}
                reactionsByTarget={toThreadReactions(reactionsByReview)}
                repliesByComment={{}}
                showCommentForm={commentComposerReviewId === review.id}
                onCloseComments={onCloseComments}
                onCreateComment={(content) => onCreateComment(review.id, content)}
                onCreateReply={onCreateReply}
                onEditComment={onEditComment}
                onDeleteComment={onDeleteComment}
                onEditReply={onEditReply}
                onDeleteReply={onDeleteReply}
                onThreadDropdownOpen={() => {
                  setOpenActionMenuReviewId(null);
                  setOpenReviewReactionPickerId(null);
                }}
                onLoadMoreComments={(page) => onLoadMoreComments(review.id, page)}
                onLoadMoreReplies={onLoadMoreReplies}
                onToggleReaction={onToggleCommentReaction}
                onToggleReactions={onToggleInlineReactions}
                onToggleReplies={onToggleReplies}
              />

              {openReviewPanel?.reviewId === review.id && openReviewPanel.type === "reactions" ? (
                <ReviewReactionList className="product-review-reactions" items={reactionItems.slice(0, 10)} />
              ) : null}
            </li>
          );
        })}
      </ul>
      {isEmptyReplyModalOpen ? (
        <HeaderModal labelledBy="product-empty-reply-modal-title" onClose={() => setIsEmptyReplyModalOpen(false)}>
          <div className="empty-reply-modal">
            <div className="header-modal-header">
              <h2 id="product-empty-reply-modal-title">답글 안내</h2>
              <button type="button" aria-label="확인" onClick={() => setIsEmptyReplyModalOpen(false)}>
                x
              </button>
            </div>
            <div className="header-modal-content">
              <strong>답글이 존재하지 않습니다.</strong>
            </div>
            <div className="modal-action-row">
              <button type="button" onClick={() => setIsEmptyReplyModalOpen(false)}>확인</button>
            </div>
          </div>
        </HeaderModal>
      ) : null}
    </section>
  );
}

const reviewAvatarIcons = [sellerUserIcon, typeTagIcon, registeredCalendarIcon];
const reviewReactionOptions = [
  { image: mascot01, label: "선글라스" },
  { image: mascot02, label: "좋아요" },
  { image: mascot03, label: "사이즈" },
  { image: mascot04, label: "컬러" },
  { image: mascot05, label: "페인트" },
  { image: mascot06, label: "하트" },
  { image: mascot07, label: "웃음" },
  { image: mascot08, label: "휴식" },
  { image: mascot09, label: "코인" },
  { image: mascot10, label: "인사" },
];

function ReviewReactionPicker({ onSelect }: { onSelect: () => void }) {
  return (
    <div className="product-review-reaction-picker" aria-label="나의 리액션 목록">
      {reviewReactionOptions.map((option) => (
        <button type="button" key={option.label} onClick={onSelect}>
          <img src={option.image} alt="" />
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}

function formatReviewDate(index: number) {
  const date = new Date(2026, 4, 20, 14, 32 - index * 17);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hour = `${date.getHours()}`.padStart(2, "0");
  const minute = `${date.getMinutes()}`.padStart(2, "0");

  return `${year}.${month}.${day} · ${hour}:${minute}`;
}

function toThreadCommentPage(
  page: CommentPage<ProductComment> | undefined,
  reactionsByReview: Record<string, ProductReactionSummary[]>,
): CommentThreadPage<CommentThreadItem> | null {
  if (!page) return null;

  return {
    ...page,
    items: sortByCreatedAtOldest(page.items).map((comment) => ({
      author: comment.nickname,
      content: comment.content,
      createdAt: comment.createdAt,
      id: comment.id,
      reactionCount: sumReactions(reactionsByReview[comment.id]),
      replyCount: comment.replyCount,
    })),
  };
}

function toThreadReplyPages(
  pages: Record<string, CommentPage<ProductReply>>,
  reactionsByReview: Record<string, ProductReactionSummary[]>,
): Record<string, CommentThreadPage<CommentThreadReply>> {
  return Object.fromEntries(
    Object.entries(pages).map(([commentId, page]) => [
      commentId,
      {
        ...page,
        items: sortByCreatedAtOldest(page.items).map((reply) => ({
          author: reply.nickname,
          content: reply.content,
          createdAt: reply.createdAt,
          id: reply.id,
          reactionCount: sumReactions(reactionsByReview[reply.id]),
          replyCount: reply.replyCount ?? 0,
        })),
      },
    ]),
  );
}

function sortByCreatedAtOldest<T extends { createdAt?: string }>(items: T[]) {
  return items
    .map((item, index) => ({ index, item, time: getCreatedAtTime(item.createdAt) }))
    .sort((a, b) => a.time - b.time || a.index - b.index)
    .map(({ item }) => item);
}

function getCreatedAtTime(createdAt?: string) {
  if (!createdAt) return 0;
  const time = Date.parse(createdAt);
  return Number.isNaN(time) ? 0 : time;
}

function toThreadReactions(reactionsByReview: Record<string, ProductReactionSummary[]>): Record<string, CommentThreadReaction[]> {
  return reactionsByReview;
}

function sumReactions(items: ProductReactionSummary[] = []) {
  return items.reduce((total, item) => total + item.count, 0);
}

function ReviewReactionList({ items, className }: { items: ProductReactionSummary[]; className: string }) {
  return (
    <ol className={className}>
      {items.map((reaction) => (
        <li key={reaction.emoji}>
          <strong>{reaction.emoji}</strong>
          <span>{reaction.count}</span>
        </li>
      ))}
    </ol>
  );
}
