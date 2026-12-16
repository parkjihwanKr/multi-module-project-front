import { useEffect, useMemo, useState } from "react";
import { getActiveCartSummaryPage } from "../../features/cart/api/getActiveCartSummaryPage";
import { useAuth } from "../../features/auth/hooks/useAuth";
import type { CartItem } from "../../features/cart/types";

export function useCartAction() {
  const { authStatus } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (authStatus === "checking") {
      setIsLoading(true);
      return;
    }
    if (authStatus !== "authenticated") {
      setCartItems([]);
      setErrorMessage("로그인 후 장바구니를 확인할 수 있습니다.");
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setErrorMessage(null);
    void getActiveCartSummaryPage()
      .then((items) => { if (active) setCartItems(items); })
      .catch(() => {
        if (active) {
          setCartItems([]);
          setErrorMessage("장바구니를 불러오지 못했습니다.");
        }
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [authStatus, isOpen]);

  const totalPrice = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  );

  return {
    cartItems,
    errorMessage,
    isOpen,
    isLoading,
    setIsOpen,
    totalPrice,
  };
}
