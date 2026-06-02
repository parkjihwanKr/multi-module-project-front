import SiteLayout from "../../../components/SiteLayout";
import { sellerOrderAnalyses } from "../constants/mockOrders";

export default function SellerOrderAiAnalysisPage() {
  return (
    <SiteLayout>
      <section className="orders-page" aria-labelledby="seller-order-ai-analysis-title">
        <header>
          <h1 id="seller-order-ai-analysis-title">나의 상품 주문 페이지 AI 분석</h1>
          <p>내 상품 주문과 리뷰 흐름을 AI 분석 카드 형태로 확인합니다.</p>
        </header>

        <ul className="orders-list">
          {sellerOrderAnalyses.map((analysis) => (
            <li key={analysis.id}>
              <div className="order-thumb" aria-hidden="true">
                {analysis.imageLabel}
              </div>
              <div>
                <strong>{analysis.title}</strong>
                <span>{analysis.metric}</span>
                <p>{analysis.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </SiteLayout>
  );
}
