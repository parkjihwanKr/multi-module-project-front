import { useState } from "react";
import DomainHubPage from "../../../components/DomainHubPage";
import NotImplementedModal from "../../../components/NotImplementedModal";
import promotionHubIcon from "../../../asset/icon/hub/promotion.svg";
import { domainGuides } from "../../../constants/domainGuides";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";

const promotionLinks = [
  { badge: "NEW", title: "프로모션 등록", description: "새 프로모션을 등록합니다.", path: "/promotions/new" },
  { badge: "VIEW", title: "프로모션 페이지", description: "현재 진행 중인 프로모션을 볼 수 있습니다.", path: "/promotions/all" },
  { badge: "MY", title: "나의 프로모션", description: "등록한 프로모션과 진행 상태를 확인합니다.", path: "/promotions/my" },
  { badge: "RESULT", title: "프로모션 결과", description: "프로모션별 성과 결과를 확인합니다.", path: "/promotions/results" },
];

export default function PromotionHubPage() {
  const { authStatus, claims, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const aiItem = { badge: "AI", title: "프로모션 AI 분석", description: "AI 성과 분석 리포트를 확인합니다.", onClick: () => setIsOpen(true) };
  const finalImageSubmitItem = { badge: "FINAL", title: "프로모션 이미지 최종안 제출", description: "승인된 프로모션의 최종 이미지를 제출합니다.", path: "/promotions/final-submit" };
  const draftApprovalItem = { badge: "ADMIN", title: "프로모션 초안 승인", description: "초안 제출 프로모션을 검토하고 승인 여부를 결정합니다.", path: "/promotions/draft-approvals" };
  const adminFinalReviewItem = { badge: "ADMIN", title: "관리자 프로모션 최종안 승인", description: "요청자가 승인한 프로모션 최종안을 검토하고 승인 여부를 결정합니다.", path: "/promotions/admin/final-reviews" };
  const requesterFinalApprovalItem = { badge: "REQUESTER", title: "요청자의 프로모션 최종안 승인", description: "제출된 프로모션 최종안을 확인하고 승인 또는 반려합니다.", path: "/promotions/requester-final-approvals" };
  const roleValues = [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role];
  const canViewRequesterItems = hasAnyRole(authStatus, ["SELLER", "ROLE_SELLER"], ...roleValues);
  const canViewAdminItems = hasAnyRole(authStatus, ["ADMIN", "ROLE_ADMIN"], ...roleValues);
  const canSubmitFinalImage = hasAnyRole(authStatus, ["ILLUSTRATOR", "ROLE_ILLUSTRATOR"], ...roleValues);
  return (
    <>
      <DomainHubPage title="프로모션" description="프로모션 등록과 성과 관리 메뉴를 선택해 주세요." icon={promotionHubIcon} guide={{ title: domainGuides.promotion.title, description: domainGuides.promotion.description, path: "/promotions/guide" }} items={[...promotionLinks, ...(canViewAdminItems ? [draftApprovalItem, adminFinalReviewItem] : []), ...(canSubmitFinalImage ? [finalImageSubmitItem] : []), ...(canViewRequesterItems ? [requesterFinalApprovalItem] : []), aiItem]} />
      {isOpen && <NotImplementedModal title={aiItem.title} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function hasAnyRole(authStatus: string, allowedRoles: string[], ...roles: unknown[]): boolean {
  const normalizedAllowedRoles = new Set(allowedRoles.map((role) => role.toUpperCase()));
  return authStatus === "authenticated"
    && roles.some((role) => normalizedAllowedRoles.has(String(role ?? "").trim().toUpperCase()));
}
