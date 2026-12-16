export type MemeEmojiSummary = {
  id: string;
  memeId: string;
  emojiId: string;
  name: string;
  description?: string | null;
  status: string;
  createdAt: string;
};

export type MemeEmojiSummaryPage = {
  items: MemeEmojiSummary[];
  nextCursor: string | null;
  hasMore: boolean;
};
