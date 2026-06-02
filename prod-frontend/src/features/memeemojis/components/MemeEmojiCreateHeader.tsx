import { Link } from "react-router-dom";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";

type MemeEmojiCreateHeaderProps = {
  canCreateEmoji: boolean;
  onOpenGuideline: () => void;
};

export default function MemeEmojiCreateHeader({ canCreateEmoji, onOpenGuideline }: MemeEmojiCreateHeaderProps) {
  return (
    <div className="meme-emoji-title-row">
      {canCreateEmoji ? (
        <Link className="meme-emoji-create-button" to="/emojis/create" aria-label="이모지 생성 페이지 이동">
          이모지 생성
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}

      <h1 id="meme-emoji-maker-title">커스텀 밈모지 생성</h1>

      <button
        className="meme-emoji-guideline-button"
        type="button"
        aria-label="주의사항 보기"
        onClick={onOpenGuideline}
      >
        <img src={guidelineIcon} alt="" aria-hidden="true" />
      </button>
    </div>
  );
}
