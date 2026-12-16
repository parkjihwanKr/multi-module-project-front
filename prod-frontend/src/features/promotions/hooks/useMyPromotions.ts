import { useEffect, useMemo, useState } from "react";
import { PROMOTIONS_PER_PAGE } from "../constants/promotionDisplay";
import { getMyPromotions } from "../api/getMyPromotions";
import type { GetPromotionResponse } from "../types";

export function useMyPromotions(selectedStatus: string | null) {
  const [allPromotions, setAllPromotions] = useState<GetPromotionResponse[]>([]);
  const [promotions, setPromotions] = useState<GetPromotionResponse[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let isActive = true;
    void Promise.all([getMyPromotions(), selectedStatus ? getMyPromotions(selectedStatus) : getMyPromotions()])
      .then(([allItems, filteredItems]) => {
        if (!isActive) return;
        setAllPromotions(allItems);
        setPromotions(filteredItems);
        setCurrentPage(1);
      });
    return () => { isActive = false; };
  }, [selectedStatus]);

  const pageCount = Math.max(1, Math.ceil(promotions.length / PROMOTIONS_PER_PAGE));
  const paginatedPromotions = useMemo(
    () => promotions.slice((currentPage - 1) * PROMOTIONS_PER_PAGE, currentPage * PROMOTIONS_PER_PAGE),
    [currentPage, promotions],
  );

  useEffect(() => setCurrentPage((page) => Math.min(page, pageCount)), [pageCount]);

  const removePromotion = (promotionId: string) => {
    setAllPromotions((items) => items.filter((promotion) => promotion.id !== promotionId));
    setPromotions((items) => items.filter((promotion) => promotion.id !== promotionId));
  };

  return { allPromotions, currentPage, pageCount, paginatedPromotions, promotions, removePromotion, setCurrentPage };
}
