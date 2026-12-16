import { useEffect, useMemo, useState } from "react";
import { deleteCartItems } from "../api/deleteCartItems";
import { getCartItems } from "../api/getCartItems";
import type { CartItem } from "../types";

const CART_ITEMS_PER_PAGE = 20;

export function useCartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sortByLatest = (items: CartItem[]) =>
    [...items].sort((first, second) => new Date(second.updatedAt).getTime() - new Date(first.updatedAt).getTime());

  useEffect(() => {
    let active = true;
    void getCartItems()
      .then((items) => {
        if (!active) return;
        setCartItems(sortByLatest(items));
        setSelectedItemIds(items.map((item) => item.id));
      })
      .catch(() => {
        if (active) setErrorMessage("장바구니를 불러오지 못했습니다.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedItems = useMemo(() => {
    const selectedIdSet = new Set(selectedItemIds);
    return cartItems.filter((item) => selectedIdSet.has(item.id));
  }, [cartItems, selectedItemIds]);

  const totalQuantity = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  const selectedQuantity = useMemo(
    () => selectedItems.reduce((total, item) => total + item.quantity, 0),
    [selectedItems],
  );

  const selectedPrice = useMemo(
    () => selectedItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [selectedItems],
  );

  const totalPages = Math.max(1, Math.ceil(cartItems.length / CART_ITEMS_PER_PAGE));

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const visibleCartItems = useMemo(() => {
    const startIndex = (currentPage - 1) * CART_ITEMS_PER_PAGE;
    return cartItems.slice(startIndex, startIndex + CART_ITEMS_PER_PAGE);
  }, [cartItems, currentPage]);

  const visibleItemIds = useMemo(() => visibleCartItems.map((item) => item.id), [visibleCartItems]);

  const updateQuantity = (itemId: string, quantity: number) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    setCartItems((items) => items.map((item) =>
      item.id === itemId ? { ...item, quantity } : item));
  };

  const toggleSelectedItem = (itemId: string) => {
    setSelectedItemIds((ids) =>
      ids.includes(itemId) ? ids.filter((id) => id !== itemId) : [...ids, itemId],
    );
  };

  const selectVisibleItems = () => {
    setSelectedItemIds((ids) => Array.from(new Set([...ids, ...visibleItemIds])));
  };

  const clearVisibleSelectedItems = () => {
    const visibleIdSet = new Set(visibleItemIds);
    setSelectedItemIds((ids) => ids.filter((id) => !visibleIdSet.has(id)));
  };

  const deleteVisibleSelectedItems = async () => {
    const visibleIdSet = new Set(visibleItemIds);
    const selectedVisibleIds = selectedItemIds.filter((id) => visibleIdSet.has(id));

    if (selectedVisibleIds.length === 0) {
      return;
    }

    try {
      await deleteCartItems(selectedVisibleIds);
      setErrorMessage(null);
      setCartItems((items) => items.filter((item) => !selectedVisibleIds.includes(item.id)));
      setSelectedItemIds((ids) => ids.filter((id) => !selectedVisibleIds.includes(id)));
    } catch {
      setErrorMessage("선택한 장바구니 항목을 삭제하지 못했습니다.");
    }
  };

  const deleteVisibleItems = async () => {
    if (visibleItemIds.length === 0) {
      return;
    }

    try {
      await deleteCartItems(visibleItemIds);
      setErrorMessage(null);
      setCartItems((items) => items.filter((item) => !visibleItemIds.includes(item.id)));
      setSelectedItemIds((ids) => ids.filter((id) => !visibleItemIds.includes(id)));
    } catch {
      setErrorMessage("장바구니 항목을 삭제하지 못했습니다.");
    }
  };

  return {
    currentPage,
    errorMessage,
    isLoading,
    clearVisibleSelectedItems,
    deleteVisibleItems,
    deleteVisibleSelectedItems,
    selectedItemIds,
    selectedItems,
    selectedPrice,
    selectedQuantity,
    selectVisibleItems,
    totalPages,
    totalQuantity,
    visibleCartItems,
    setCurrentPage,
    toggleSelectedItem,
    updateQuantity,
  };
}
