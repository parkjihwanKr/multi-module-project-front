import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMemeEmojiSummaryPage } from "../api/getMemeEmojiSummaryPage";
import {
  MEME_EMOJI_REGISTRATION_PAGE_SIZE,
  memeEmojiRegistrationStatusMeta,
  type MemeEmojiRegistrationStatus,
} from "../constants/memeEmojiRegistrationStatus";
import type { MemeEmojiSummary } from "../types";
import { getMemeEmojiDateParts, matchesMemeEmojiStatus } from "../utils/memeEmojiRegistrationStatus";

export function useMemeEmojiRegistrationStatus() {
  const { authStatus, authorize } = useAuth();
  const [allItems, setAllItems] = useState<MemeEmojiSummary[]>([]);
  const [items, setItems] = useState<MemeEmojiSummary[]>([]);
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<MemeEmojiRegistrationStatus | "">("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setAllItems([]);
      setItems([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setMessage("");
    void authorize(() => getMemeEmojiSummaryPage({ size: 10, mine: true, status: selectedStatus || undefined }))
      .then((page) => {
        setItems(page.items);
        if (!selectedStatus) setAllItems(page.items);
      })
      .catch(() => setMessage("밈모지 등록 현황을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."))
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, selectedStatus]);

  const yearOptions = useMemo(() => [
    { label: "전체 연도", value: "" },
    ...Array.from(new Set(allItems.map((item) => getMemeEmojiDateParts(item.createdAt).year).filter(Boolean)))
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({ label: `${year}년`, value: year })),
  ], [allItems]);
  const monthOptions = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    return { label: `${Number(month)}월`, value: month };
  });
  const filteredItems = useMemo(() => {
    const query = submittedKeyword.trim().toLowerCase();
    return items.filter((item) => {
      const { year, month } = getMemeEmojiDateParts(item.createdAt);
      return (!selectedYear || year === selectedYear)
        && (!selectedMonth || month === selectedMonth)
        && (!selectedStatus || matchesMemeEmojiStatus(item.status, selectedStatus))
        && (!query || [item.id, item.name, item.description, item.memeId, item.emojiId]
          .some((value) => value?.toLowerCase().includes(query)));
    });
  }, [items, selectedMonth, selectedStatus, selectedYear, submittedKeyword]);
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / MEME_EMOJI_REGISTRATION_PAGE_SIZE));
  const visibleItems = filteredItems.slice((currentPage - 1) * MEME_EMOJI_REGISTRATION_PAGE_SIZE, currentPage * MEME_EMOJI_REGISTRATION_PAGE_SIZE);
  const statusItems = (Object.keys(memeEmojiRegistrationStatusMeta) as MemeEmojiRegistrationStatus[]).reduce((result, status) => {
    result[status] = { status, ...memeEmojiRegistrationStatusMeta[status], value: allItems.filter((item) => matchesMemeEmojiStatus(item.status, status)).length };
    return result;
  }, {} as Record<MemeEmojiRegistrationStatus, { status: MemeEmojiRegistrationStatus; label: string; icon: string; value: number }>);
  const resetPage = () => setCurrentPage(1);
  const selectStatus = (status: MemeEmojiRegistrationStatus) => {
    setSelectedStatus((current) => current === status ? "" : status);
    resetPage();
  };

  return { currentPage, isLoading, keyword, message, monthOptions: [{ label: "전체 월", value: "" }, ...monthOptions], selectedMonth, selectedStatus, selectedYear, setCurrentPage, setKeyword, setSelectedMonth, setSelectedYear, setSubmittedKeyword, statusItems, totalPages, visibleItems, yearOptions, selectStatus, resetPage };
}
