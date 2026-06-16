import commentIcon from "../../asset/icon/comments/comment.svg";
import menuDotsIcon from "../../asset/icon/common/menu-vertical-dots.svg";
import reactionIcon from "../../asset/icon/reactions/reaction.svg";
import ActionDropdown from "../ActionDropdown";
import ReactionPickerButton from "./ReactionPickerButton";
import type { OwnedReactionResource } from "./types";

const COMMENT_MENU_LABEL = "\uB313\uAE00 \uBA54\uB274";
const REPLY_HIDE_LABEL = "\uB2F5\uAE00 \uC811\uAE30";
const REPLY_SHOW_LABEL = "\uB2F5\uAE00 \uBCF4\uAE30";
const REPLY_WRITE_LABEL = "\uB2F5\uAE00 \uC791\uC131";
const COMMENT_EDIT_LABEL = "\uB313\uAE00 \uC218\uC815";
const COMMENT_DELETE_LABEL = "\uB313\uAE00 \uC0AD\uC81C";
const REPLY_EDIT_LABEL = "\uB300\uB313\uAE00 \uC218\uC815";
const REPLY_DELETE_LABEL = "\uB300\uB313\uAE00 \uC0AD\uC81C";
const REACTION_SHOW_LABEL = "\uB9AC\uC561\uC158 \uBCF4\uAE30";
const REACTION_WRITE_LABEL = "\uB9AC\uC561\uC158 \uB2EC\uAE30";

type ThreadActionMenuVariant = "comment" | "reply";

export default function ThreadActionMenu({
  areRepliesOpen,
  isAuthor = false,
  isMenuOpen,
  isReactionActive,
  isReactionPickerOpen,
  isReactionResourceLoading,
  reactionResources,
  showReplyActions = true,
  onDelete,
  onEdit,
  onMenuToggle,
  onPageChange,
  onSelectReaction,
  onToggleReactionPicker,
  onViewReactions,
  onViewReplies,
  onWriteReply,
  page,
  reactionCount,
  targetId,
  variant = "comment",
}: {
  areRepliesOpen?: boolean;
  isAuthor?: boolean;
  isMenuOpen: boolean;
  isReactionActive: boolean;
  isReactionPickerOpen: boolean;
  isReactionResourceLoading?: boolean;
  reactionResources?: OwnedReactionResource[];
  showReplyActions?: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
  onMenuToggle: (targetId: string | null) => void;
  onPageChange: (page: number) => void;
  onSelectReaction: (targetId: string, resource: OwnedReactionResource) => void;
  onToggleReactionPicker: (targetId: string) => void;
  onViewReactions: () => void;
  onViewReplies: () => void;
  onWriteReply: () => void;
  page: number;
  reactionCount: number;
  targetId: string;
  variant?: ThreadActionMenuVariant;
}) {
  const closeThen = (handler?: () => void) => {
    handler?.();
    onMenuToggle(null);
  };
  const editLabel = variant === "reply" ? REPLY_EDIT_LABEL : COMMENT_EDIT_LABEL;
  const deleteLabel = variant === "reply" ? REPLY_DELETE_LABEL : COMMENT_DELETE_LABEL;
  const actionItems = [
    ...(variant === "comment" && showReplyActions
      ? [
          {
            icon: commentIcon,
            key: "toggle-replies",
            label: areRepliesOpen ? REPLY_HIDE_LABEL : REPLY_SHOW_LABEL,
            onClick: () => closeThen(onViewReplies),
          },
        ]
      : []),
    ...(variant === "comment" && showReplyActions && !isAuthor
      ? [{ icon: commentIcon, key: "write-reply", label: REPLY_WRITE_LABEL, onClick: () => closeThen(onWriteReply) }]
      : []),
    ...(isAuthor
      ? [
          ...(onEdit ? [{ icon: commentIcon, key: "edit", label: editLabel, onClick: () => closeThen(onEdit) }] : []),
          ...(onDelete ? [{ icon: commentIcon, key: "delete", label: deleteLabel, onClick: () => closeThen(onDelete) }] : []),
        ]
      : []),
    { icon: reactionIcon, key: "view-reactions", label: REACTION_SHOW_LABEL, onClick: () => closeThen(onViewReactions) },
  ];

  return (
    <div className={`comment-thread-action-menu${isMenuOpen ? " is-open" : ""}`}>
      <button
        className={`comment-more-button${isMenuOpen ? " is-open" : ""}`}
        type="button"
        aria-label={COMMENT_MENU_LABEL}
        aria-expanded={isMenuOpen}
        onClick={() => onMenuToggle(isMenuOpen ? null : targetId)}
      >
        <img src={menuDotsIcon} alt="" aria-hidden="true" />
      </button>
      {isMenuOpen ? (
        <ActionDropdown items={actionItems}>
          <ReactionPickerButton
            count={reactionCount}
            isActive={isReactionActive}
            isOpen={isReactionPickerOpen}
            isLoading={isReactionResourceLoading}
            page={page}
            resources={reactionResources}
            targetId={targetId}
            triggerClassName="comment-thread-dropdown-reaction-trigger"
            triggerLabel={REACTION_WRITE_LABEL}
            onPageChange={onPageChange}
            onSelect={onSelectReaction}
            onToggle={onToggleReactionPicker}
          />
        </ActionDropdown>
      ) : null}
    </div>
  );
}
