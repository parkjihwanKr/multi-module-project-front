import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";

export default function ForbiddenPage() {
  return (
    <SiteLayout>
      <section className="error-page error-page-forbidden" aria-labelledby="forbidden-page-title">
        <span className="error-page-code">403</span>
        <h1 id="forbidden-page-title">접근 권한이 없습니다.</h1>
        <p>요청한 페이지를 볼 수 있는 권한이 없거나, 로그인이 필요한 화면입니다.</p>
        <div className="error-page-actions">
          <Link to="/">홈으로 이동</Link>
          <Link to="/login">로그인</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
