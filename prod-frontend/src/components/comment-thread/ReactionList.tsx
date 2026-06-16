import type { CommentThreadReaction } from "./types";

export default function ReactionList({ items }: { items: CommentThreadReaction[] }) {
  if (items.length === 0) return null;

  return (
    <ol className="product-inline-reactions comment-inline-reactions">
      {items.map((reaction) => (
        <li key={`${reaction.emoji}-${reaction.label ?? reaction.count}`}>
          {reaction.image ? <img src={reaction.image} alt="" aria-hidden="true" /> : <strong>{reaction.emoji}</strong>}
          <span>{reaction.count}</span>
        </li>
      ))}
    </ol>
  );
}
