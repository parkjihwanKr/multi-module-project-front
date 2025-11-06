import { useState } from "react";

export function useProductReactions(productId?: string) {
  const [favorite, setFavorite] = useState(false);
  const [like, setLike] = useState<{ on: boolean; count: number }>({ on: false, count: 0 });

  const toggleFavorite = async () => {
    // TODO: await fetch(`/v1/products/${productId}/favorite`, { method: "POST" })
    setFavorite(v => !v);
  };

  const toggleLike = async () => {
    // TODO: await fetch(`/v1/products/${productId}/like`, { method: "POST" })
    setLike(s => ({ on: !s.on, count: s.on ? Math.max(0, s.count - 1) : s.count + 1 }));
  };

  return { favorite, like, toggleFavorite, toggleLike } as const;
}
