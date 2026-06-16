import DomainHubPage from "../../../components/DomainHubPage";
import mememojiHubIcon from "../../../asset/icon/hub/mememoji.svg";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";

const commonLinks = [
  { badge: "NEW", title: "커스텀 밈모지 등록", description: "밈과 이모지를 조합한 밈모지를 요청합니다.", path: "/meme-emojis/new" },
  { badge: "MY", title: "나의 이모지/밈모지", description: "등록한 커스텀 리소스를 확인합니다.", path: "/custom-emojis/my" },
  { badge: "STATUS", title: "내가 등록한 밈모지 등록 현황", description: "등록 요청부터 최종안 승인까지 진행 상태를 확인합니다.", path: "/custom-emojis/registrations" },
  { badge: "ANALYSIS", title: "내가 등록한 이모지/밈모지 분석", description: "나의 커스텀 리소스 성과를 분석합니다.", path: "/custom-emojis/analytics" },
  { badge: "REQUEST", title: "커스텀 밈모지 요청 현황", description: "일러스트레이터에게 배정된 밈모지 요청을 확인합니다.", path: "/custom-emojis/requests" },
];

export default function CustomMemeEmojiHubPage() {
  const { canReviewAdminMemeEmoji, canReviewOwnerFinal } = useMemeEmojiPermissions();
  const reviewLinks = [
    ...(canReviewAdminMemeEmoji
      ? [
          { badge: "ADMIN", title: "초안 승인", description: "등록된 밈모지 초안을 검토하고 승인합니다.", path: "/custom-emojis/admin/draft-reviews/MEME-REQ-202606-002" },
          { badge: "ADMIN", title: "최종안 승인", description: "제출된 밈모지 최종안을 이미지별로 검토합니다.", path: "/custom-emojis/admin/final-reviews/MEME-REG-202606-003" },
        ]
      : []),
  ];

  return <DomainHubPage
      title="커스텀 이모지"
      description="커스텀 이모지와 밈모지 메뉴를 선택해 주세요."
      icon={mememojiHubIcon}
      items={[...commonLinks, ...reviewLinks]}
  />;
}
