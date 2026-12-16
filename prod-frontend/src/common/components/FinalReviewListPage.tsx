import Pagination from "../../components/Pagination";
import ReviewListPageFrame from "../../components/review/ReviewListPageFrame";
import StatusBadge from "../../components/StatusBadge";

export type FinalReviewListItem = {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  status: string;
};

type Props<T extends FinalReviewListItem> = {
  ariaLabel: string;
  createdAtLabel?: string;
  description: string;
  emptyMessage: string;
  errorMessage?: string;
  isLoading: boolean;
  items: T[];
  nameLabel: string;
  onSelect?: (item: T) => void;
  title: string;
};

/** 밈모지와 프로모션 관리자가 최종안을 검토할 때 사용하는 공통 목록 UI다. */
export default function FinalReviewListPage<T extends FinalReviewListItem>({
  ariaLabel,
  createdAtLabel = "등록일",
  description,
  emptyMessage,
  errorMessage,
  isLoading,
  items,
  nameLabel,
  onSelect,
  title,
}: Props<T>) {
  return <ReviewListPageFrame title={title} description={description}>
    {isLoading ? <p role="status">검토 대기 목록을 불러오고 있습니다.</p> : null}
    {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
    {!isLoading && !errorMessage ? <div className="product-review-table-wrap"><table className="product-review-table">
      <thead><tr><th scope="col">번호</th><th scope="col">{nameLabel}</th><th scope="col">설명</th><th scope="col">{createdAtLabel}</th><th scope="col">상태</th></tr></thead>
      <tbody>{items.length ? items.map((item, index) => <tr key={item.id} tabIndex={onSelect ? 0 : undefined} onClick={() => onSelect?.(item)} onKeyDown={(event) => { if (event.key === "Enter") onSelect?.(item); }}>
        <td>{index + 1}</td><td>{onSelect ? <button type="button" className="product-review-name-link" onClick={(event) => { event.stopPropagation(); onSelect(item); }}>{item.name}</button> : item.name}</td><td>{item.description || "-"}</td><td>{formatDate(item.createdAt)}</td><td><StatusBadge status={item.status} /></td>
      </tr>) : <tr><td colSpan={5}>{emptyMessage}</td></tr>}</tbody>
    </table></div> : null}
    <Pagination ariaLabel={ariaLabel} currentPage={1} totalPages={1} onPageChange={() => undefined} />
  </ReviewListPageFrame>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR", { dateStyle: "short" });
}
