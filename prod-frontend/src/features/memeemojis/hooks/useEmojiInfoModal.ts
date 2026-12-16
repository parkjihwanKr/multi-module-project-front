import { useState } from "react";
import type { EmojiItem } from "../types";

export function useEmojiInfoModal() {
  const [previewEmoji, setPreviewEmoji] = useState<EmojiItem | null>(null);

  return { previewEmoji, setPreviewEmoji };
}
