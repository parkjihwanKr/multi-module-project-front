import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";

const promotionLinks = [
  {
    badge: "NEW",
    title: "프로모션 등록",
    description: "새 프로모션 제목, 안내 문구, 기간을 등록합니다.",
    path: "/promotions/new",
  },
  {
    badge: "MY",
    title: "나의 프로모션 보기",
    description: "내가 등록한 프로모션 목록과 진행 상태를 확인합니다.",
    path: "/promotions/my",
  },
  {
    badge: "RESULT",
    title: "프로모션 결과 보기",
    description: "프로모션별 노출, 참여, 전환 결과를 확인합니다.",
    path: "/promotions/results",
  },
  {
    badge: "AI",
    title: "프로모션 AI 분석 결과 보기",
    description: "프로모션 성과를 AI 요약과 개선 제안으로 확인합니다.",
    path: "/promotions/ai-analysis",
  },
];

export default function PromotionsPage() {
  return (
    <SiteLayout>
      <section className="custom-emojis-page" aria-labelledby="promotions-title">
        <header>
          <h1 id="promotions-title">프로모션</h1>
          <p>프로모션을 등록하고 결과와 분석 리포트를 확인할 수 있습니다.</p>
        </header>
        <div className="custom-emojis-grid">
          {promotionLinks.map((item) => (
            <Link className="custom-emoji-card" key={item.path} to={item.path}>
              <span aria-hidden="true">{item.badge}</span>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
