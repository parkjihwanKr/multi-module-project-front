import { useState } from "react";
import DomainHubPage from "../../../components/DomainHubPage";
import NotImplementedModal from "../../../components/NotImplementedModal";
import promotionHubIcon from "../../../asset/icon/hub/promotion.svg";

const promotionLinks = [
  { badge: "NEW", title: "프로모션 등록", description: "새 프로모션을 등록합니다.", path: "/promotions/new" },
  { badge: "MY", title: "나의 프로모션", description: "등록한 프로모션과 진행 상태를 확인합니다.", path: "/promotions/my" },
  { badge: "RESULT", title: "프로모션 결과", description: "프로모션별 성과 결과를 확인합니다.", path: "/promotions/results" },
];

export default function PromotionHubPage() {
  const [isOpen, setIsOpen] = useState(false);
  const aiItem = { badge: "AI", title: "프로모션 AI 분석", description: "AI 성과 분석 리포트를 확인합니다.", onClick: () => setIsOpen(true) };
  return (
    <>
      <DomainHubPage title="프로모션" description="프로모션 등록과 성과 관리 메뉴를 선택해 주세요." icon={promotionHubIcon} items={[...promotionLinks, aiItem]} />
      {isOpen && <NotImplementedModal title={aiItem.title} onClose={() => setIsOpen(false)} />}
    </>
  );
}
