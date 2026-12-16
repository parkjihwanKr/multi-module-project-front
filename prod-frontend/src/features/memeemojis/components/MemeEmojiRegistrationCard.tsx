import { useState } from "react";
import { useNavigate } from "react-router-dom";
import menuVerticalDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import ActionDropdown, { type ActionDropdownItem } from "../../../components/ActionDropdown";
import CardSummary from "../../../components/CardSummary";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import { memeEmojiRegistrationStatusMeta, type MemeEmojiRegistrationStatus } from "../constants/memeEmojiRegistrationStatus";
import type { MemeEmojiSummary } from "../types";

type MemeEmojiRegistrationCardProps = {
  item: MemeEmojiSummary;
  canReviewAdminDraft: boolean;
  canReviewIllustratorDraft: boolean;
  canSubmitFinal: boolean;
  canReviewAdminFinal: boolean;
};

export default function MemeEmojiRegistrationCard({
  item,
  canReviewAdminDraft,
  canReviewIllustratorDraft,
  canSubmitFinal,
  canReviewAdminFinal,
}: MemeEmojiRegistrationCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const meta = memeEmojiRegistrationStatusMeta[item.status as MemeEmojiRegistrationStatus] ?? { label: item.status, icon: summaryAllIcon };
  const closeMenuAndNavigate = (path: string) => {
    setIsMenuOpen(false);
    navigate(path);
  };
  const closeMenuAndShowNotImplemented = () => {
    setIsMenuOpen(false);
    showStandardResponseSuccess("아직 미구현 상태입니다.");
  };
  const menuItems: ActionDropdownItem[] = [{
    key: "detail",
    label: "상세 조회",
    onClick: closeMenuAndShowNotImplemented,
  }];
  if (item.status === "FINAL_SUBMIT") {
    menuItems.push({
      key: "requester-final-approval",
      label: "최종안 1차 검토",
      onClick: () => closeMenuAndNavigate(`/custom-emojis/requester-final-approvals/${encodeURIComponent(item.id)}`),
    });
  }
  if (item.status === "PAYMENT_PENDING") {
    menuItems.push({
      key: "meme-emoji-payment",
      label: "밈모지 결제",
      onClick: () => closeMenuAndNavigate(`/checkout?productId=${encodeURIComponent(item.id)}&targetType=MEME-EMOJI-REGISTRATION&quantity=1`),
    });
  }
  const nextStatusAction = getNextStatusAction({ status: item.status, canReviewAdminDraft, canReviewIllustratorDraft, canSubmitFinal, canReviewAdminFinal, id: item.id });

  if (nextStatusAction) {
    menuItems.push({ key: nextStatusAction.status, label: nextStatusAction.label, onClick: () => closeMenuAndNavigate(nextStatusAction.path) });
  }

  return <CardSummary
    className="meme-registration-card"
    icon={meta.icon}
    label={meta.label}
    onClick={closeMenuAndShowNotImplemented}
    value={item.name}
    menu={<>
      <button type="button" className="meme-registration-card-menu-trigger" aria-label={`${item.name} 작업 메뉴`} aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((current) => !current)}>
        <img src={menuVerticalDotsIcon} alt="" aria-hidden="true" />
      </button>
      {isMenuOpen ? <ActionDropdown items={menuItems} /> : null}
    </>}
  />;
}

function getNextStatusAction({
  status,
  canReviewAdminDraft,
  canReviewIllustratorDraft,
  canSubmitFinal,
  canReviewAdminFinal,
  id,
}: {
  status: string;
  canReviewAdminDraft: boolean;
  canReviewIllustratorDraft: boolean;
  canSubmitFinal: boolean;
  canReviewAdminFinal: boolean;
  id: string;
}): { status: MemeEmojiRegistrationStatus; label: string; path: string } | null {
  const encodedId = encodeURIComponent(id);

  if ((status === "REVIEW_PENDING" || status === "DRAFT_ILLUSTRATOR_APPROVED") && canReviewAdminDraft) {
    return { status: "DRAFT_ADMIN_APPROVED", label: "관리자 초안 승인", path: `/admin/meme-emojis/draft-reviews/${encodedId}` };
  }
  if ((status === "REVIEW_PENDING" || status === "DRAFT_ADMIN_APPROVED") && canReviewIllustratorDraft) {
    return { status: "DRAFT_ILLUSTRATOR_APPROVED", label: "작가 초안 승인", path: `/custom-emojis/draft-reviews/${encodedId}` };
  }
  if (status === "DRAFT_APPROVED" && canSubmitFinal) {
    return { status: "FINAL_SUBMIT", label: "최종안 제출", path: `/custom-emojis/final-submissions/${encodedId}` };
  }
  if ((status === "FINAL_PENDING" || status === "FINAL_SUBMIT") && canReviewAdminFinal) {
    return { status: "FINAL_ADMIN_APPROVED", label: "관리자 최종 승인", path: `/admin/meme-emojis/final-reviews/${encodedId}` };
  }

  return null;
}
