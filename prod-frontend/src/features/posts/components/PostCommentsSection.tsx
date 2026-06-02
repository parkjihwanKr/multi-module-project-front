import commentIcon from "../../../asset/icon/comments/comment.svg";
import reactionIcon from "../../../asset/icon/reactions/reaction.svg";
import type { CommentPage, PostComment, PostReaction, PostReply } from "../types";
import PostReactionList from "./PostReactionList";

type PostCommentsSectionProps = {
  commentCount: number;
  comments: CommentPage<PostComment> | null;
  isOpen: boolean;
  openInlineReactionId: string | null;
  openReplyCommentId: string | null;
  reactionsByTarget: Record<string, PostReaction[]>;
  repliesByComment: Record<string, CommentPage<PostReply>>;
  onCloseComments: () => void;
  onLoadMoreComments: (page: number) => void;
  onLoadMoreReplies: (commentId: string, page: number) => void;
  onToggleComments: () => void;
  onToggleInlineReactions: (targetId: string) => void;
  onToggleReplies: (commentId: string) => void;
};

export default function PostCommentsSection({
  commentCount,
  comments,
  isOpen,
  openInlineReactionId,
  openReplyCommentId,
  reactionsByTarget,
  repliesByComment,
  onCloseComments,
  onLoadMoreComments,
  onLoadMoreReplies,
  onToggleComments,
  onToggleInlineReactions,
  onToggleReplies,
}: PostCommentsSectionProps) {
  return (
    <section className="product-review-section post-comment-section" aria-labelledby="post-comment-title">
      <h2 id="post-comment-title">댓글</h2>
      <ul className="product-review-list">
        <li>
          <strong>게시글 댓글</strong>
          <p>게시글에 달린 댓글과 대댓글을 확인할 수 있습니다.</p>
          <div className="product-review-actions">
            <button type="button" onClick={onToggleComments} aria-expanded={isOpen}>
              <img src={commentIcon} alt="" aria-hidden="true" />
              <span>{commentCount}</span>
            </button>
          </div>

          {isOpen ? (
            <div className="product-review-comments post-comments-frame">
              <ul>
                {(comments?.items ?? []).map((comment) => {
                  const replyPage = repliesByComment[comment.id];

                  return (
                    <li key={comment.id}>
                      <div className={`product-comment-frame${openInlineReactionId === comment.id ? " is-reaction-open" : ""}`}>
                        <div className="product-comment-row">
                          <div className="product-comment-copy">
                            <div className="product-comment-nickname">{comment.author}</div>
                            <p>: {comment.body}</p>
                          </div>
                          <div className="product-comment-controls">
                            {comment.replyCount > 0 ? (
                                <button type="button" onClick={() => onToggleReplies(comment.id)}>
                                  <img src={commentIcon} alt="" aria-hidden="true"/>
                                  {comment.replyCount}
                                </button>
                            ) : null}
                            <button type="button" onClick={() => onToggleInlineReactions(comment.id)}>
                              <img src={reactionIcon} alt="" aria-hidden="true" /> {comment.reactionCount}
                            </button>
                          </div>
                        </div>
                        {openInlineReactionId === comment.id ? (
                          <PostReactionList className="product-inline-reactions" items={reactionsByTarget[comment.id] ?? []} />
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
                                      <div className="product-comment-nickname">{reply.author}</div>
                                      <p>: {reply.body}</p>
                                    </div>
                                    <div className="product-comment-controls">
                                      <button type="button" onClick={() => onToggleInlineReactions(reply.id)}>
                                        리액션 보기
                                      </button>
                                    </div>
                                  </div>
                                  {openInlineReactionId === reply.id ? (
                                    <PostReactionList className="product-inline-reactions" items={reactionsByTarget[reply.id] ?? []} />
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
                {comments?.hasNext ? (
                  <button type="button" onClick={() => onLoadMoreComments(comments.page + 1)}>
                    댓글 더 보기
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </li>
      </ul>
    </section>
  );
}
