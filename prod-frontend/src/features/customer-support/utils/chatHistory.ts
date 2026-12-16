import type { ChatbotConversationMode, ChatbotProduct, ChatbotResponse } from "../types/chatbot";
import type { RecommendationInput } from "../types/recommendation";
import { isRecommendationInput } from "./recommendationInput";

export type ChatTurn = {
  id: string;
  question: string;
  response?: ChatbotResponse;
  waiting: boolean;
  error?: string;
  nextCursor?: string | null;
  recommendation?: RecommendationInput;
};

export const CHAT_HISTORY_LIMIT = 100;
export function chatHistoryKey(owner: string, mode: ChatbotConversationMode = "support"): string {
  return "meowbot:support:v1:" + encodeURIComponent(owner) + (mode === "recommendation" ? ":recommendation" : "");
}

function isChatResponse(value: unknown, mode: ChatbotConversationMode): value is ChatbotResponse {
  if (!value || typeof value !== "object") return false;
  const response = value as Partial<ChatbotResponse>;
  return response.kind === (mode === "support" ? "GUIDE" : "CATALOG") && typeof response.answer === "string"
    && Array.isArray(response.products) && (mode === "support" ? response.products.length === 0 : response.products.every(isProduct))
    && Array.isArray(response.sources) && response.sources.every((source) => typeof source === "string");
}

function isProduct(value: unknown): value is ChatbotProduct {
  if (!value || typeof value !== "object") return false;
  const product = value as Record<string, unknown>;
  return ["id", "sourceType", "title", "price", "thumbnailImageKey", "detailPath", "category"].every((field) => typeof product[field] === "string")
    && (product.searchBoostScore == null || (typeof product.searchBoostScore === "number" && Number.isFinite(product.searchBoostScore)))
    && ["tags", "colors", "sizes"].every((field) => Array.isArray(product[field]) && (product[field] as unknown[]).every((item) => typeof item === "string"));
}

export function readChatHistory(key: string, storage?: Storage, mode: ChatbotConversationMode = "support"): ChatTurn[] {
  try {
    const stored: unknown = JSON.parse((storage ?? sessionStorage).getItem(key) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((turn): turn is ChatTurn => Boolean(turn) && typeof turn === "object"
      && typeof turn.id === "string" && typeof turn.question === "string"
      && turn.question.length <= 1000 && (turn.response === undefined || isChatResponse(turn.response, mode))
      && (turn.nextCursor == null || typeof turn.nextCursor === "string")
      && (turn.recommendation === undefined || isRecommendationInput(turn.recommendation))
      && (turn.error === undefined || typeof turn.error === "string"))
      .slice(-CHAT_HISTORY_LIMIT)
      .map((turn) => ({ ...turn, waiting: false,
        ...(!turn.response && !turn.error ? { error: "답변이 완료되지 않았습니다. 질문을 다시 보내 주세요." } : {}),
      }));
  } catch {
    return [];
  }
}

export function saveChatHistory(key: string, turns: ChatTurn[], storage?: Storage): void {
  try {
    (storage ?? sessionStorage).setItem(key, JSON.stringify(turns.slice(-CHAT_HISTORY_LIMIT)));
  } catch {
    // 브라우저 저장이 제한되어도 현재 화면의 대화는 유지한다.
  }
}
