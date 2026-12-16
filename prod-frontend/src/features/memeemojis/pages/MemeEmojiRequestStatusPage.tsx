import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import menuVerticalDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import NotImplementedModal from "../../../components/NotImplementedModal";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMemeEmojiSummaryPage, type MemeEmojiSummary } from "../api/getMemeEmojiSummaryPage";

const pageSize = 20;
const statusChangeable = new Set(["REVIEW_PENDING", "DRAFT_ADMIN_APPROVED", "DRAFT_ILLUSTRATOR_APPROVED", "FINAL_PENDING", "FINAL_ADMIN_APPROVED", "FINAL_OWNER_APPROVED"]);
const cancellable = new Set(["REVIEW_PENDING", "DRAFT_ADMIN_APPROVED", "DRAFT_ILLUSTRATOR_APPROVED", "DRAFT_APPROVED", "PAYMENT_CONFIRMED", "FINAL_PENDING", "FINAL_ADMIN_APPROVED", "FINAL_OWNER_APPROVED"]);
const statusOptions: CommerceSelectOption[] = [
  { label: "전체 상태", value: "" },
  ...["REVIEW_PENDING", "DRAFT_ADMIN_APPROVED", "DRAFT_ILLUSTRATOR_APPROVED", "DRAFT_APPROVED", "PAYMENT_CONFIRMED", "FINAL_PENDING", "FINAL_ADMIN_APPROVED", "FINAL_OWNER_APPROVED", "ACTIVE", "COMING_SOON", "ON_SALE", "SALE_ENDED", "DRAFT_REJECTED", "FINAL_REJECTED", "DELETED"].map((status) => ({ label: statusLabel(status), value: status })),
];

