import { Link } from "react-router-dom";
import { myPageSellerAssets } from "../constants/myPage";

export default function MyPageSellerActivity({ productCount }: { productCount?: number }) {
  return (
    <section className="my-page-panel my-page-seller-card">
      <div className="my-page-section-title">
        <h2>판매자 활동 현황</h2>
        <Link to="/products/my">자세히 보기 &gt;</Link>
      </div>
      <div className="my-page-product-count">
        <div>
          <span>등록 상품 수</span>
          <strong>
            {productCount ?? 12}<small>개</small>
          </strong>
        </div>
        <img src={myPageSellerAssets.storeIcon} alt="" />
      </div>
      <div className="my-page-performance">
        <strong>
          프로모션 성과 <small>(최근 30일)</small>
        </strong>
        <dl>
          <div>
            <dt>
              <img src={myPageSellerAssets.chartIcon} alt="" /> 조회수
            </dt>
            <dd>12,345</dd>
          </div>
          <div>
            <dt>판매수</dt>
            <dd>356</dd>
          </div>
          <div>
            <dt>총 매출</dt>
            <dd>1,234,500원</dd>
          </div>
        </dl>
      </div>
      <Link className="my-page-primary-button" to="/products/my">
        상품 관리하기
      </Link>
    </section>
  );
}
