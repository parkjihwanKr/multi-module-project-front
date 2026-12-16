import Pagination from "../../../components/Pagination";
import { EMOJI_LIST_EMPTY_MESSAGE } from "../constants/memeEmojiResourcePanel";
import { MEME_EMOJI_ITEMS_PER_PAGE } from "../constants/memeEmojiPage";
import { useEmojiInfoModal } from "../hooks/useEmojiInfoModal";
import type { EmojiListSectionProps } from "../types/memeEmojiResourcePanel";
import EmojiInfoModal from "./EmojiInfoModal";
import MemeEmojiSearchForm from "./MemeEmojiSearchForm";

export default function EmojiListSection({
  currentPage, filteredItemCount, items, searchText, selectedId, totalItemCount, totalPages,
  onPageChange, onSearchTextChange, onSelect,
}: EmojiListSectionProps) {
  const { previewEmoji, setPreviewEmoji } = useEmojiInfoModal();

  return (
    <aside className="meme-emoji-panel meme-emoji-emoji-panel" aria-labelledby="emoji-list-title">
      <h2 id="emoji-list-title">나의 이모지 리스트</h2>
      <MemeEmojiSearchForm ariaLabel="이모지 검색" placeholder="이모지 검색" value={searchText} onValueChange={onSearchTextChange} />
      <div className="meme-emoji-list-body">
        {items.length > 0 ? (
          <ul className="meme-emoji-emoji-list">
            {items.map((emoji) => (
              <li className={emoji.id === selectedId ? "is-selected" : ""} key={emoji.id}>
                <div className="meme-emoji-emoji-card">
                  <button className="meme-emoji-emoji-select-button" type="button" aria-pressed={emoji.id === selectedId} onClick={() => onSelect(emoji.id)}>
                    {emoji.label}
                  </button>
                  <span className="meme-emoji-emoji-card-divider" aria-hidden="true" />
                  <button className="meme-emoji-image-preview-button" aria-label={`${emoji.label} 정보 보기`} type="button" onClick={() => setPreviewEmoji(emoji)}>ⓘ</button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="meme-emoji-empty">{EMOJI_LIST_EMPTY_MESSAGE}</p>}
      </div>
      {filteredItemCount > MEME_EMOJI_ITEMS_PER_PAGE || totalItemCount > MEME_EMOJI_ITEMS_PER_PAGE ? (
        <Pagination ariaLabel="이모지 리스트 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
      ) : null}
      {previewEmoji ? <EmojiInfoModal emoji={previewEmoji} onClose={() => setPreviewEmoji(null)} /> : null}
    </aside>
  );
}
