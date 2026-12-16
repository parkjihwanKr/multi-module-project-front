import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";

type Props = {
  keyword: string;
  monthOptions: CommerceSelectOption[];
  selectedMonth: string;
  selectedYear: string;
  onKeywordChange: (value: string) => void;
  onMonthChange: (value: string) => void;
  onSubmit: () => void;
  onYearChange: (value: string) => void;
  yearOptions: CommerceSelectOption[];
};

export default function SellerProductOrdersToolbar({ keyword, monthOptions, selectedMonth, selectedYear, onKeywordChange, onMonthChange, onSubmit, onYearChange, yearOptions }: Props) {
  return <form className="seller-orders-toolbar" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
    <label><span className="sr-only">조회 연도</span><CommerceSelect ariaLabel="조회 연도" options={yearOptions} value={selectedYear} onChange={onYearChange} /></label>
    <label><span className="sr-only">조회 월</span><CommerceSelect ariaLabel="조회 월" options={monthOptions} value={selectedMonth} onChange={onMonthChange} /></label>
    <label><span className="sr-only">주문 검색</span><input value={keyword} onChange={(event) => onKeywordChange(event.target.value)} placeholder="주문자명 또는 주문번호 검색" /></label>
    <button className="seller-orders-search-button" type="submit">검색</button>
  </form>;
}
