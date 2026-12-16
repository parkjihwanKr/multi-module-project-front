import { useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import StatusBadge from "../../../components/StatusBadge";
import cardViewIcon from "../../../asset/icon/posts/post-card-view.svg";
import tableViewIcon from "../../../asset/icon/posts/post-table-view.svg";
import { promotionTypeLabels } from "../constants/promotionDisplay";
import { useActivePromotions } from "../hooks/useActivePromotions";
import "../styles/promotionsPage.css";

type DisplayMode = "card" | "table";

export default function PromotionsPage() {
  const [mode, setMode] = useState<DisplayMode>("card");
  return <SiteLayout>
    <section className="posts-page promotions-page" aria-labelledby="promotions-page-title">
      <div className="posts-title-row">
        <h1 id="promotions-page-title">프로모션 페이지</h1>
        <p className="promotions-page-description">현재 진행 중인 프로모션을 볼 수 있습니다.</p>
        <div className="posts-toolbar">
          <nav className="posts-view-tabs" aria-label="프로모션 보기 범위">
            <Link className="is-active" aria-current="page" to="/promotions/all">진행 중인 프로모션</Link>
            <Link to="/promotions/my">나의 프로모션</Link>
          </nav>
          <button className="posts-display-toggle" type="button" aria-pressed={mode === "table"}
            aria-label={mode === "card" ? "목록형 보기로 전환" : "카드형 보기로 전환"}
            onClick={() => setMode(mode === "card" ? "table" : "card")}>
            <img src={mode === "card" ? tableViewIcon : cardViewIcon} alt="" aria-hidden="true" />
          </button>
        </div>
        <Link className="post-create-link" to="/promotions/new">프로모션 등록</Link>
      </div>
      <PromotionList key={mode} mode={mode} />
    </section>
  </SiteLayout>;
}

function PromotionList({ mode }: { mode: DisplayMode }) {
  const size = mode === "card" ? 5 : 20;
  const { items, currentPage, totalPages, isLoading, error, retry, goToPage } = useActivePromotions(size);
  return <>
    {isLoading ? <p className="promotions-page-message" role="status">프로모션을 불러오는 중입니다.</p> : null}
    {error ? <div className="promotions-page-message" role="alert"><p>{error}</p><button type="button" onClick={retry}>다시 시도</button></div> : null}
    {!isLoading && !error && items.length === 0 ? <p className="promotions-page-message" role="status">현재 진행 중인 프로모션이 없습니다.</p> : null}
    {!isLoading && !error && items.length > 0 ? mode === "table" ? (
      <div className="posts-table-wrap">
        <table className="posts-table">
          <caption className="sr-only">현재 진행 중인 프로모션 목록</caption>
          <thead><tr><th scope="col">번호</th><th scope="col">프로모션</th><th scope="col">유형</th><th scope="col">대상</th><th scope="col">기간</th><th scope="col">상태</th></tr></thead>
          <tbody>{items.map((item, index) => <tr key={item.id}>
            <td>{(currentPage - 1) * size + index + 1}</td>
            <td><Link className="post-title-link" to={`/promotions/${encodeURIComponent(item.id)}`}>{item.title || item.targetName || "프로모션"}</Link></td>
            <td>{promotionTypeLabels[item.type] ?? item.type}</td>
            <td>{item.targetName || item.targetId}</td>
            <td>{formatDate(item.startAt)} ~ {formatDate(item.endAt)}</td>
            <td><StatusBadge status={item.status} /></td>
          </tr>)}</tbody>
        </table>
      </div>
    ) : (
      <div className="posts-list">{items.map((item) => {
        const path = `/promotions/${encodeURIComponent(item.id)}`;
        return <article className="post-card" key={item.id}>
          <Link className="post-image-link" to={path} aria-label={`${item.title || "프로모션"} 상세 보기`}>
            <div className="post-image"><strong>{promotionTypeLabels[item.type] ?? item.type}</strong></div>
          </Link>
          <div className="post-body promotion-summary-body">
            <StatusBadge status={item.status} />
            <h2><Link className="post-title-link" to={path}>{item.title || item.targetName || "프로모션"}</Link></h2>
            <p className="promotion-summary-description">{item.description || "프로모션 상세 내용을 확인해 주세요."}</p>
            <dl className="promotion-summary-meta">
              <div><dt>대상</dt><dd>{item.targetName || item.targetId}</dd></div>
              <div><dt>기간</dt><dd>{formatDate(item.startAt)} ~ {formatDate(item.endAt)}</dd></div>
            </dl>
          </div>
        </article>;
      })}</div>
    ) : null}
    {!error ? <Pagination ariaLabel="프로모션 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={goToPage} /> : null}
  </>;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Seoul",
  }).format(date);
}
