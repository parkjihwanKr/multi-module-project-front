import searchIcon from "../../../asset/icon/common/search.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import mascotCat from "../../../asset/mascots/mascot-cat-01.png";
import CommerceActionButton from "../../../components/CommerceActionButton";
import CommerceSelect from "../../../components/CommerceSelect";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import MemeEmojiRegistrationCard from "../components/MemeEmojiRegistrationCard";
import MemeEmojiRegistrationStatusFlow from "../components/MemeEmojiRegistrationStatusFlow";
import { useMemeEmojiRegistrationStatus } from "../hooks/useMemeEmojiRegistrationStatus";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";

export default function MemeEmojiRegistrationStatusPage() {
  const status = useMemeEmojiRegistrationStatus();
  const permissions = useMemeEmojiPermissions();
  const [sortOrder, setSortOrder] = useState<"latest" | "oldest">("latest");
  const visibleItems = [...status.visibleItems].sort((left, right) => (
    sortOrder === "latest"
      ? right.createdAt.localeCompare(left.createdAt)
      : left.createdAt.localeCompare(right.createdAt)
  ));

  return <SiteLayout><section className="meme-registration-page" aria-labelledby="meme-registration-status-title">
    <header className="promotion-results-hero meme-registration-hero">
      <img src={mascotCat} alt="" aria-hidden="true" />
      <div><h1 id="meme-registration-status-title">나의 밈모지 등록 현황</h1><p>실제 등록 상태와 검토 단계를 확인하세요.</p></div>
      <CommerceActionButton variant="primary" to="/meme-emojis/new">등록하기</CommerceActionButton>
    </header>
    <form className="seller-orders-toolbar meme-registration-toolbar"
          onSubmit={(event) => {
            event.preventDefault(); status.setSubmittedKeyword(status.keyword); status.resetPage();
          }}>
      <CommerceSelect
          ariaLabel="조회 연도"
          options={status.yearOptions}
          value={status.selectedYear}
          onChange={(value) => { status.setSelectedYear(value); status.resetPage();
          }} />
      <CommerceSelect
          ariaLabel="조회 월"
          options={status.monthOptions}
          value={status.selectedMonth}
          onChange={(value) => { status.setSelectedMonth(value); status.resetPage(); }}
      />
      <label className="meme-registration-search">
        <span className="sr-only">밈모지 등록 검색</span>
        <input value={status.keyword}
               onChange={(event) => status.setKeyword(event.target.value)}
               placeholder="밈모지명 또는 등록번호 검색" />
      </label>
      <CommerceActionButton
          className="seller-orders-search-button"
          type="submit" variant="primary">
        <img className="header-search-icon"
             src={searchIcon} alt=""
             aria-hidden="true" />
        <span className="sr-only">검색</span>
      </CommerceActionButton>
    </form>
    <MemeEmojiRegistrationStatusFlow
        statusItems={status.statusItems}
        selectedStatus={status.selectedStatus}
        onSelect={status.selectStatus} />
    {status.isLoading ? <p className="meme-registration-empty" role="status">밈모지 등록 현황을 불러오는 중입니다.</p> : null}
    {status.message ? <p className="meme-registration-empty" role="alert">{status.message}</p> : null}
    {!status.isLoading && !status.message && !visibleItems.length ?
        <p className="meme-registration-empty">조회된 밈모지 등록 현황이 없습니다.</p> : null}
    {!status.isLoading && !status.message && visibleItems.length ?
        <section className="meme-registration-card-panel" aria-label="밈모지 등록 내역">
          <header className="meme-registration-card-panel-header">
            <img src={summaryAllIcon} alt="" aria-hidden="true" />
            <h2>밈모지 등록 내역</h2>
            <span>{visibleItems.length}건</span>
            <CommerceSelect ariaLabel="밈모지 등록 정렬" className="meme-registration-sort-select" options={[{ label: "최신순", value: "latest" }, { label: "오래된순", value: "oldest" }]} value={sortOrder} onChange={setSortOrder} />
          </header>
          <ul className="meme-registration-card-list">
            {visibleItems.map((item) => <li key={item.id}><MemeEmojiRegistrationCard
            item={item}
            canReviewAdminDraft={permissions.canReviewAdminMemeEmoji}
            canReviewIllustratorDraft={permissions.canReviewIllustratorDraft}
            canSubmitFinal={permissions.canSubmitMemeEmojiFinal}
            canReviewAdminFinal={permissions.canReviewAdminMemeEmoji}
            /></li>)}
          </ul>
        </section> : null}
    <Pagination
        ariaLabel="커스텀 밈모지 등록 현황 페이지 이동"
        currentPage={status.currentPage}
        totalPages={status.totalPages}
        onPageChange={status.setCurrentPage} />
  </section></SiteLayout>;
}
import { useState } from "react";
