import type { EmojiItem } from "../types";

export async function getEmojiList(): Promise<EmojiItem[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 120));

  return [
    { id: "sunglasses", symbol: "😎", label: "선글라스" },
    { id: "money", symbol: "🤑", label: "머니" },
    { id: "fire", symbol: "🔥", label: "불타는 반응" },
    { id: "cry", symbol: "😭", label: "오열" },
    { id: "cat", symbol: "🐱", label: "고양이" },
  ];
}
