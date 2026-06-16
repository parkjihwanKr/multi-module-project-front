import commentIcon from "../../asset/icon/comments/comment.svg";
import reactionIcon from "../../asset/icon/reactions/reaction.svg";

export default function CommentActions({
  onToggleReactions,
  onToggleReplies,
  reactionCount,
  replyCount,
  showReply = true,
  targetId,
}: {
  onToggleReactions: (targetId: string) => void;
  onToggleReplies: (commentId: string) => void;
  reactionCount: number;
  replyCount: number;
  showReply?: boolean;
  targetId: string;
}) {
  return (
    <div className="comment-card-actions">
      {showReply ? (
        <button type="button" onClick={() => onToggleReplies(targetId)}>
          <img src={commentIcon} alt="" aria-hidden="true" />
          <span>{replyCount}</span>
        </button>
      ) : null}
      <button type="button" onClick={() => onToggleReactions(targetId)}>
        <img src={reactionIcon} alt="" aria-hidden="true" />
        <span>{reactionCount}</span>
      </button>
    </div>
  );
}
