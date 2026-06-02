import type { PostReaction } from "../types";

type PostReactionListProps = {
  className: string;
  items: PostReaction[];
};

export default function PostReactionList({ className, items }: PostReactionListProps) {
  const isSlackStyle = className.includes("post-slack-reactions");

  return (
    <ol className={className}>
      {items.map((reaction) => (
        <li key={`${reaction.emoji}-${reaction.label}`} aria-label={`${reaction.label} ${reaction.count}개`}>
          <strong>{reaction.emoji}</strong>
          {isSlackStyle ? <span className="sr-only">{reaction.label}</span> : <span>{reaction.label}</span>}
          <b>{reaction.count}</b>
        </li>
      ))}
    </ol>
  );
}
