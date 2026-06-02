import { Link } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import { MEME_EMOJI_ITEMS_PER_PAGE } from "../constants/memeEmojiPage";
import type { EmojiItem, MemeItem } from "../types";
import MemeEmojiSearchForm from "./MemeEmojiSearchForm";

type MemeResourcePanelProps = {
  canCreateEmoji: boolean;
  currentPage: number;
  filteredItemCount: number;
  items: MemeItem[];
  requestStatus: string;
  searchText: string;
  selectedId: string;
  totalItemCount: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRequestMeme: () => void;
  onSearchTextChange: (value: string) => void;
  onSelect: (id: string) => void;
};

type EmojiResourcePanelProps = {
  currentPage: number;
  filteredItemCount: number;
  items: EmojiItem[];
  searchText: string;
  selectedId: string;
  totalItemCount: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSearchTextChange: (value: string) => void;
  onSelect: (id: string) => void;
};

export function MemeListSection({
  canCreateEmoji,
  currentPage,
  filteredItemCount,
  items,
  requestStatus,
  searchText,
  selectedId,
  totalItemCount,
  totalPages,
  onPageChange,
  onRequestMeme,
  onSearchTextChange,
  onSelect,
}: MemeResourcePanelProps) {
  return (
    <aside className="meme-emoji-panel meme-emoji-list-panel" aria-labelledby="meme-list-title">
      <h2 id="meme-list-title">밈 리스트</h2>
      <MemeEmojiSearchForm
        ariaLabel="밈 검색"
        placeholder="밈 검색"
        value={searchText}
        onValueChange={onSearchTextChange}
      />

      <div className="meme-emoji-list-body">
        {items.length > 0 ? (
          <ul className="meme-emoji-list">
            {items.map((item) => (
              <li className={item.id === selectedId ? "is-selected" : ""} key={item.id}>
                <button type="button" onClick={() => onSelect(item.id)}>
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="meme-emoji-empty">검색된 밈이 없습니다.</p>
        )}
      </div>

      <div className="meme-emoji-panel-actions">
        <button className="meme-emoji-action-button" type="button" onClick={onRequestMeme}>
          밈 요청
        </button>
        {canCreateEmoji ? (
          <Link className="meme-emoji-action-button" to="/emojis/create">
            이모지 생성
          </Link>
        ) : null}
        {requestStatus ? <p role="status">{requestStatus}</p> : null}
      </div>

      {filteredItemCount > MEME_EMOJI_ITEMS_PER_PAGE || totalItemCount > MEME_EMOJI_ITEMS_PER_PAGE ? (
        <Pagination
          ariaLabel="밈 리스트 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      ) : null}
    </aside>
  );
}

export function EmojiListSection({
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
}: EmojiResourcePanelProps) {
  return (
    <aside className="meme-emoji-panel meme-emoji-emoji-panel" aria-labelledby="emoji-list-title">
      <h2 id="emoji-list-title">이모지 리스트</h2>
      <MemeEmojiSearchForm
        ariaLabel="이모지 검색"
        placeholder="이모지 검색"
        value={searchText}
        onValueChange={onSearchTextChange}
      />

      <div className="meme-emoji-list-body">
        {items.length > 0 ? (
          <ul className="meme-emoji-emoji-list">
            {items.map((emoji) => (
              <li className={emoji.id === selectedId ? "is-selected" : ""} key={emoji.id}>
                <button type="button" onClick={() => onSelect(emoji.id)}>
                  <span>{emoji.symbol}</span>
                  {emoji.label}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="meme-emoji-empty">검색된 이모지가 없습니다.</p>
        )}
      </div>

      {filteredItemCount > MEME_EMOJI_ITEMS_PER_PAGE || totalItemCount > MEME_EMOJI_ITEMS_PER_PAGE ? (
        <Pagination
          ariaLabel="이모지 리스트 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      ) : null}
    </aside>
  );
}
