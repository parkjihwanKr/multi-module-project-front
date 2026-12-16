import DomainHubPage from "../../../components/DomainHubPage";
import mememojiHubIcon from "../../../asset/icon/hub/mememoji.svg";
import { domainGuides } from "../../../constants/domainGuides";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";

const commonLinks = [
  { badge: "NEW", title: "커스텀 밈모지 등록", description: "밈과 이모지를 조합한 밈모지를 요청합니다.", path: "/meme-emojis/caution" },
  { badge: "MY", title: "나의 이모지/밈모지", description: "내가 구매했거나 등록한 이모지와 밈모지를 확인합니다.", path: "/custom-emojis/my" },
  { badge: "STATUS", title: "내가 등록한 이모지/밈모지 등록 현황", description: "내가 등록한 이모지와 밈모지의 검수·승인 상태를 확인합니다.", path: "/custom-emojis/registrations" },
  { badge: "ANALYSIS", title: "내가 등록한 이모지/밈모지 분석", description: "나의 커스텀 리소스 성과를 분석합니다.", path: "/custom-emojis/analytics" },
  { badge: "REQUEST", title: "커스텀 밈모지 요청 현황", description: "일러스트레이터에게 배정된 밈모지 요청을 확인합니다.", path: "/custom-emojis/requests" },
];

export default function CustomMemeEmojiHubPage() {
  const {
    canReviewAdminMemeEmoji,
    canReviewIllustratorDraft,
    canSubmitMemeEmojiFinal,
    canReviewOwnerFinal,
  } = useMemeEmojiPermissions();
  const illustratorLinks = canReviewIllustratorDraft
    ? [
        { badge: "REVIEW", title: "밈모지 초안 승인", description: "배정된 밈모지 초안을 검토하고 승인 또는 반려합니다.", path: "/custom-emojis/draft-reviews" },
      ]
    : [];
  const finalSubmissionLinks = canSubmitMemeEmojiFinal
    ? [
        { badge: "SUBMIT", title: "밈모지 최종안 제출", description: "초안 승인된 밈모지에 최종 이미지를 등록하고 제출합니다.", path: "/custom-emojis/final-submissions" },
      ]
    : [];
  const requesterFinalApprovalLinks = canReviewOwnerFinal
    ? [
        { badge: "REQUESTER", title: "요청자의 1차 승인안 제출", description: "제출된 밈모지 최종안을 검토하고 판매 정보를 확정합니다.", path: "/custom-emojis/requester-final-approvals" },
      ]
    : [];
  const reviewLinks = canReviewAdminMemeEmoji
    ? [
        { badge: "ADMIN", title: "초안 승인", description: "등록된 밈모지 초안을 검토하고 승인합니다.", path: "/admin/meme-emojis/draft-reviews" },
        { badge: "ADMIN", title: "최종안 승인", description: "제출된 밈모지 최종안을 이미지별로 검토합니다.", path: "/admin/meme-emojis/final-reviews" },
      ]
    : [];

  return (
    <DomainHubPage
      title="커스텀 이모지"
      description="커스텀 이모지와 밈모지 메뉴를 선택해 주세요."
      icon={mememojiHubIcon}
      guide={{ title: domainGuides.memeEmoji.title, description: domainGuides.memeEmoji.description, path: "/custom-emojis/guide" }}
      items={[...commonLinks, ...illustratorLinks, ...finalSubmissionLinks, ...requesterFinalApprovalLinks, ...reviewLinks]}
    />
  );
}
