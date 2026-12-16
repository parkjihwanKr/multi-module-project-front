import { useEffect, useMemo, useState } from "react";
import type { CommerceSelectOption } from "../../../components/CommerceSelect";
import { useAuth } from "../../auth/hooks/useAuth";
import { getSellerProductOrdersPage } from "../api/getSellerProductOrdersPage";
import { SELLER_PRODUCT_ORDER_PAGE_SIZE } from "../constants/sellerProductOrders";
import type { MyItemOrderSummary } from "../api/getMyItemOrderSummaryPage";

export function useSellerProductOrders() {
  const { authStatus, authorize } = useAuth();
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [orders, setOrders] = useState<MyItemOrderSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const currentCursor = cursorByPage[currentPage];

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setOrders([]);
      setIsLoading(false);
      return;
    }
    if (currentCursor === undefined) return;

    setIsLoading(true);
    setMessage("");
    void authorize((accessToken) => getSellerProductOrdersPage(accessToken, { cursor: currentCursor, size: SELLER_PRODUCT_ORDER_PAGE_SIZE }))
      .then((result) => {
        setOrders(result.items);
        setHasMore(result.hasMore);
        if (result.nextCursor) setCursorByPage((current) => ({ ...current, [currentPage + 1]: result.nextCursor }));
      })
      .catch(() => { setOrders([]); setMessage("상품 주문 목록을 불러오지 못했습니다."); })
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, currentCursor, currentPage]);

  const yearOptions: CommerceSelectOption[] = useMemo(() => [
    { label: "전체 연도", value: "" },
    ...Array.from(new Set(orders.map((item) => item.createdAt.slice(0, 4)).filter(Boolean)))
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({ label: `${year}년`, value: year })),
  ], [orders]);
  const monthOptions: CommerceSelectOption[] = useMemo(() => [{ label: "전체 월", value: "" }, ...Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    return { label: `${Number(month)}월`, value: month };
  })], []);
  const currentItems = useMemo(() => orders.filter((item) => {
    const matchesPeriod = (!selectedYear || item.createdAt.startsWith(selectedYear)) && (!selectedMonth || item.createdAt.slice(5, 7) === selectedMonth);
    const query = submittedKeyword.trim().toLowerCase();
    return matchesPeriod && (!query || `${item.targetId} ${item.itemOwnerNickname ?? ""} ${item.id}`.toLowerCase().includes(query));
  }), [orders, selectedMonth, selectedYear, submittedKeyword]);

  return {
    currentItems, currentPage, hasMore, isLoading, keyword, message, monthOptions, orders, selectedMonth, selectedYear, setCurrentPage, setKeyword,
    setSelectedMonth, setSelectedYear, submitSearch: () => { setSubmittedKeyword(keyword); setCurrentPage(1); }, totalPages: currentPage + (hasMore ? 1 : 0), yearOptions,
  };
}
