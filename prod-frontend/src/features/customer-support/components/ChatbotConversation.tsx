import { CONTENT_TEXT_GUIDELINES } from "../../../constants/contentTextPolicy";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { customerSupportIcons } from "../constants/customerSupportIcons";
import searchIcon from "../../../asset/icon/common/search.svg";
import { recommendProducts } from "../api/recommendProducts";
import type { ChatbotConversationMode } from "../types/chatbot";
import { createSupportChatbotMessage } from "../api/chatbotApi";
import { CHAT_HISTORY_LIMIT, readChatHistory, saveChatHistory, type ChatTurn } from "../utils/chatHistory";
import ChatbotAnswer from "./ChatbotAnswer";
import ChatbotLoadingBubble from "./ChatbotLoadingBubble";
import RecommendationForm from "./RecommendationForm";
import type { RecommendationInput } from "../types/recommendation";
import { summarizeRecommendation } from "../utils/recommendationInput";

type Props = { historyKey: string; active: boolean; mode?: ChatbotConversationMode; onNavigate: () => void };

export default function ChatbotConversation({ historyKey, active, mode = "support", onNavigate }: Props) {
  const [message, setMessage] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>(() => readChatHistory(historyKey, undefined, mode));
  const [pending, setPending] = useState(false);
  const [recommendationDraftOpen, setRecommendationDraftOpen] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  useEffect(() => { saveChatHistory(historyKey, turns); }, [historyKey, turns]);
  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active]);
  useEffect(() => () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);
  useEffect(() => {
    const transcript = transcriptRef.current;
    if (active && transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [active, turns]);

  const submit = async (event?: FormEvent<HTMLFormElement>, previousTurn?: ChatTurn, recommendation?: RecommendationInput) => {
    event?.preventDefault();
    const question = previousTurn?.question ?? (recommendation ? summarizeRecommendation(recommendation) : message.trim());
    if (!question || controllerRef.current) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    const id = previousTurn?.id ?? crypto.randomUUID();
    const timeout = window.setTimeout(() => controller.abort(), 28000);
    setTurns((current) => previousTurn
      ? current.map((turn) => turn.id === id ? { ...turn, waiting: true, error: undefined } : turn)
      : [...current, { id, question, recommendation, waiting: true }].slice(-CHAT_HISTORY_LIMIT));
    if (!previousTurn) setMessage("");
    setPending(true);
    try {
      const result = mode === "recommendation"
        ? await recommendProducts(previousTurn?.recommendation ?? recommendation ?? question, controller.signal, previousTurn?.nextCursor ?? undefined)
        : { response: await createSupportChatbotMessage(question, controller.signal), nextCursor: null };
      const previousProducts = previousTurn?.response?.products ?? [];
      const products = [...new Map(
        [...previousProducts, ...result.response.products].map((product) => [`${product.sourceType}:${product.id}`, product]),
      ).values()];
      const response = { ...result.response, products };
      if (previousProducts.length > 0 && result.response.products.length === 0) {
        response.answer = result.nextCursor
          ? "추가 후보에서는 상품을 찾지 못했어요. 다음 추천을 확인해 보세요."
          : "추가 추천이 끝났어요. 앞서 찾은 상품을 확인해 주세요.";
      }
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setTurns((current) => current.map((turn) => turn.id === id ? { ...turn, response, nextCursor: result.nextCursor, waiting: false } : turn));
      }
    } catch {
      if (controllerRef.current === controller) {
        const error = controller.signal.aborted
          ? "답변 요청 시간이 초과되었습니다. 질문을 다시 보내 주세요."
          : "답변을 가져오지 못했습니다. 잠시 후 질문을 다시 보내 주세요.";
        setTurns((current) => current.map((turn) => turn.id === id ? { ...turn, error, waiting: false } : turn));
        if (!previousTurn && mode === "support") setMessage(question);
      }
    } finally {
      window.clearTimeout(timeout);
      if (controllerRef.current === controller) {
        setPending(false);
        controllerRef.current = null;
      }
    }
  };

  return <div className="meowbot-conversation meowbot-conversation--chat">
    <div ref={transcriptRef} className="meowbot-transcript" role="log" aria-label={mode === "support" ? "미야오봇 고객센터 대화" : "미야오봇 상품 추천 대화"} aria-live={active ? "polite" : "off"}>
      <div className="meowbot-reply">
        <img className="meowbot-avatar" src={customerSupportIcons.shopping} alt="" aria-hidden="true" />
        <div className="meowbot-reply-content"><span className="meowbot-speaker">미야오봇</span>
          <div className="meowbot-welcome">
            <p>{mode === "support"
              ? "안녕하세요! 로그인, 구매 절차, 사이트 이용 방법 등 궁금한 내용을 물어보세요. 개인 주문·결제 상태 조회나 변경은 도와드릴 수 없어요."
              : "안녕하세요! 추천 상품 초안 안내서입니다. 상품명, 설명, 상품 타입(상품/이모지/밈모지), 카테고리, 태그의 다섯 가지 항목을 기반으로 상품을 추천하니 정확히 입력해 주시길 바랍니다."}</p>
            {mode === "recommendation" && <button type="button" className="meowbot-draft-button" disabled={pending}
              aria-expanded={recommendationDraftOpen} aria-controls="meowbot-recommendation-draft"
              onClick={() => setRecommendationDraftOpen(true)}>상품 추천 초안 생성</button>}
            {mode === "support" ? <details className="customer-support-content-policy">
              <summary>상품·프로모션·밈모지 등록 시 입력 가능한 문자</summary>
              {CONTENT_TEXT_GUIDELINES.map((guideline) => <p key={guideline}>{guideline}</p>)}
            </details> : null}
            <p>이 탭은 최근 {CHAT_HISTORY_LIMIT}개까지 보관돼요.</p>
          </div>
        </div>
      </div>
      {turns.map((turn) => <div className="meowbot-turn" key={turn.id}>
        <div className="meowbot-question"><span className="sr-only">나: </span>{turn.question}</div>
        <div className="meowbot-reply">
          <img className="meowbot-avatar" src={customerSupportIcons.shopping} alt="" aria-hidden="true" />
          <div className="meowbot-reply-content"><span className="meowbot-speaker">미야오봇</span>
            {turn.waiting ? <ChatbotLoadingBubble /> : turn.response
              ? <><ChatbotAnswer response={turn.response} onNavigate={onNavigate} />
                  {turn.error && <p role="alert">{turn.error}</p>}
                  {mode === "recommendation" && turn.nextCursor && <button type="button" disabled={pending} onClick={() => void submit(undefined, turn)}>다음 추천 보기</button>}</>
              : <p className="customer-support-answer">{turn.error}</p>}
          </div>
        </div>
      </div>)}
    </div>
    {mode === "recommendation" ? <RecommendationForm pending={pending} open={recommendationDraftOpen}
      onOpenChange={setRecommendationDraftOpen} onSubmit={(input) => void submit(undefined, undefined, input)} /> : <div className="meowbot-composer">
      <form className="customer-support-input" onSubmit={(event) => void submit(event)} aria-label={mode === "support" ? "고객센터 질문 입력" : "상품 추천 요청 입력"}>
        <label className="sr-only" htmlFor={`chatbot-message-${mode}`}>궁금한 내용</label>
        <input ref={inputRef} id={`chatbot-message-${mode}`} value={message} onChange={(event) => setMessage(event.target.value)}
          placeholder={mode === "support" ? "고객센터에 궁금한 내용을 입력해 주세요." : "찾고 싶은 상품의 특징이나 용도를 입력해 주세요."} maxLength={1000} disabled={pending} autoComplete="off" />
        <button type="submit" aria-label="질문 보내기" disabled={pending || !message.trim()}>
          <img src={searchIcon} alt="" aria-hidden="true" />
        </button>
      </form>
    </div>}
  </div>;
}
