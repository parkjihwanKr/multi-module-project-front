import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMemeEmojiSummaryPage, type MemeEmojiSummary } from "../api/getMemeEmojiSummaryPage";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";

/** FINAL_SUBMIT 상태의 내 밈모지를 조회해 요청자 1차 승인 화면으로 연결한다. */
export default function MemeEmojiRequestFinalApprovalPage() {
  const { authorize } = useAuth();
  const { canReviewOwnerFinal } = useMemeEmojiPermissions();
  const navigate = useNavigate();
  const [items, setItems] = useState<MemeEmojiSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    void authorize(() => getMemeEmojiSummaryPage({ size: 30, status: "FINAL_SUBMIT", mine: true }))
      .then((page) => { if (active) setItems(page.items); })
      .catch(() => { if (active) setMessage("최종안 제출 목록을 불러오지 못했습니다."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [authorize]);

  if (!canReviewOwnerFinal) return <Navigate to="/403" replace />;

  return <SiteLayout><section className="products-page product-review-page" aria-labelledby="requester-final-approval-title">
    <header className="product-review-header">
      <h1 id="requester-final-approval-title">요청자의 1차 승인안 제출</h1>
      <p>최종안이 제출된 내 밈모지를 선택해 이미지와 판매 정보를 검토·확정하세요.</p>
    </header>
    {isLoading ? <p role="status">최종안 제출 목록을 불러오는 중입니다.</p> : null}
    {message ? <p className="promotion-form-message" role="alert">{message}</p> : null}
    {!isLoading && !message ? <div className="product-review-table-wrap"><table className="product-review-table">
      <thead><tr><th scope="col">번호</th><th scope="col">밈모지명</th><th scope="col">설명</th><th scope="col">등록일</th><th scope="col">작업</th></tr></thead>
      <tbody>{items.length ? items.map((item, index) => <tr key={item.id}>
        <td>{index + 1}</td><td>{item.name}</td><td>{item.description || "-"}</td><td>{formatDate(item.createdAt)}</td>
        <td><button type="button" className="product-review-name-link" onClick={() => navigate(`/custom-emojis/requester-final-approvals/${encodeURIComponent(item.id)}`)}>1차 검토</button></td>
      </tr>) : <tr><td colSpan={5}>요청자 1차 승인을 기다리는 밈모지가 없습니다.</td></tr>}</tbody>
    </table></div> : null}
  </section></SiteLayout>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR", { dateStyle: "short" });
}
