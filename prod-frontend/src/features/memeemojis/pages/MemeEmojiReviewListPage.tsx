import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import FinalReviewListPage, { type FinalReviewListItem } from "../../../common/components/FinalReviewListPage";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import StatusBadge from "../../../components/StatusBadge";
import { useAuth } from "../../auth/hooks/useAuth";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { getMemeEmojiSummaryPage, type MemeEmojiSummary } from "../api/getMemeEmojiSummaryPage";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";

type ReviewStage = "draft" | "final";
type Reviewer = "admin" | "illustrator" | "owner";
type Props = { stage: ReviewStage; reviewer?: Reviewer };

const stageConfig = {
  draft: {
    empty: "검토 대기 중인 밈모지 초안이 없습니다.",
    status: undefined,
    reviewStage: "DRAFT_REVIEW",
    finalStage: undefined,
  },
  final: {
    empty: "검토 대기 중인 밈모지 최종안이 없습니다.",
    status: undefined,
    reviewStage: undefined,
    finalStage: "FINAL_REVIEW",
  },
} as const;
const reviewerConfig: Record<Reviewer, Record<ReviewStage, { detailPath: string; title: string; breadcrumb: string }>> = {
  admin: {
    draft: { detailPath: "/admin/meme-emojis/draft-reviews", title: "밈모지 초안 승인", breadcrumb: "관리자 > 밈모지 검토" },
    final: { detailPath: "/admin/meme-emojis/final-reviews", title: "밈모지 최종안 승인", breadcrumb: "관리자 > 밈모지 검토" },
  },
  illustrator: {
    draft: { detailPath: "/custom-emojis/draft-reviews", title: "밈모지 초안 승인", breadcrumb: "커스텀 이모지 > 밈모지 검토" },
    final: { detailPath: "/custom-emojis/final-submissions", title: "밈모지 최종안 제출", breadcrumb: "커스텀 이모지 > 최종안 제출" },
  },
  owner: {
    draft: { detailPath: "/custom-emojis/draft-reviews", title: "밈모지 초안 승인", breadcrumb: "커스텀 이모지 > 밈모지 검토" },
    final: { detailPath: "/custom-emojis/final-reviews", title: "밈모지 최종안 승인", breadcrumb: "커스텀 이모지 > 최종안 검토" },
  },
};

export default function MemeEmojiReviewListPage({ stage, reviewer = "admin" }: Props) {
  const navigate = useNavigate();
  const { authorize, claims, user } = useAuth();
  const { canReviewIllustratorDraft, canReviewOwnerFinal } = useMemeEmojiPermissions();
  const [items, setItems] = useState<MemeEmojiSummary[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const stagePage = stageConfig[stage];
  const reviewerPage = reviewerConfig[reviewer][stage];
  const roles = [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role]
    .flatMap((role) => Array.isArray(role) ? role : [role])
    .flatMap((role) => String(role ?? "").split(","))
    .map((role) => role.trim().toUpperCase());
  const isAdmin = roles.some((role) => role === "ADMIN" || role === "ROLE_ADMIN");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setMessage("");
    void authorize(() => getMemeEmojiSummaryPage({
      size: 30,
      status: stagePage.status,
      reviewStage: stagePage.reviewStage,
      finalStage: stagePage.finalStage,
      mine: stage === "final" && !isAdmin,
    }))
      .then((result) => { if (active) setItems(result.items); })
      .catch(() => { if (active) setMessage("검토 대기 목록을 불러오지 못했습니다."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [authorize, isAdmin, stage, stagePage.finalStage, stagePage.reviewStage, stagePage.status]);

  if ((reviewer === "illustrator" && !canReviewIllustratorDraft)
    || (reviewer === "owner" && !canReviewOwnerFinal)) return <Navigate to="/403" replace />;

  const openItem = (id: string) => navigate(`${reviewerPage.detailPath}/${encodeURIComponent(id)}`);
  if (stage === "final") {
    const finalItems: FinalReviewListItem[] = items.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      createdAt: item.createdAt,
      status: item.status,
    }));
    return <FinalReviewListPage
      ariaLabel="밈모지 최종안 검토 목록 페이지 이동"
      description={`${reviewerPage.breadcrumb} · 목록을 선택하면 상세 검토 화면으로 이동합니다.`}
      emptyMessage={stagePage.empty}
      errorMessage={message}
      isLoading={isLoading}
      items={finalItems}
      nameLabel="밈모지명"
      onSelect={(item) => openItem(item.id)}
      title={reviewerPage.title}
    />;
  }
  return <SiteLayout><section className="products-page product-review-page" aria-labelledby="meme-emoji-review-list-title">
    <header className="product-review-header"><h1 id="meme-emoji-review-list-title">{reviewerPage.title}</h1><p>{reviewerPage.breadcrumb} · 목록을 선택하면 상세 검토 화면으로 이동합니다.</p></header>
    {isLoading ? <p role="status">검토 대기 목록을 불러오고 있습니다.</p> : null}
    {message ? <p className="promotion-form-message" role="alert">{message}</p> : null}
    {!isLoading && !message ? <div className="product-review-table-wrap"><table className="product-review-table">
      <thead><tr><th scope="col">번호</th><th scope="col">밈모지명</th><th scope="col">설명</th><th scope="col">등록일</th><th scope="col">상태</th></tr></thead>
      <tbody>{items.length ? items.map((item, index) => <tr key={item.id} tabIndex={0} onClick={() => openItem(item.id)} onKeyDown={(event) => { if (event.key === "Enter") openItem(item.id); }}>
        <td>{index + 1}</td><td><button type="button" className="product-review-name-link" onClick={(event) => { event.stopPropagation(); openItem(item.id); }}>{item.name}</button></td><td>{item.description || "-"}</td><td>{formatDate(item.createdAt)}</td><td><StatusBadge status={item.status} /></td>
      </tr>) : <tr><td colSpan={5}>{stagePage.empty}</td></tr>}</tbody>
    </table></div> : null}
    <Pagination ariaLabel="밈모지 검토 목록 페이지 이동" currentPage={1} totalPages={1} onPageChange={() => undefined} />
  </section></SiteLayout>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR", { dateStyle: "short" });
}
