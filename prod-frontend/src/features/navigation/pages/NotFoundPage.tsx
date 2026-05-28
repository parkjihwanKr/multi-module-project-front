import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";

export default function NotFoundPage() {
  return (
    <SiteLayout>
      <section className="error-page error-page-not-found" aria-labelledby="not-found-page-title">
        <span className="error-page-code">404</span>
        <h1 id="not-found-page-title">페이지를 찾을 수 없습니다.</h1>
        <p>요청한 주소가 변경되었거나, 존재하지 않는 페이지입니다.</p>
        <div className="error-page-actions">
          <Link to="/">홈으로 이동</Link>
          <Link to="/products">상품 보기</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
