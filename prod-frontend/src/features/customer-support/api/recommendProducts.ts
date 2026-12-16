import { requestProductRecommendations } from "../../search/api/searchProducts";
import type { ChatbotResponse } from "../types/chatbot";
import type { RecommendationInput } from "../types/recommendation";

export async function recommendProducts(input: string | RecommendationInput, signal?: AbortSignal, cursor?: string) {
  const request = typeof input === "string" ? { keyword: input } : input;
  const page = await requestProductRecommendations({ ...request, limit: 5, cursor }, signal);
  const response: ChatbotResponse = {
    kind: "CATALOG",
    answer: page.items.length
      ? "입력하신 내용과 의미가 비슷한 상품을 찾았어요. 상품을 눌러 자세히 확인해 보세요."
      : page.hasMore ? "현재 후보에서는 추천할 상품을 찾지 못했어요. 다음 추천을 확인해 보세요."
      : "관련 상품을 찾지 못했어요. 원하는 상품의 특징이나 용도를 바꿔 입력해 주세요.",
    products: page.items.map((item) => ({
      searchBoostScore: item.searchBoostScore ?? 0,
      id: item.id,
      sourceType: item.sourceType,
      title: item.title,
      price: item.price,
      thumbnailImageKey: item.coverImageKey ?? "",
      detailPath: `/${item.sourceType === "EMOJI" ? "emojis" : item.sourceType === "MEME_EMOJI" ? "meme-emojis" : "products"}/${encodeURIComponent(item.id)}`,
      category: item.category ?? "",
      tags: item.tags,
      colors: item.color,
      sizes: item.size,
    })),
    sources: [],
  };
  return { response, nextCursor: page.hasMore ? page.nextCursor : null };
}
