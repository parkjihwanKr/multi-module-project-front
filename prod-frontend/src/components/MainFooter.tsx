export default function MainFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <section className="footer-column" aria-labelledby="footer-policy-title">
          <h2 id="footer-policy-title">정책 및 지원</h2>
          <nav className="footer-links" aria-label="푸터 약관">
            <a href="/terms">이용약관</a>
            <a href="/privacy">개인정보처리방침</a>
            <a href="/guide">이용 가이드</a>
            <a href="/support">고객센터</a>
          </nav>
        </section>

        <section className="footer-column" aria-labelledby="footer-company-title">
          <h2 id="footer-company-title">사업자 정보</h2>
          <dl className="footer-business">
            <div>
              <dt>상호명</dt>
              <dd>밈커머스 주식 회사</dd>
            </div>
            <div>
              <dt>대표자</dt>
              <dd>홍길동</dd>
            </div>
            <div>
              <dt>사업자등록번호</dt>
              <dd>000-00-00000</dd>
            </div>
            <div>
              <dt>통신판매업</dt>
              <dd>제2026-서울강남-0000호</dd>
            </div>
          </dl>
        </section>

        <section className="footer-column" aria-labelledby="footer-contact-title">
          <h2 id="footer-contact-title">고객 안내</h2>
          <dl className="footer-business">
            <div>
              <dt>주소</dt>
              <dd>서울특별시 강남구 테헤란로 000</dd>
            </div>
            <div>
              <dt>이메일</dt>
              <dd>support@memecommerce.example</dd>
            </div>
            <div>
              <dt>고객센터</dt>
              <dd>02-0000-0000</dd>
            </div>
            <div>
              <dt>개인정보보호책임자</dt>
              <dd>김커머스</dd>
            </div>
          </dl>
        </section>

        <div className="footer-bottom">
          <p>호스팅서비스제공자: MemeCommerce Cloud</p>
          <small>© 2026. MemeCommerce Inc. All rights reserved.</small>
        </div>
      </div>
    </footer>
  );
}
