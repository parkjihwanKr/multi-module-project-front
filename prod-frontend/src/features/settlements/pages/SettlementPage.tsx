import { useState } from "react";
import { Navigate } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { hasProductManagementRole } from "../../products/utils/productAccess";
import { formatOrderAmount } from "../../orders/utils/orderAmount";
import { settlementRequest, type SettlementEntry, type SettlementPageResult } from "../api/settlementApi";

function currentMonth() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit" })
    .formatToParts(new Date());
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}`;
}

export default function SettlementPage({ admin = false }: { admin?: boolean }) {
  const { authorize, user, authStatus } = useAuth();
  const [month, setMonth] = useState(currentMonth);
  const [sellerId, setSellerId] = useState("");
  const [selection, setSelection] = useState<{ month: string; sellerId: string } | null>(null);
  const [data, setData] = useState<SettlementPageResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [entry, setEntry] = useState<SettlementEntry | null>(null);
  const [reference, setReference] = useState("");
  const [reviewOrder, setReviewOrder] = useState("");
  const [refundReview, setRefundReview] = useState<{ orderId: string; reasonCode: string; paidAmount: string } | null>(null);
  const [returnCost, setReturnCost] = useState("0");
  const [evidence, setEvidence] = useState("");
  if (authStatus === "guest") return <Navigate to="/login" replace />;
  if (user && (admin ? String(user.role).toUpperCase().replace(/^ROLE_/, "") !== "ADMIN" : !hasProductManagementRole(user.role))) return <Navigate to="/mypage" replace />;

  async function load(criteria: { month: string; sellerId: string }, cursor?: string) {
    const query = new URLSearchParams({ month: criteria.month });
    if (admin) query.set("sellerId", criteria.sellerId);
    if (cursor) query.set("cursor", cursor);
    setBusy(true);
    setMessage("");
    try {
      const next = await authorize((token) => settlementRequest<SettlementPageResult>(token,
        `settlements/${admin ? "admin" : "me"}?${query}`));
      setSelection(criteria);
      setData((previous) => cursor && previous ? { ...next, items: [...previous.items, ...next.items] } : next);
    } catch {
      setMessage("정산 내역을 불러오지 못했습니다.");
    } finally { setBusy(false); }
  }

  async function recordPayout(event: React.FormEvent) {
    event.preventDefault();
    if (!entry || !selection) return;
    setBusy(true);
    try {
      await authorize((token) => settlementRequest(token, "settlements/admin/payout", {
        ...selection, entryId: entry.sk, reference: reference.trim(),
      }));
      setEntry(null);
      setReference("");
      await load(selection);
      setMessage("수동 지급 결과를 기록했습니다.");
    } catch {
      setMessage("지급 결과를 기록하지 못했습니다.");
    } finally { setBusy(false); }
  }

  async function loadRefundReview() {
    if (!reviewOrder.trim()) return;
    setBusy(true);
    setMessage("");
    setRefundReview(null);
    try {
      const review = await authorize((token) => settlementRequest<{ orderId: string; reasonCode: string; paidAmount: string }>(
        token, `${encodeURIComponent(reviewOrder.trim())}/refund/review`));
      setRefundReview(review);
      setReturnCost("0");
      setEvidence("");
    } catch {
      setMessage("접수된 배송 후 환불 요청을 찾지 못했습니다.");
    } finally { setBusy(false); }
  }

  async function approveRefund(event: React.FormEvent) {
    event.preventDefault();
    if (!refundReview || reviewOrder.trim() !== refundReview.orderId) return;
    setBusy(true);
    try {
      await authorize((token) => settlementRequest(token, `${encodeURIComponent(refundReview.orderId)}/refund/review`, {
        returnShippingCost: Number(returnCost), evidence: evidence.trim(),
      }));
      setRefundReview(null);
      setMessage("환불 실행을 요청했습니다.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "환불 검토를 완료하지 못했습니다.");
    } finally { setBusy(false); }
  }

  return <SiteLayout><section className="seller-orders-dashboard">
    <h1>{admin ? "관리자 판매 정산" : "판매 정산"}</h1>
    <p>기본 지급일은 매주 화요일입니다.</p>
    <form onSubmit={(event) => { event.preventDefault(); setEntry(null); void load({ month, sellerId: sellerId.trim() }); }}>
      {admin && <label>판매자 ID * <input required value={sellerId} onChange={(event) => setSellerId(event.target.value)} /></label>}
      <label>정산 월 * <input required type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
      <button type="submit" disabled={busy}>조회</button>
    </form>
    {message && <p role="status">{message}</p>}
    {data && <>
      <dl><dt>판매금액</dt><dd>{formatOrderAmount(data.summary.saleAmount)}원</dd>
        <dt>플랫폼 수수료</dt><dd>{formatOrderAmount(data.summary.commission)}원</dd>
        <dt>지급 대기</dt><dd>{formatOrderAmount(data.summary.pendingAmount)}원</dd>
        <dt>지급 완료</dt><dd>{formatOrderAmount(data.summary.paidAmount)}원</dd></dl>
      {data.items.length === 0 ? <p>해당 월의 정산 내역이 없습니다.</p> : <table>
        <thead><tr><th>주문</th><th>상품</th><th>판매금액</th><th>수수료</th><th>판매자 정산액</th><th>지급 상태</th></tr></thead>
        <tbody>{data.items.map((item) => <tr key={item.sk}>
          <td>{item.orderId}</td><td>{item.productId}</td><td>{formatOrderAmount(item.saleAmount)}원</td>
          <td>{formatOrderAmount(item.commission)}원</td><td>{formatOrderAmount(item.sellerProceeds)}원</td>
          <td>{item.payoutStatus === "PAID" ? "지급 완료" : "지급 대기"}
            {admin && item.payoutStatus === "PENDING" && <button type="button" onClick={() => setEntry(item)}>지급 기록</button>}</td>
        </tr>)}</tbody>
      </table>}
      {data.nextCursor && selection && <button type="button" disabled={busy} onClick={() => void load(selection, data.nextCursor)}>더 보기</button>}
    </>}
    {entry && <form onSubmit={recordPayout}>
      <p>{entry.orderId} 주문의 실제 지급 완료 후 증빙 번호를 입력해 주세요.</p>
      <label>지급 증빙 번호 * <input required maxLength={180} value={reference} onChange={(event) => setReference(event.target.value)} /></label>
      <button type="submit" disabled={busy}>지급 완료 기록</button>
      <button type="button" onClick={() => setEntry(null)}>닫기</button>
    </form>}
    {admin && <form onSubmit={approveRefund}>
      <h2>배송 후 환불 검토</h2>
      <label>주문 ID * <input required value={reviewOrder} onChange={(event) => { setReviewOrder(event.target.value); setRefundReview(null); }} /></label>
      <button type="button" disabled={busy || !reviewOrder.trim()} onClick={() => void loadRefundReview()}>환불 요청 조회</button>
      {refundReview && <>
        <p>결제액 {formatOrderAmount(refundReview.paidAmount)}원 · {refundReview.reasonCode === "CHANGE_MIND" ? "단순변심" : refundReview.reasonCode === "PRODUCT_ISSUE" ? "상품 문제" : "배송 문제"}</p>
        <label>확인한 반환 비용(원) * <input required type="number" min={0} max={Number(refundReview.paidAmount) - 1} step={1}
          disabled={refundReview.reasonCode !== "CHANGE_MIND"} value={returnCost} onChange={(event) => setReturnCost(event.target.value)} /></label>
        <label>비용 확인 근거{Number(returnCost) > 0 ? " *" : ""} <input required={Number(returnCost) > 0} maxLength={255} value={evidence} onChange={(event) => setEvidence(event.target.value)} /></label>
        <p>환급 예정액 {formatOrderAmount(Number(refundReview.paidAmount) - Number(returnCost))}원</p>
        <button type="submit" disabled={busy}>환불 실행 요청</button>
      </>}
    </form>}
  </section></SiteLayout>;
}
