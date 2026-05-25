export type MemeItem = {
  id: string;
  label: string;
};

export type EmojiItem = {
  id: string;
  symbol: string;
  label: string;
};

export type MemojiRequestPayload = {
  memeId: string;
  emojiId: string;
  message: string;
};
