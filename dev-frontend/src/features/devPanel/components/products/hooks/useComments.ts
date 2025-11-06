import { useState } from "react";

export type CommentItem = { id: string; text: string; createdAt: number };

export function useComments(productId?: string) {
  const [items, setItems] = useState<CommentItem[]>([]);
  const [text, setText] = useState("");

  const add = async () => {
    if (!text.trim()) return;
    // TODO: await fetch(`/v1/products/${productId}/comments`, { method: "POST", body: JSON.stringify({ text }) })
    setItems(prev => [
      { id: Math.random().toString(36).slice(2), text: text.trim(), createdAt: Date.now() },
      ...prev,
    ]);
    setText("");
  };

  return { items, text, setText, add } as const;
}
