import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import type { MemeEmojiGuideType } from "../types";

const guideContent: Record<MemeEmojiGuideType, { title: string; items: string[] }> = {
  main: {
    title: "주의사항",
    items: [
      "원하는 밈과 이모지를 각각 선택해 주세요.",
      "밈모지 요청에서는 하나의 밈과 하나의 이모지만 선택할 수 있습니다.",
      "요청 사항에는 상황, 말투, 사용 맥락을 적어주세요.",
      "비속어, 혐오 표현, 개인정보는 제외해 주세요.",
    ],
  },
  draft: {
    title: "AI 초안 생성 주의사항",
    items: [
      "초안 입력에는 만들고 싶은 분위기나 상황을 짧게 적어주세요.",
      "초안 만들기를 누르면 선택한 밈과 이모지 정보를 조합해 요청 사항에 반영합니다.",
      "현재 초안 생성은 실제 AI 호출이 아닌 프론트엔드 임시 문장 생성입니다.",
    ],
  },
  message: {
    title: "요청 사항 주의사항",
    items: [
      "최종 제작자가 이해할 수 있도록 문구, 감정, 사용 맥락을 구체적으로 적어주세요.",
      "개인정보나 타인 비방 표현은 포함하지 말아주세요.",
      "AI 초안을 수정해도 되고, 직접 작성해도 됩니다.",
    ],
  },
};

type MemeEmojiGuidelineModalProps = {
  guide: MemeEmojiGuideType;
  onClose: () => void;
};

export default function MemeEmojiGuidelineModal({ guide, onClose }: MemeEmojiGuidelineModalProps) {
  const content = guideContent[guide];

  return (
    <HeaderModal labelledBy="meme-emoji-guideline-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="meme-emoji-guideline-title">{content.title}</h2>
        <button type="button" aria-label="주의사항 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>

      <ul className="alarm-list">
        {content.items.map((guideline) => (
          <li key={guideline}>
            <strong>{guideline}</strong>
          </li>
        ))}
      </ul>
    </HeaderModal>
  );
}
