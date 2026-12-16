import { useEffect, useState } from "react";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import TestEnvironmentNoticeModal from "../components/TestEnvironmentNoticeModal";
import TagSection from "../../categories/components/TagSection";
import OrderRankingSection from "../../orders/components/OrderRankingSection";
import BestProductsSection from "../../products/components/BestProductsSection";
import PromotionSection from "../../promotions/components/PromotionSection";

const noticeHiddenUntilKey = "memeowhub:test-environment-notice:hidden-until";
const oneDayMs = 24 * 60 * 60 * 1000;

export default function MainPage() {
  const { authStatus } = useAuth();
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setIsNoticeOpen(false);
      return;
    }
    try {
      const hiddenUntil = Number(localStorage.getItem(noticeHiddenUntilKey));
      setIsNoticeOpen(!Number.isFinite(hiddenUntil) || hiddenUntil <= Date.now());
    } catch {
      setIsNoticeOpen(true);
    }
  }, [authStatus]);

  const closeNotice = (hideForOneDay: boolean) => {
    if (hideForOneDay) {
      try {
        localStorage.setItem(noticeHiddenUntilKey, String(Date.now() + oneDayMs));
      } catch {
        // 저장소를 사용할 수 없어도 현재 안내는 닫는다.
      }
    }
    setIsNoticeOpen(false);
  };

  return (
    <SiteLayout className="main-page-shell">
      <main className="main-page">
        <PromotionSection />
        <TagSection />
        {/* 프로모션 조회 API는 재연결 전까지 비활성화한다. */}
        <BestProductsSection promotionsEnabled={false} />
        <OrderRankingSection />
      </main>
      {isNoticeOpen && authStatus === "authenticated" ? <TestEnvironmentNoticeModal onClose={closeNotice} /> : null}
    </SiteLayout>
  );
}
