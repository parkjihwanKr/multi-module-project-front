import adminIcon from "../../../asset/logo/notification-cat.png";
import DomainHubPage from "../../../components/DomainHubPage";

export default function AdminHubPage() {
  return (
    <DomainHubPage
      title="관리자"
      description="운영 현황과 발송 도구를 한 곳에서 확인합니다."
      icon={adminIcon}
      items={[
        { badge: "DOMAIN_HEALTH_CHECK", title: "모든 영역의 헬스 체크",
          description: "검수 대기 중인 상품을 확인하고 처리합니다.", path: "/health-check" },
        { badge: "PRODUCTS", title: "상품 검수 페이지",
          description: "검수 대기 중인 상품을 확인하고 처리합니다.", path: "/products/reviews" },
        { badge: "ORDERS", title: "상품, 주문 분석 페이지",
          description: "상품 주문 흐름과 판매 데이터를 확인합니다.", path: "/admin/order-analysis" },
        { badge: "BUG", title: "버그 리포트",
          description: "사용자 제보와 오류 내역을 확인합니다.", path: "/admin/bug-reports" },
        { badge: "PROMO", title: "프로모션 현황",
          description: "프로모션 등록과 진행 상태를 확인합니다.", path: "/admin/promotions" },
        { badge: "NOTICE", title: "전체 알림 발송",
          description: "전체 사용자 대상 알림을 작성합니다.", path: "/admin/notifications" },
      ]}
    />
  );
}
