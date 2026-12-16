import { Link } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import { MEME_LIST_EMPTY_MESSAGE } from "../constants/memeEmojiResourcePanel";
import { MEME_EMOJI_ITEMS_PER_PAGE } from "../constants/memeEmojiPage";
import type { MemeListSectionProps } from "../types/memeEmojiResourcePanel";
import MemeEmojiSearchForm from "./MemeEmojiSearchForm";

export default function MemeListSection({
  canCreateEmoji,
  currentPage,
  filteredItemCount,
  items,
  searchText,
  selectedId,
  totalItemCount,
  totalPages,
  onPageChange,
  onSearchTextChange,
  onSelect,
}: MemeListSectionProps) {
  return (
    <aside className="meme-emoji-panel meme-emoji-list-panel" aria-labelledby="meme-list-title">
      <h2 id="meme-list-title">밈 리스트</h2>
      <MemeEmojiSearchForm ariaLabel="밈 검색" placeholder="밈 검색" value={searchText} onValueChange={onSearchTextChange} />

      <div className="meme-emoji-list-body">
        {items.length > 0 ? (
          <ul className="meme-emoji-list">
            {items.map((item) => (
              <li className={item.id === selectedId ? "is-selected" : ""} key={item.id}>
                <button type="button" aria-pressed={item.id === selectedId} onClick={() => onSelect(item.id)}>
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="meme-emoji-empty">{MEME_LIST_EMPTY_MESSAGE}</p>
        )}
      </div>

      <div className="meme-emoji-panel-actions">
        {canCreateEmoji ? <Link className="meme-emoji-action-button" to="/emojis/create">이모지 생성</Link> : null}
      </div>

      {filteredItemCount > MEME_EMOJI_ITEMS_PER_PAGE || totalItemCount > MEME_EMOJI_ITEMS_PER_PAGE ? (
        <Pagination ariaLabel="밈 리스트 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
      ) : null}
    </aside>
  );
}
