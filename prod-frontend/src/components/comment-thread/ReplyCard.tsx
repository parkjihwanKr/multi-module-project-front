import CommentActions from "./CommentActions";
import CommentAvatar from "./CommentAvatar";
import ReactionList from "./ReactionList";
import ThreadActionMenu from "./ThreadActionMenu";
import { formatCommentDate } from "./utils";
import type { CommentThreadReaction, CommentThreadReply, OwnedReactionResource } from "./types";

const AUTHOR_LABEL = "\uC791\uC131\uC790";

export default function ReplyCard({
  reply,
  index,
  isMenuOpen,
  isReactionActive,
  isReactionOpen,
  isReactionPickerOpen,
  isReactionResourceLoading,
  reactionResources,
  onMenuToggle,
  onPageChange,
  onSelectReaction,
  onToggleReactionPicker,
  onViewReplies,
  onViewReactions,
  onWriteReply,
  onEdit,
  onDelete,
  page,
  reactions,
}: {
  reply: CommentThreadReply;
  index: number;
  isMenuOpen: boolean;
  isReactionActive: boolean;
  isReactionOpen: boolean;
  isReactionPickerOpen: boolean;
  isReactionResourceLoading?: boolean;
  reactionResources?: OwnedReactionResource[];
  onMenuToggle: (targetId: string | null) => void;
  onPageChange: (page: number) => void;
  onSelectReaction: (targetId: string, resource: OwnedReactionResource) => void;
  onToggleReactionPicker: (targetId: string) => void;
  onViewReplies: () => void;
  onViewReactions: () => void;
  onWriteReply: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  page: number;
  reactions: CommentThreadReaction[];
}) {
  return (
    <article className={`comment-card comment-reply-card${isReactionOpen ? " is-reaction-open" : ""}`}>
      <ThreadActionMenu
        isAuthor={Boolean(reply.isAuthor)}
        isMenuOpen={isMenuOpen}
        isReactionActive={isReactionActive}
        isReactionPickerOpen={isReactionPickerOpen}
        isReactionResourceLoading={isReactionResourceLoading}
        page={page}
        reactionCount={reply.reactionCount}
        reactionResources={reactionResources}
        targetId={reply.id}
        variant="reply"
        onMenuToggle={onMenuToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        onPageChange={onPageChange}
        onSelectReaction={onSelectReaction}
        onToggleReactionPicker={onToggleReactionPicker}
        onViewReactions={onViewReactions}
        onViewReplies={onViewReplies}
        onWriteReply={onWriteReply}
      />
      <div className="comment-card-info">
        <CommentAvatar author={reply.author} index={index + 4} />
        <div className="comment-meta-line">
          <strong title={reply.author}>{reply.author}</strong>
          {reply.isAuthor || reply.badgeLabel ? (
            <span className="comment-role-badge">{reply.badgeLabel ?? AUTHOR_LABEL}</span>
          ) : null}
          <time dateTime={reply.createdAt}>{formatCommentDate(reply.createdAt, index + 4)}</time>
        </div>
      </div>
      <div className="comment-card-body">
        <p>{reply.content}</p>
      </div>
      <CommentActions
          reactionCount={reply.reactionCount}
        replyCount={reply.replyCount ?? 0}
        showReply={false}
        targetId={reply.id}
        onToggleReactions={onViewReactions}
        onToggleReplies={onWriteReply}
      />
      {isReactionOpen ? <ReactionList items={reactions} /> : null}
    </article>
  );
}
