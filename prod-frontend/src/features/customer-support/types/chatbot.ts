export type ChatbotConversationMode = "support" | "recommendation";

export type ChatbotProduct = {
  searchBoostScore?: number | null;
  id: string;
  sourceType: string;
  title: string;
  price: string;
  thumbnailImageKey: string;
  detailPath: string;
  category: string;
  tags: string[];
  colors: string[];
  sizes: string[];
};
export type ChatbotResponse = {
  answer: string;
  kind: "CATALOG" | "GUIDE";
  products: ChatbotProduct[];
  sources: string[];
};
export type ChatbotRequest = {
  message: string;
  mode?: "AUTO" | "CATALOG" | "GUIDE";
  sourceType?: "PRODUCT" | "EMOJI" | "MEME_EMOJI" | "EMOJI_ITEM";
  category?: string;
  status?: "ON_SALE" | "COMING_SOON";
  tags?: string[];
  colors?: string[];
  sizes?: string[];
};
export type ChatbotSearchResult = { question: string; response: ChatbotResponse; status?: "" | "ON_SALE" | "COMING_SOON" };