export default function MemeEmojiRequestStatusPage() {
  const { authorize } = useAuth();
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [items, setItems] = useState<MemeEmojiSummary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCursors, setPageCursors] = useState<(string | null)[]>([null]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [openedMenuId, setOpenedMenuId] = useState("");
  const [modalTitle, setModalTitle] = useState("");

  useEffect(() => {
    const cursor = pageCursors[currentPage - 1] ?? null;
    let active = true;
    setIsLoading(true);
    setMessage("");
    setOpenedMenuId("");
    void authorize(() => getMemeEmojiSummaryPage({ cursor, size: pageSize, status: selectedStatus || undefined }))
      .then((page) => {
        if (!active) return;
        setItems(page.items);
        setNextCursor(page.nextCursor);
        setPageCursors((current) => {
          const next = current.slice(0, currentPage);
          if (page.nextCursor) next[currentPage] = page.nextCursor;
          return next.length === current.length && next.every((value, index) => value === current[index]) ? current : next;
        });
      })
      .catch((error) => { if (active) setMessage(error instanceof Error ? error.message : "밈모지 요청 목록을 불러오지 못했습니다."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [authorize, currentPage, pageCursors, selectedStatus]);

  const filteredItems = useMemo(() => {
    const query = submittedKeyword.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) => `${item.id} ${item.name} ${item.description ?? ""} ${item.memeId} ${item.emojiId}`.toLowerCase().includes(query));
  }, [items, submittedKeyword]);

  const applyStatus = (status: string) => {
    setSelectedStatus(status);
    setCurrentPage(1);
    setPageCursors([null]);
  };
  const totalPages = nextCursor ? currentPage + 1 : currentPage;

  return (
    <SiteLayout>
      <section className="seller-orders-dashboard meme-request-status-dashboard" aria-labelledby="meme-request-status-title">
        <header>
          <img src={shoppingCat} alt="" aria-hidden="true" />
          <div className="meme-request-status-header">
            <h1 id="meme-request-status-title">커스텀 밈모지 요청 현황</h1>
            <p>초안 요청부터 판매 상태까지 전체 밈모지 진행 상태를 확인하세요.</p>
          </div>
        </header>
        <form className="seller-orders-toolbar" onSubmit={(event) => { event.preventDefault(); setSubmittedKeyword(keyword); }}>
          <label><span className="sr-only">밈모지 상태</span><CommerceSelect ariaLabel="밈모지 상태" options={statusOptions} value={selectedStatus} onChange={applyStatus} /></label>
          <label><span className="sr-only">밈모지 요청 검색</span><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="이름 또는 요청 ID 검색" /></label>
          <button className="seller-orders-search-button" type="submit">검색</button>
        </form>
        {message ? <p className="seller-orders-empty" role="alert">{message}</p> : null}
        <ul className="seller-orders-list">
          {filteredItems.map((item) => <MemeEmojiRequestRow item={item} isMenuOpen={openedMenuId === item.id} onCloseMenu={() => setOpenedMenuId("")} onOpenMenu={() => setOpenedMenuId((current) => current === item.id ? "" : item.id)} onOpenModal={setModalTitle} key={item.id} />)}
          {!isLoading && !message && !filteredItems.length ? <li className="seller-orders-empty">조회된 밈모지 요청 현황이 없습니다.</li> : null}
          {isLoading ? <li className="seller-orders-empty">밈모지 요청 현황을 불러오는 중입니다.</li> : null}
        </ul>
        <Pagination ariaLabel="커스텀 밈모지 요청 현황 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={(page) => { if (page <= totalPages) setCurrentPage(page); }} />
        {modalTitle ? <NotImplementedModal title={modalTitle} onClose={() => setModalTitle("")} /> : null}
      </section>
    </SiteLayout>
  );
}

function MemeEmojiRequestRow({ item, isMenuOpen, onCloseMenu, onOpenMenu, onOpenModal }: { item: MemeEmojiSummary; isMenuOpen: boolean; onCloseMenu: () => void; onOpenMenu: () => void; onOpenModal: (title: string) => void }) {
  return (
    <li className="meme-request-card" style={{ position: "relative" }}>
      <div className="seller-order-date"><strong>{formatDate(item.createdAt)}</strong><small>{item.id}</small></div>
      <div className="seller-order-product"><span>MEME</span><div><strong>{item.name}</strong><small>{item.description || "요청 설명이 없습니다."}</small></div></div>
      <div className="seller-order-progress"><span><b>{statusLabel(item.status)}</b></span></div>
      <div className="meme-request-row-actions">
        <button aria-expanded={isMenuOpen} aria-label={`${item.name} 작업 메뉴`} className="meme-request-menu-button" type="button" onClick={onOpenMenu}><img src={menuVerticalDotsIcon} alt="" aria-hidden="true" /></button>
        {isMenuOpen ? <div className="meme-request-action-menu" role="menu">
          {statusChangeable.has(item.status) ? <button type="button" role="menuitem" onClick={() => { onCloseMenu(); onOpenModal("밈모지 상태 수정"); }}>밈모지 상태 수정</button> : null}
          {cancellable.has(item.status) ? <button type="button" role="menuitem" onClick={() => { onCloseMenu(); onOpenModal("밈모지 요청 취소"); }}>밈모지 요청 취소</button> : null}
          {item.status !== "DELETED" ? <Link role="menuitem" to={`/custom-emojis/requests/${encodeURIComponent(item.id)}/delete`}>밈모지 요청 삭제</Link> : null}
          <button type="button" role="menuitem" onClick={() => { onCloseMenu(); onOpenModal("밈모지 조회"); }}>밈모지 조회</button>
        </div> : null}
      </div>
    </li>
  );
}

function statusLabel(status: string) {
  const labels: Record<string, string> = { REVIEW_PENDING: "초안 검토 대기", DRAFT_ADMIN_APPROVED: "관리자 초안 승인", DRAFT_ILLUSTRATOR_APPROVED: "일러스트레이터 초안 승인", DRAFT_APPROVED: "초안 승인", PAYMENT_CONFIRMED: "결제 완료", FINAL_PENDING: "최종안 검토 대기", FINAL_ADMIN_APPROVED: "관리자 최종 승인", FINAL_OWNER_APPROVED: "소유자 최종 승인", ACTIVE: "활성", COMING_SOON: "출시 예정", ON_SALE: "판매 중", SALE_ENDED: "판매 종료", DELETED: "삭제됨", DRAFT_REJECTED: "초안 반려", FINAL_REJECTED: "최종안 반려" };
  return labels[status] ?? status;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR");
}
