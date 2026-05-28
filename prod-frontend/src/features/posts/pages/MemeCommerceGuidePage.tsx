import SiteLayout from "../../../components/SiteLayout";

export default function MemeCommerceGuidePage() {
  return (
    <SiteLayout>
      <article className="guide-post" aria-labelledby="guide-post-title">
        <header>
          <span>MemeCommerce Guide</span>
          <h1 id="guide-post-title">MemeCommerce 사용 가이드 라인</h1>
          <p>상품 탐색부터 밈모지 제작, 프로모션 등록까지 기본 사용 흐름을 안내합니다.</p>
        </header>

        <div className="guide-post-content">
          <section>
            <h2>1. 상품 둘러보기</h2>
            <p>메인 화면의 카테고리와 베스트 상품 영역에서 원하는 상품을 빠르게 확인할 수 있습니다.</p>
          </section>
          <section>
            <h2>2. 밈모지 만들기</h2>
            <p>밈모지 제작 페이지에서 문구와 이모지를 조합해 MemeCommerce 전용 콘텐츠를 만들어 보세요.</p>
          </section>
          <section>
            <h2>3. 프로모션 등록</h2>
            <p>새 프로모션을 등록하면 이벤트나 추천 상품을 메인 배너 흐름에 맞춰 소개할 수 있습니다.</p>
          </section>
        </div>
      </article>
    </SiteLayout>
  );
}
