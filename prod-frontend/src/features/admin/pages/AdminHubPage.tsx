import adminIcon from "../../../asset/mascots/mascot-cat-11.png";
import DomainHubPage from "../../../components/DomainHubPage";
import { domainGuides } from "../../../constants/domainGuides";
import { useMemeEmojiPermissions } from "../../memeemojis/hooks/useMemeEmojiPermissions";

export default function AdminHubPage() {
  const { canReviewAdminMemeEmoji } = useMemeEmojiPermissions();
  const memeEmojiReviewItems = canReviewAdminMemeEmoji
    ? [
        {
          badge: "MEME EMOJI",
          title: "밈모지 초안 승인",
          description: "검토 대기 중인 밈모지 초안을 승인하거나 반려합니다.",
          path: "/admin/meme-emojis/draft-reviews",
        },
        {
          badge: "MEME EMOJI",
          title: "밈모지 최종안 승인",
          description: "제출된 밈모지 최종 이미지를 검토하고 승인합니다.",
          path: "/admin/meme-emojis/final-reviews",
        },
      ]
    : [];

  return (
    <DomainHubPage
      title="관리자"
      description="운영 현황과 발송 도구를 한 곳에서 확인합니다."
      icon={adminIcon}
      guide={{ title: domainGuides.admin.title, description: domainGuides.admin.description, path: "/admin/guide" }}
      items={[
        { badge: "정산", title: "판매 정산", description: "판매자 정산, 수동 지급 기록 및 배송 후 환불을 관리합니다.", path: "/admin/settlements" },
        { badge: "HEALTH CHECK", title: "헬스 체크",
          description: "인프라 헬스 체크를 확인합니다.", path: "/health-check" },
        { badge: "MEME", title: "밈 생성",
          description: "최신 밈을 추가합니다.", path: "/meme" },
        { badge: "MEMES", title: "밈 관리 페이지",
          description: "모든 밈을 확인합니다.", path: "/memes" },
        { badge: "PRODUCTS", title: "상품 검수 페이지",
          description: "검수 대기 중인 상품을 확인하고 처리합니다.", path: "/products/reviews" },
        { badge: "ORDERS", title: "상품, 주문 분석 페이지",
          description: "상품 주문 흐름과 판매 데이터를 확인합니다.", path: "/admin/order-analysis" },
        { badge: "BUG", title: "버그 리포트",
          description: "사용자 제보와 오류 내역을 확인합니다.", path: "/admin/bug-reports" },
        { badge: "PROMOTIONS", title: "프로모션 현황",
          description: "프로모션 등록과 진행 상태를 확인합니다.", path: "/admin/promotions" },
        { badge: "NOTICE", title: "전체 알림 발송",
          description: "전체 사용자 대상 알림을 작성합니다.", path: "/admin/notifications" },
        ...memeEmojiReviewItems,
      ]}
    />
  );
}
