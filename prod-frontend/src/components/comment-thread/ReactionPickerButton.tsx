import { useMemo } from "react";
import emojiIcon from "../../asset/icon/reactions/emoji.svg";
import { ownedReactionResources, REACTION_PAGE_SIZE } from "./constants";
import type { OwnedReactionResource } from "./types";

const CANCEL_LABEL = "\uCDE8\uC18C";
const OWNED_REACTION_LABEL = "\uBCF4\uC720 \uC774\uBAA8\uC9C0/\uBC08\uBAA8\uC9C0";
const EMOJI_LABEL = "\uC774\uBAA8\uC9C0";
const MEMOJI_LABEL = "\uBC08\uBAA8\uC9C0";
const PREV_LABEL = "\uC774\uC804";
const NEXT_LABEL = "\uB2E4\uC74C";

export default function ReactionPickerButton({
  count,
  isActive,
  isOpen,
  isLoading = false,
  onPageChange,
  onSelect,
  onToggle,
  page,
  resources = ownedReactionResources,
  targetId,
  triggerClassName,
  triggerLabel,
}: {
  count: number;
  isActive: boolean;
  isOpen: boolean;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onSelect: (targetId: string, resource: OwnedReactionResource) => void;
  onToggle: (targetId: string) => void;
  page: number;
  resources?: OwnedReactionResource[];
  targetId: string;
  triggerClassName?: string;
  triggerLabel?: string;
}) {
  const items = resources.length > 0 ? resources : ownedReactionResources;
  const totalPages = Math.max(1, Math.ceil(items.length / REACTION_PAGE_SIZE));
  const visibleItems = useMemo(
    () => items.slice((page - 1) * REACTION_PAGE_SIZE, page * REACTION_PAGE_SIZE),
    [items, page],
  );

  return (
    <span className="comment-reaction-picker">
      <button className={`${triggerClassName ?? ""}${isActive ? " is-active" : ""}`.trim() || undefined} type="button" onClick={() => onToggle(targetId)}>
        <img src={emojiIcon} alt="" aria-hidden="true" />
        <span>{triggerLabel ?? (isActive ? CANCEL_LABEL : count)}</span>
      </button>
      {isOpen ? (
        <div className="comment-reaction-dropdown">
          <strong>{OWNED_REACTION_LABEL}</strong>
          <ul>
            {(isLoading ? [] : visibleItems).map((resource) => (
              <li key={resource.id}>
                <button type="button" onClick={() => onSelect(targetId, resource)}>
                  {resource.image ? <img src={resource.image} alt="" /> : <span>{resource.symbol}</span>}
                  <b>{resource.label}</b>
                  <small>{resource.type === "emoji" ? EMOJI_LABEL : MEMOJI_LABEL}</small>
                </button>
              </li>
            ))}
          </ul>
          <div className="comment-reaction-dropdown-pages">
            <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>{PREV_LABEL}</button>
            <span>{page} / {totalPages}</span>
            <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>{NEXT_LABEL}</button>
          </div>
        </div>
      ) : null}
    </span>
  );
}
