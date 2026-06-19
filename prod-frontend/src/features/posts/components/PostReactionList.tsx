import { useState } from "react";
import DisclosureToggleButton from "../../../components/DisclosureToggleButton";
import type { PostReaction } from "../types";

type PostReactionListProps = {
  className: string;
  items: PostReaction[];
  myReactionIdsByEmoji?: Record<string, string | undefined>;
  onToggleReaction?: (reaction: PostReaction) => void;
};

const VISIBLE_REACTION_LIMIT = 20;

export default function PostReactionList({
  className,
  items,
  myReactionIdsByEmoji = {},
  onToggleReaction,
}: PostReactionListProps) {
  const isSlackStyle = className.includes("post-slack-reactions");
  const [isExpanded, setIsExpanded] = useState(false);
  const visibleItems = isExpanded ? items : items.slice(0, VISIBLE_REACTION_LIMIT);
  const hiddenCount = Math.max(0, items.length - VISIBLE_REACTION_LIMIT);

  return (
    <div className="post-reaction-list-wrap">
      <ol className={className}>
        {visibleItems.map((reaction) => (
          <li
            className={myReactionIdsByEmoji[reaction.emoji] ? "is-selected" : undefined}
            key={`${reaction.emoji}-${reaction.label}`}
            aria-label={`${reaction.label} ${reaction.count}개`}
          >
            <button type="button" onClick={() => onToggleReaction?.(reaction)}>
              {reaction.image ? <img src={reaction.image} alt="" aria-hidden="true" /> : <strong>{reaction.emoji}</strong>}
              {isSlackStyle ? <span className="sr-only">{reaction.label}</span> : <span>{reaction.label}</span>}
              <b>{reaction.count}</b>
            </button>
          </li>
        ))}
      </ol>
      {hiddenCount > 0 ? (
        <DisclosureToggleButton
          className="post-reaction-more-button"
          isExpanded={isExpanded}
          onToggle={() => setIsExpanded((current) => !current)}
        />
      ) : null}
    </div>
  );
}
