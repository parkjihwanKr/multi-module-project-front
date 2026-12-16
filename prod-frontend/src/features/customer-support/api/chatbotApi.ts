import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { HttpError } from "../../auth/api/HttpError";
import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { ChatbotRequest, ChatbotResponse } from "../types/chatbot";

export async function createChatbotMessage(
  bot: "support",
  request: ChatbotRequest,
  signal?: AbortSignal,
  options: { suppressErrorModal?: boolean } = {},
) {
  try {
    const response = await fetch(new URL(`/v1/chatbots/${bot}/messages`, API_GATEWAY), {
      method: "POST",
      credentials: REQUEST_CREDENTIALS.INCLUDE,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(request),
      signal: signal ?? AbortSignal.timeout(28000),
    });
    return await readStandardResponse<ChatbotResponse>(response, "Meowbot 질문", {
      failureMessage: "답변을 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      suppressErrorModal: options.suppressErrorModal,
    });
  } catch (error) {
    // 화면 전환에 따른 요청 취소는 호출자가 처리한다.
    if (signal?.aborted) throw error;
    // 표준 응답 오류는 readStandardResponse가 코드와 메시지를 보존해 표시한다.
    if (!options.suppressErrorModal && !(error instanceof HttpError && [400, 403, 404, 429, 500].includes(error.status))) {
      showStandardResponseError({ code: null, status: 500,
        message: "답변을 가져오지 못했습니다. 잠시 후 다시 시도해 주세요." });
    }
    throw error;
  }
}
export async function createSupportChatbotMessage(message: string, signal?: AbortSignal): Promise<ChatbotResponse> {
  const response = await createChatbotMessage("support", { message, mode: "GUIDE" }, signal, { suppressErrorModal: true });
  if (response.kind !== "GUIDE" || response.products.length !== 0) {
    throw new Error("고객센터 안내 응답이 올바르지 않습니다.");
  }
  return response;
}

