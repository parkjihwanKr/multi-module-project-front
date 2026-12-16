import { useEffect, useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  getPromotionTargetProducts,
  type PromotionTargetCatalogType,
} from "../api/getPromotionTargetProducts";
import type { ProductSummary } from "../../products/types";

export function usePromotionTargetProducts(type: PromotionTargetCatalogType) {
  const { authStatus, authorize } = useAuth();
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    let isActive = true;
    setIsLoading(true);
    setMessage("");
    void authorize((accessToken) => getPromotionTargetProducts(accessToken, type))
      .then((items) => isActive && setProducts(items))
      .catch(() => isActive && setMessage("대상 상품 목록을 불러오지 못했습니다."))
      .finally(() => isActive && setIsLoading(false));

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, type]);

  return { products, isLoading, message };
}
