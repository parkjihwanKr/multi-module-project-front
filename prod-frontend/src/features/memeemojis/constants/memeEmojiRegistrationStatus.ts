import summaryActiveIcon from "../../../asset/icon/promotion/summary-active.svg";
import summaryCancelledIcon from "../../../asset/icon/promotion/summary-cancelled.svg";
import summaryCostIcon from "../../../asset/icon/promotion/summary-cost.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryRejectedIcon from "../../../asset/icon/promotion/summary-rejected.svg";
import summaryRequestedIcon from "../../../asset/icon/promotion/summary-requested.svg";
import summaryReviewIcon from "../../../asset/icon/promotion/summary-review.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import draftReviewIcon from "../../../asset/icon/memeemoji/registration-draft-review.svg";
import illustratorDraftApprovedIcon from "../../../asset/icon/memeemoji/registration-illustrator-draft-approved.svg";
import draftApprovedIcon from "../../../asset/icon/memeemoji/registration-draft-approved.svg";
import finalPendingIcon from "../../../asset/icon/memeemoji/registration-final-pending.svg";
import finalAdminApprovedIcon from "../../../asset/icon/memeemoji/registration-final-admin-approved.svg";
import finalOwnerApprovedIcon from "../../../asset/icon/memeemoji/registration-final-owner-approved.svg";
import registrationActiveIcon from "../../../asset/icon/memeemoji/registration-active.svg";

export const MEME_EMOJI_REGISTRATION_PAGE_SIZE = 6;

export const memeEmojiRegistrationStatusMeta = {
  REVIEW_PENDING: { label: "초안 검토", icon: draftReviewIcon },
  DRAFT_ADMIN_APPROVED: { label: "관리자 초안 승인", icon: summaryRequestedIcon },
  DRAFT_ILLUSTRATOR_APPROVED: { label: "작가 초안 승인", icon: illustratorDraftApprovedIcon },
  DRAFT_APPROVED: { label: "초안 승인", icon: draftApprovedIcon },
  PAYMENT_PENDING: { label: "결제 대기", icon: summaryPaymentPendingIcon },
  PAYMENT_CONFIRMED: { label: "결제 완료", icon: summaryCostIcon },
  FINAL_PENDING: { label: "최종안 대기", icon: finalPendingIcon },
  FINAL_SUBMIT: { label: "최종안 제출", icon: summaryScheduledIcon },
  FINAL_ADMIN_APPROVED: { label: "관리자 최종 승인", icon: finalAdminApprovedIcon },
  FINAL_OWNER_APPROVED: { label: "등록자 최종 승인", icon: finalOwnerApprovedIcon },
  ACTIVE: { label: "등록 완료", icon: registrationActiveIcon },
  COMING_SOON: { label: "출시 예정", icon: summaryScheduledIcon },
  ON_SALE: { label: "판매 중", icon: summaryCostIcon },
  SALE_ENDED: { label: "판매 종료", icon: summaryEndedIcon },
  DRAFT_REJECTED: { label: "초안 반려", icon: summaryRejectedIcon },
  FINAL_REJECTED: { label: "최종안 반려", icon: summaryRejectedIcon },
  DELETED: { label: "삭제됨", icon: summaryCancelledIcon },
} as const;

export type MemeEmojiRegistrationStatus = keyof typeof memeEmojiRegistrationStatusMeta;

export const memeEmojiDraftApprovalSteps: MemeEmojiRegistrationStatus[] = ["DRAFT_ADMIN_APPROVED", "DRAFT_ILLUSTRATOR_APPROVED"];
export const memeEmojiFinalApprovalSteps: MemeEmojiRegistrationStatus[] = ["FINAL_ADMIN_APPROVED", "FINAL_OWNER_APPROVED"];
export const memeEmojiRegistrationFlowSteps: MemeEmojiRegistrationStatus[] = [
  "REVIEW_PENDING", "DRAFT_APPROVED", "FINAL_PENDING", "FINAL_SUBMIT", "PAYMENT_PENDING", "PAYMENT_CONFIRMED", "ACTIVE",
];
