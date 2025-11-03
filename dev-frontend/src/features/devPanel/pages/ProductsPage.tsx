import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { useDevPanel } from "../hooks/useDevPanel";
import ProductGrid from "../components/products/ProductGrid";
import ScrollToTopButton from "../components/common/ScrollToTopButton";

type Props = { mine?: boolean }; // 기본 false = 전체, true = 내 상품

export default function ProductsPage({ mine = false }: Props) {
  const { onLogin, onLogout } = useDevPanel();

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        {/* 고정 Header(h-14)/Footer(h-12)와 겹치지 않도록 상하 패딩 */}
        <div className="px-6 pt-16 pb-14">
          {/* 제목 중앙 정렬 */}
          <div className="mb-6">
            <h1 className="text-3xl md:text-4xl font-extrabold text-center">
              {mine ? "나의 상품 리스트" : "모든 상품"}
            </h1>
          </div>

          <ProductGrid mine={mine} pageSize={20} />
        </div>
        <ScrollToTopButton threshold={200} />
      </AppLayout>
  );
}
