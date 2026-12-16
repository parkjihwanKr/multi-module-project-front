import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import DomainGuidePage from "../../../components/DomainGuidePage";
import DomainHubPage from "../../../components/DomainHubPage";
import postHubIcon from "../../../asset/icon/hub/post.svg";
import { domainGuides } from "../../../constants/domainGuides";

const guidePath = "/posts/memeowhub-guide";
const categories = [
  { key: "common", badge: "COMMON", title: "공통", path: "/login", action: "로그인 화면" },
  { key: "product", badge: "PRODUCT", title: "상품", path: "/products", action: "상품 둘러보기" },
  { key: "order", badge: "ORDER", title: "주문·결제·환불", path: "/orders", action: "주문 관리" },
  { key: "meme", badge: "MEME", title: "밈", path: "/memes", action: "밈 관리 · 권한 필요" },
  { key: "memeEmoji", badge: "MEME EMOJI", title: "이모지·밈모지", path: "/custom-emojis", action: "커스텀 이모지" },
  { key: "promotion", badge: "PROMOTION", title: "프로모션", path: "/promotions", action: "프로모션 메뉴" },
  { key: "post", badge: "COMMUNITY", title: "커뮤니티", path: "/posts", action: "게시글 메뉴" },
  { key: "admin", badge: "ADMIN", title: "관리자", path: "/admin", action: "관리자 메뉴 · 권한 필요" },
] as const;

export default function MeMeowHubGuidePage() {
  const [params] = useSearchParams();
  const selected = categories.find((category) => category.key === params.get("category"));
  useEffect(() => { window.scrollTo(0, 0); }, [selected?.key]);

  if (selected) {
    return (
      <DomainGuidePage {...domainGuides[selected.key]}>
        <nav className="guide-category-navigation" aria-label="가이드 이동">
          <Link to={guidePath}>모든 가이드 보기</Link>
          <Link to={selected.path}>{selected.action}</Link>
        </nav>
        <p className="guide-reviewed-at">안내 확인일: 2026년 10월 21일 · 실제 요청 결과와 최신 화면을 함께 확인해 주세요.</p>
      </DomainGuidePage>
    );
  }

  return (
    <DomainHubPage
      title="MeMeowHub 사용 가이드 라인"
      description="궁금한 분야를 선택해 이용 절차와 주의사항을 확인해 주세요."
      icon={postHubIcon}
      guide={{
        title: "처음 이용하시나요?",
        description: "로그인·프로필·고객센터와 공통 주의사항부터 확인해 보세요.",
        path: `${guidePath}?category=common`,
      }}
      items={categories.map((category) => ({
        badge: category.badge,
        title: category.title,
        description: domainGuides[category.key].description,
        path: `${guidePath}?category=${category.key}`,
      }))}
    />
  );
}
