export type MemeItem = {
  id: string;
  label: string;
};

export type EmojiItem = {
  id: string;
  symbol: string;
  label: string;
};

export type MemeEmojiRequestPayload = {
  memeId: string;
  emojiId: string;
  message: string;
};

export type MemeEmojiGuideType = "main" | "draft" | "message";
