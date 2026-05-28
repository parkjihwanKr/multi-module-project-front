import { useEffect, useMemo, useState } from "react";
import { getCartItems } from "../../features/cart/api/getCartItems";
import type { CartItem } from "../../features/cart/types";

export function useCartAction() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    void getCartItems().then(setCartItems);
  }, [isOpen]);

  const totalPrice = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  );

  return {
    cartItems,
    isOpen,
    setIsOpen,
    totalPrice,
  };
}
