import BrandLogo from "../../../components/BrandLogo";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import type { MemeEmojiGuideType } from "../types";

type MemeEmojiRequestSectionProps = {
  draftPrompt: string;
  message: string;
  requestButtonLabel: string;
  requestStatus: string;
  onDraftPromptChange: (value: string) => void;
  onGenerateDraft: () => void;
  onMessageChange: (value: string) => void;
  onOpenGuide: (guide: MemeEmojiGuideType) => void;
  onSubmit: () => void;
};

function FieldTitle({
  guide,
  title,
  onOpenGuide,
}: {
  guide: MemeEmojiGuideType;
  title: string;
  onOpenGuide: (guide: MemeEmojiGuideType) => void;
}) {
  return (
    <div className="meme-emoji-field-title">
      <strong>{title}</strong>
      <button
        className="meme-emoji-guideline-button"
        type="button"
        aria-label={`${title} 주의사항 보기`}
        onClick={() => onOpenGuide(guide)}
      >
        <img src={guidelineIcon} alt="" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function MemeEmojiRequestSection({
  draftPrompt,
  message,
  requestButtonLabel,
  requestStatus,
  onDraftPromptChange,
  onGenerateDraft,
  onMessageChange,
  onOpenGuide,
  onSubmit,
}: MemeEmojiRequestSectionProps) {
  return (
    <section className="meme-emoji-center" aria-label="밈모지 요청">
      <BrandLogo />

      <div className="meme-emoji-input-section">
        <FieldTitle guide="draft" title="요청 사항 초안 생성" onOpenGuide={onOpenGuide} />
        <textarea
          value={draftPrompt}
          onChange={(event) => onDraftPromptChange(event.target.value)}
          aria-label="AI에게 전달할 밈모지 초안 설명"
          placeholder="예: 퇴근 5분 전 장바구니를 보며 웃는 느낌"
          rows={6}
        />
        <button className="meme-emoji-action-button" type="button" onClick={onGenerateDraft}>
          초안 만들기
        </button>
      </div>

      <div className="meme-emoji-input-section">
        <FieldTitle guide="message" title="요청 사항" onOpenGuide={onOpenGuide} />
        <textarea
          value={message}
          onChange={(event) => onMessageChange(event.target.value)}
          aria-label="밈모지 요청 사항"
          rows={6}
        />
      </div>

      <button className="meme-emoji-action-button meme-emoji-request-button" type="button" onClick={onSubmit}>
        {requestButtonLabel}
      </button>

      {requestStatus ? (
        <p className="meme-emoji-request-status" role="status">
          {requestStatus}
        </p>
      ) : null}
    </section>
  );
}
