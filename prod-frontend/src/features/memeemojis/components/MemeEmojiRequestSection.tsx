import type { ReactNode } from "react";
import BrandLogo from "../../../components/BrandLogo";
import ContentTextFeedback from "../../../components/ContentTextFeedback";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import type { MemeEmojiGuideType } from "../types";

type MemeEmojiRequestSectionProps = {
  message: string;
  selectedEmojiLabel: string;
  selectedMemeLabel: string;
  onMessageChange: (value: string) => void;
  onOpenGuide: (guide: MemeEmojiGuideType) => void;
  onSubmit: () => void;
  submitting: boolean;
  policyNotice: ReactNode;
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
  message,
  selectedEmojiLabel,
  selectedMemeLabel,
  onMessageChange,
  onOpenGuide,
  onSubmit,
  submitting,
  policyNotice,
}: MemeEmojiRequestSectionProps) {
  return (
    <section className="meme-emoji-center" aria-label="밈모지 요청">
      <BrandLogo />
      <div className="meme-emoji-selected-summary" role="status">
        <span>선택한 밈 <b>{selectedMemeLabel || "선택해 주세요"}</b></span>
        <span>선택한 이모지 <b>{selectedEmojiLabel || "선택해 주세요"}</b></span>
      </div>

      <div className="meme-emoji-input-section">
        <FieldTitle guide="message" title="요청 사항" onOpenGuide={onOpenGuide} />
        <textarea
          value={message}
          onChange={(event) => onMessageChange(event.target.value)}
          aria-label="밈모지 요청 사항"
          placeholder="해당 이모지 표정 안에 원하는 밈 문구와 요청 사항을 입력합니다."
          rows={6}
        />
        <ContentTextFeedback value={message} fieldName="밈모지 요청 사항" description />
        {policyNotice}
        <button
          className="meme-emoji-action-button meme-emoji-request-button"
          type="button"
          disabled={submitting}
          onClick={onSubmit}
        >
          {submitting ? "요청 중..." : "밈모지 요청"}
        </button>
      </div>
    </section>
  );
}
