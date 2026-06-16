import CommentActions from "./CommentActions";
import CommentAvatar from "./CommentAvatar";
import ReactionList from "./ReactionList";
import ThreadActionMenu from "./ThreadActionMenu";
import { formatCommentDate } from "./utils";
import type { CommentThreadItem, CommentThreadReaction, OwnedReactionResource } from "./types";

const AUTHOR_LABEL = "\uC791\uC131\uC790";
const BEST_COMMENT_LABEL = "\uBCA0\uC2A4\uD2B8 \uB313\uAE00";

export default function CommentCard({
  comment,
  index,
  isFeatured = false,
  isMenuOpen,
  isReactionActive,
  isReactionOpen,
  isReactionPickerOpen,
  isReactionResourceLoading,
  isReplyOpen,
  reactionResources,
  showReplyActions = true,
  onMenuToggle,
  onPageChange,
  onSelectReaction,
  onToggleReactionPicker,
  onToggleReactions,
  onToggleReplies,
  onViewReplies,
  onWriteReply,
  onEdit,
  onDelete,
  page,
  reactions,
}: {
  comment: CommentThreadItem;
  index: number;
  isFeatured?: boolean;
  isMenuOpen: boolean;
  isReactionActive: boolean;
  isReactionOpen: boolean;
  isReactionPickerOpen: boolean;
  isReactionResourceLoading?: boolean;
  isReplyOpen: boolean;
  reactionResources?: OwnedReactionResource[];
  showReplyActions?: boolean;
  onMenuToggle: (targetId: string | null) => void;
  onPageChange: (page: number) => void;
  onSelectReaction: (targetId: string, resource: OwnedReactionResource) => void;
  onToggleReactionPicker: (targetId: string) => void;
  onToggleReactions: (targetId: string) => void;
  onToggleReplies: (commentId: string) => void;
  onViewReplies: () => void;
  onWriteReply: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  page: number;
  reactions: CommentThreadReaction[];
}) {
  const badgeLabel = comment.isAuthor ? AUTHOR_LABEL : null;

  return (
    <article className={`comment-card${isFeatured ? " is-featured" : ""}${isReactionOpen ? " is-reaction-open" : ""}`}>
      {isFeatured ? (
        <span className="comment-author-ribbon" aria-label={BEST_COMMENT_LABEL}>
          <span aria-hidden="true">*</span>
          {BEST_COMMENT_LABEL}
        </span>
      ) : null}
      <ThreadActionMenu
        areRepliesOpen={isReplyOpen}
        isAuthor={Boolean(comment.isAuthor)}
        isMenuOpen={isMenuOpen}
        isReactionActive={isReactionActive}
        isReactionPickerOpen={isReactionPickerOpen}
        isReactionResourceLoading={isReactionResourceLoading}
        page={page}
        reactionCount={comment.reactionCount}
        reactionResources={reactionResources}
        showReplyActions={showReplyActions}
        targetId={comment.id}
        variant="comment"
        onMenuToggle={onMenuToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        onPageChange={onPageChange}
        onSelectReaction={onSelectReaction}
        onToggleReactionPicker={onToggleReactionPicker}
        onViewReactions={() => onToggleReactions(comment.id)}
        onViewReplies={onViewReplies}
        onWriteReply={onWriteReply}
      />
      <div className="comment-card-main">
        <div className="comment-card-info">
          <CommentAvatar author={comment.author} index={index} />
          <div className="comment-meta-line">
            <strong title={comment.author}>{comment.author}</strong>
            {badgeLabel ? <span className="comment-role-badge">{badgeLabel}</span> : null}
            <time dateTime={comment.createdAt}>{formatCommentDate(comment.createdAt, index)}</time>
          </div>
        </div>
        <div className="comment-card-body">
          <p>{comment.content}</p>
        </div>
        <CommentActions
          reactionCount={comment.reactionCount}
          replyCount={comment.replyCount}
          showReply={showReplyActions}
          targetId={comment.id}
          onToggleReactions={onToggleReactions}
          onToggleReplies={onToggleReplies}
        />
      </div>
      {isReactionOpen ? <ReactionList items={reactions} /> : null}
    </article>
  );
}
