// src/features/devPanel/pages/ProductsPage.tsx
import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import {useDevPanel} from "../hooks/useDevPanel";
import ProductGrid from "../components/products/ProductGrid";
import {useCallback, useEffect, useState} from "react";

type Props = { mine?: boolean }; // 기본 false = 전체, true = 내 상품

export default function ProductsPage({ mine = false }: Props) {
  const { onLogin, onLogout } = useDevPanel();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 200);
    };
    onScroll(); // 초기 호출(리프레시 직후 위치 반영)
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl md:text-4xl font-extrabold text-center">
              {mine ? "나의 상품 리스트" : "모든 상품"}
            </h1>
          </div>
          <ProductGrid mine={mine} pageSize={20} />
          {showScrollTop && (
              <button
                  type="button"
                  onClick={scrollToTop}
                  className="
            fixed bottom-6 right-6 z-50
            rounded-full shadow-lg
            px-4 py-3
            bg-black/80 text-white
            hover:bg-black
            focus:outline-none focus:ring-2 focus:ring-white/50
            transition
          "
                  aria-label="맨 위로"
                  title="맨 위로"
              >
                ↑ 맨 위로
              </button>
          )}
        </div>
      </AppLayout>
  );
}
