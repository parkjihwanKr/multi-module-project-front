import StatusBadge from "../StatusBadge";

export type ReviewListTableItem = {
  id: string;
  name: string;
  description: string;
  type: string;
  status: string;
  numberMarker?: { src: string; label: string };
};

type Props<T extends ReviewListTableItem> = {
  items: T[];
  currentPage: number;
  pageSize: number;
  emptyMessage: string;
  onSelect: (item: T) => void;
};

/** 상품 검수와 프로모션 최종 이미지 제출 대상이 공유하는 목록 테이블이다. */
export default function ReviewListTable<T extends ReviewListTableItem>({ items, currentPage, pageSize, emptyMessage, onSelect }: Props<T>) {
  return <div className="product-review-table-wrap">
    <table className="product-review-table">
      <thead><tr><th scope="col">번호</th><th scope="col">이름</th><th scope="col">설명</th><th scope="col">유형</th><th scope="col">상태</th></tr></thead>
      <tbody>
        {items.length ? items.map((item, index) => (
          <tr key={item.id} tabIndex={0} onClick={() => onSelect(item)} onKeyDown={(event) => { if (event.key === "Enter") onSelect(item); }}>
            <td><span className="review-list-number">
              {item.numberMarker ? <img src={item.numberMarker.src} alt={item.numberMarker.label} title={item.numberMarker.label} /> : null}
              {(currentPage - 1) * pageSize + index + 1}
            </span></td>
            <td><button type="button" className="product-review-name-link" onClick={(event) => { event.stopPropagation(); onSelect(item); }}>{item.name}</button></td>
            <td>{item.description}</td><td>{item.type}</td><td><StatusBadge status={item.status} /></td>
          </tr>
        )) : <tr><td colSpan={5}>{emptyMessage}</td></tr>}
      </tbody>
    </table>
  </div>;
}
