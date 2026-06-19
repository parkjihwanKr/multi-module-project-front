import type { EmojiItem } from "../../memeemojis/types";

export async function getEmojiList(): Promise<EmojiItem[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 120));

  return [
    { id: "sunglasses", symbol: "😎", label: "선글라스" },
    { id: "money", symbol: "🤑", label: "머니" },
    { id: "fire", symbol: "🔥", label: "불타는 반응" },
    { id: "cry", symbol: "😭", label: "오열" },
    { id: "cat", symbol: "🐱", label: "고양이" },
    { id: "laugh", symbol: "😂", label: "웃참 실패" },
    { id: "thinking", symbol: "🤔", label: "고민 중" },
    { id: "heart-eyes", symbol: "😍", label: "반함" },
    { id: "angry", symbol: "😡", label: "분노" },
    { id: "surprised", symbol: "😮", label: "놀람" },
    { id: "sleepy", symbol: "😴", label: "졸림" },
    { id: "skull", symbol: "💀", label: "멘탈 사망" },
    { id: "clap", symbol: "👏", label: "박수" },
    { id: "thumbs-up", symbol: "👍", label: "좋아요" },
    { id: "party", symbol: "🥳", label: "축하" },
  ];
}