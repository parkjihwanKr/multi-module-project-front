export type MemeItem = {
  id: string;
  label: string;
};

export type { MemeEmojiSummary, MemeEmojiSummaryPage } from "./memeEmojiSummary";

export type EmojiItem = {
  id: string;
  symbol: string;
  label: string;
  description?: string;
  entitlementStatus?: string;
  ownerNickname?: string;
  purchasedAt?: string;
  coverImageKey?: string;
  imageKeys: string[];
};

export type MemeEmojiRequestPayload = {
  memeEmojiPackId: string;
  memeId: string;
  emojiId: string;
  name: string;
  description: string;
  details: string;
  price: string;
  tags: string[];
  searchable: boolean;
  saleStartAt: string;
  saleEndAt: string;
  coverImage: MemeEmojiImagePayload;
  imageOneDtoList: MemeEmojiImagePayload[];
};

export type MemeEmojiImagePayload = {
  fileKey: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  isPrimary: boolean;
};

export type MemeEmojiGuideType = "main" | "message";
