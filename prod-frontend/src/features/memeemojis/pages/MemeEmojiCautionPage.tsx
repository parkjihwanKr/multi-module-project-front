import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DomainGuidePage from "../../../components/DomainGuidePage";

const policyItems = [
  {
    title: "선택한 리소스 확인",
    description: "등록 전에 사용할 밈과 이모지를 확인해 주세요. 밈모지 요청에는 밈과 이모지를 각각 하나씩 선택합니다.",
  },
  {
    title: "권리 및 이용 정책",
    description: "본인이 이용 권한을 가진 밈과 이모지만 사용해야 하며, 타인의 저작권·상표권·초상권 등 권리를 침해하는 요청은 등록할 수 없습니다.",
  },
  {
    title: "금지 콘텐츠",
    description: "욕설, 혐오·차별 표현, 성적 콘텐츠, 개인정보, 타인 비방 또는 불법적인 내용을 포함할 수 없습니다.",
  },
  {
    title: "요청 내용 작성",
    description: "원하는 표정, 문구, 말투와 사용 맥락을 구체적으로 작성해 주세요. 불명확한 요청은 검토 또는 제작 과정에서 반려될 수 있습니다.",
  },
  {
    title: "검토 및 처리",
    description: "등록된 초안과 최종안은 운영 정책에 따라 검토됩니다. 정책에 맞지 않는 경우 수정 요청 또는 반려될 수 있습니다.",
  },
];

export default function MemeEmojiCautionPage() {
  const navigate = useNavigate();
  const [isAgreed, setIsAgreed] = useState(false);

  return (
    <DomainGuidePage
      eyebrow="MEME EMOJI POLICY"
      title="커스텀 밈모지 등록 전 주의사항"
      description="안전하고 즐거운 커스텀 밈모지 등록을 위해 아래 정책을 확인해 주세요."
      items={policyItems}
    >
        <label className="meme-emoji-caution-agreement">
          <input type="checkbox" checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)} />
          <span>위 커스텀 밈모지 등록 주의사항 및 운영 정책을 확인하고 동의합니다.</span>
        </label>

        <div className="meme-emoji-caution-actions">
          <button type="button" onClick={() => navigate("/custom-emojis")}>취소</button>
          <button type="button" disabled={!isAgreed} onClick={() => navigate("/meme-emojis/new")}>등록 페이지로 이동</button>
        </div>
    </DomainGuidePage>
  );
}
