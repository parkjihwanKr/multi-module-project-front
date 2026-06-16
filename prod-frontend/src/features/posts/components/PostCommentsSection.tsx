import { useState } from "react";
import CommentReactionThread, {
  type CommentThreadItem,
  type CommentThreadPage,
  type CommentThreadReaction,
  type CommentThreadReply,
  type OwnedReactionResource,
} from "../../../components/CommentReactionThread";
import type { CommentPage, PostComment, PostReaction, PostReply } from "../types";

type PostCommentsSectionProps = {
  commentCount: number;
  comments: CommentPage<PostComment> | null;
  isOpen: boolean;
  myReactionIdsByTarget: Record<string, string | undefined>;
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
  onCreateComment: (content: string) => void;
  onToggleReaction: (targetId: string, targetType: "COMMENT" | "POST", resource: OwnedReactionResource) => void;
  onCreateReply: (commentId: string, content: string) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  onEditReply: (commentId: string, replyId: string, content: string) => void;
  onDeleteReply: (commentId: string, replyId: string) => void;
};

export default function PostCommentsSection({
  comments,
  isOpen,
  myReactionIdsByTarget,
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
  onCreateComment,
  onToggleReaction,
  onCreateReply,
  onEditComment,
  onDeleteComment,
  onEditReply,
  onDeleteReply,
}: PostCommentsSectionProps) {
  const [commentFocusKey, setCommentFocusKey] = useState(0);

  const moveToCommentForm = () => {
    if (!isOpen) onToggleComments();
    setCommentFocusKey((current) => current + 1);
  };

  return (
    <section className="post-comment-section comment-thread-section" aria-label="댓글">
      <div className="post-comment-section-header">
        <div className="post-comment-section-title">댓글 목록</div>
        <button type="button" onClick={moveToCommentForm}>댓글 달러 가기</button>
      </div>
      <CommentReactionThread
        commentFocusKey={commentFocusKey}
        commentPlaceholder="댓글을 입력하세요"
        comments={toThreadCommentPage(comments)}
        isCommentsOpen={isOpen}
        myReactionIdsByTarget={myReactionIdsByTarget}
        openReactionId={openInlineReactionId}
        openReplyCommentId={openReplyCommentId}
        reactionsByTarget={toThreadReactions(reactionsByTarget)}
        repliesByComment={toThreadReplyPages(repliesByComment)}
        onCloseComments={onCloseComments}
        onCreateComment={onCreateComment}
        onCreateReply={onCreateReply}
        onEditComment={onEditComment}
        onDeleteComment={onDeleteComment}
        onEditReply={onEditReply}
        onDeleteReply={onDeleteReply}
        onLoadMoreComments={onLoadMoreComments}
        onLoadMoreReplies={onLoadMoreReplies}
        onToggleReaction={(targetId, resource) => onToggleReaction(targetId, "COMMENT", resource)}
        onToggleReactions={onToggleInlineReactions}
        onToggleReplies={onToggleReplies}
      />
    </section>
  );
}

function toThreadCommentPage(page: CommentPage<PostComment> | null): CommentThreadPage<CommentThreadItem> | null {
  if (!page) return null;

  return {
    ...page,
    items: page.items.map((comment, index) => ({
      author: comment.author,
      content: comment.body,
      id: comment.id,
      reactionCount: comment.reactionCount,
      replyCount: comment.replyCount,
    })),
  };
}

function toThreadReplyPages(pages: Record<string, CommentPage<PostReply>>): Record<string, CommentThreadPage<CommentThreadReply>> {
  return Object.fromEntries(
    Object.entries(pages).map(([commentId, page]) => [
      commentId,
      {
        ...page,
        items: page.items.map((reply, index) => ({
          author: index === 0 ? "나" : reply.author,
          content: reply.body,
          id: reply.id,
          reactionCount: reply.reactionCount,
          replyCount: reply.replyCount ?? 0,
        })),
      },
    ]),
  );
}

function toThreadReactions(reactionsByTarget: Record<string, PostReaction[]>): Record<string, CommentThreadReaction[]> {
  return reactionsByTarget;
}
