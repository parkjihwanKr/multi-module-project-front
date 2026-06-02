import commentIcon from "../../../asset/icon/comments/comment.svg";
import reactionIcon from "../../../asset/icon/reactions/reaction.svg";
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
  onToggleComments: (reviewId: string) => void;
  onToggleReviewReactions: (reviewId: string) => void;
  onToggleReplies: (commentId: string) => void;
  onToggleInlineReactions: (targetId: string) => void;
  onLoadMoreComments: (reviewId: string, page: number) => void;
  onLoadMoreReplies: (commentId: string, page: number) => void;
  onCloseComments: () => void;
};

function ReactionList({ items, className }: { items: ProductReactionSummary[]; className: string }) {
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

export default function ProductReviews({
  product,
  openReviewPanel,
  commentsByReview,
  repliesByComment,
  reactionsByReview,
  openReplyCommentId,
  openInlineReactionId,
  onToggleComments,
  onToggleReviewReactions,
  onToggleReplies,
  onToggleInlineReactions,
  onLoadMoreComments,
  onLoadMoreReplies,
  onCloseComments,
}: ProductReviewsProps) {
  return (
    <section className="product-review-section">
      <h2>상품 리뷰</h2>
      <ul className="product-review-list">
        {product.reviews.map((review) => {
          const commentPage = commentsByReview[review.id];
          const reactionItems = reactionsByReview[review.id] ?? [];

          return (
            <li key={review.id}>
              <strong>{review.author}</strong>
              <p>{review.content}</p>
              <div className="product-review-actions">
                <button
                  type="button"
                  onClick={() => onToggleComments(review.id)}
                  aria-expanded={openReviewPanel?.reviewId === review.id && openReviewPanel.type === "comments"}
                >
                  <img src={commentIcon} alt="" aria-hidden="true" />
                  <span>{review.commentCount}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleReviewReactions(review.id)}
                  aria-expanded={openReviewPanel?.reviewId === review.id && openReviewPanel.type === "reactions"}
                >
                  <img src={reactionIcon} alt="" aria-hidden="true" />
                  <span>{review.reactionCount}</span>
                </button>
              </div>
              {openReviewPanel?.reviewId === review.id && openReviewPanel.type === "comments" ? (
                <div className="product-review-comments">
                  <ul>
                    {(commentPage?.items ?? []).map((comment) => {
                      const replyPage = repliesByComment[comment.id];

                      return (
                        <li key={comment.id}>
                          <div className={`product-comment-frame${openInlineReactionId === comment.id ? " is-reaction-open" : ""}`}>
                            <div className="product-comment-row">
                              <div className="product-comment-copy">
                                <div className="product-comment-nickname">{comment.nickname}</div>
                                <p>: {comment.content}</p>
                              </div>
                              <div className="product-comment-controls">
                                {comment.replyCount > 0 ? (
                                  <button type="button" onClick={() => onToggleReplies(comment.id)}>
                                    답글 보기 {comment.replyCount}
                                  </button>
                                ) : null}
                                <button type="button" onClick={() => onToggleInlineReactions(comment.id)}>
                                  리액션 보기
                                </button>
                              </div>
                            </div>
                            {openInlineReactionId === comment.id ? (
                              <ReactionList className="product-inline-reactions" items={reactionsByReview[comment.id] ?? []} />
                            ) : null}
                          </div>
                          {openReplyCommentId === comment.id ? (
                            <div className="product-reply-panel">
                              <ul>
                                {(replyPage?.items ?? []).map((reply) => (
                                  <li key={reply.id}>
                                    <div className={`product-comment-frame product-reply-frame${openInlineReactionId === reply.id ? " is-reaction-open" : ""}`}>
                                      <div className="product-comment-row">
                                        <div className="product-comment-copy">
                                          <div className="product-comment-nickname">{reply.nickname}</div>
                                          <p>: {reply.content}</p>
                                        </div>
                                        <div className="product-comment-controls">
                                          <button type="button" onClick={() => onToggleInlineReactions(reply.id)}>
                                            리액션 보기
                                          </button>
                                        </div>
                                      </div>
                                      {openInlineReactionId === reply.id ? (
                                        <ReactionList className="product-inline-reactions" items={reactionsByReview[reply.id] ?? []} />
                                      ) : null}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                              {replyPage?.hasNext ? (
                                <button type="button" onClick={() => onLoadMoreReplies(comment.id, replyPage.page + 1)}>
                                  답글 더 보기
                                </button>
                              ) : null}
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="product-comment-pagination">
                    <button type="button" onClick={onCloseComments}>
                      댓글 모두 접기
                    </button>
                    {commentPage?.hasNext ? (
                      <button type="button" onClick={() => onLoadMoreComments(review.id, commentPage.page + 1)}>
                        댓글 더 보기
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}
              {openReviewPanel?.reviewId === review.id && openReviewPanel.type === "reactions" ? (
                <ReactionList className="product-review-reactions" items={reactionItems.slice(0, 10)} />
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
