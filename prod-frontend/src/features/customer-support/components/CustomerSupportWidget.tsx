import { MEOWBOT_NAME, MEOWBOT_KOREAN_NAME, meowbotFunctions } from "../constants/meowbot";
import ScrollToTopButton from "../../../components/ScrollToTopButton";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { customerSupportIcons } from "../constants/customerSupportIcons";
import closeIcon from "../../../asset/icon/common/close.svg";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import CautionModal from "../../../common/CautionModal";
import { chatbotGuidelines } from "../constants/chatbotGuidelines";
import ChatbotConversation from "./ChatbotConversation";
import { chatHistoryKey } from "../utils/chatHistory";
import type { ChatbotConversationMode } from "../types/chatbot";
import { supportQuestions } from "../constants/supportQuestions";

type Bot = "faq" | "support";
const icons = { faq: customerSupportIcons.support, support: customerSupportIcons.shopping };

export default function CustomerSupportWidget() {
  const { authStatus, claims, user } = useAuth();
  const location = useLocation();
  const [conversationMode, setConversationMode] = useState<ChatbotConversationMode>("support");
  const [activeBot, setActiveBot] = useState<Bot | null>(null);
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const guidelineButtonRef = useRef<HTMLButtonElement>(null);
  const faqLauncherRef = useRef<HTMLButtonElement>(null);
  const chatLauncherRef = useRef<HTMLButtonElement>(null);
  const previousBot = useRef<Bot>("faq");
  const closeRef = useRef<HTMLButtonElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const previousHistoryKey = useRef<string | null>(null);
  const id = useId();
  const isOpen = activeBot !== null;
  const isChat = activeBot === "support";
  const displayedBot = activeBot ?? "faq";
  const owner = authStatus === "authenticated" ? user?.id || claims.sub || user?.email : "guest";
  const historyKey = authStatus !== "checking" && owner ? chatHistoryKey(owner) : null;

  useEffect(() => {
    const openSupport = () => { setConversationMode("support"); setActiveBot("support"); };
    window.addEventListener("open-ai-customer-support", openSupport);
    return () => window.removeEventListener("open-ai-customer-support", openSupport);
  }, []);

  useEffect(() => {
    if (location.pathname === "/products/search") setActiveBot(null);
  }, [location.pathname, location.key]);

  useEffect(() => {
    if (previousHistoryKey.current && previousHistoryKey.current !== historyKey) {
      try { sessionStorage.removeItem(previousHistoryKey.current); sessionStorage.removeItem(previousHistoryKey.current + ":recommendation"); } catch { /* 저장이 제한된 브라우저 */ }
    }
    previousHistoryKey.current = historyKey;
  }, [historyKey]);

  useEffect(() => { setIsGuidelineOpen(false); }, [activeBot, conversationMode]);
  useEffect(() => {
    if (!isGuidelineOpen) return;
    const opener = guidelineButtonRef.current;
    document.querySelector<HTMLButtonElement>(".caution-modal-header button")?.focus();
    return () => { opener?.focus(); };
  }, [isGuidelineOpen]);
  useEffect(() => {
    if (activeBot === "faq" && selectedId) answerRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeBot, selectedId]);
  useEffect(() => {
    if (!isOpen) {
      if (wasOpen.current) (previousBot.current === "faq" ? faqLauncherRef : chatLauncherRef).current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    previousBot.current = activeBot!;
    closeRef.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector(".header-modal-backdrop")) {
        event.preventDefault();
        event.stopPropagation();
        setActiveBot(null);
      }
    };
    document.addEventListener("keydown", handleEscape, true);
    return () => document.removeEventListener("keydown", handleEscape, true);
  }, [isOpen, activeBot]);

  return createPortal(
    <div className="customer-support-widget">
      <div className="customer-support-launchers">
        <ScrollToTopButton className="customer-support-launcher" />
        <button ref={faqLauncherRef} className="customer-support-launcher" type="button" aria-label="미야오봇 1 자주 묻는 질문 열기"
          title="미야오봇 · 자주 묻는 질문" aria-haspopup="dialog" aria-expanded={activeBot === "faq"} aria-controls={id}
          onClick={() => setActiveBot(activeBot === "faq" ? null : "faq")}>
          <img src={icons.faq} alt="" aria-hidden="true" />
        </button>
        <button ref={chatLauncherRef} className="customer-support-launcher" type="button" aria-label="미야오봇 2 고객센터 채팅 열기"
          title="미야오봇 · 고객센터 질의응답" aria-haspopup="dialog" aria-expanded={isChat} aria-controls={id}
          onClick={() => setActiveBot(isChat ? null : "support")}>
          <img src={icons.support} alt="" aria-hidden="true" />
        </button>
      </div>
      <section hidden={!isOpen} className={"customer-support-panel" + (isChat ? " customer-support-panel--chat" : "")}
        id={id} role="dialog" aria-labelledby={id + "-title"}>
        <header className="customer-support-heading">
          <img src={icons[displayedBot]} alt="" aria-hidden="true" />
          <h2 id={id + "-title"}>{MEOWBOT_NAME}</h2>
          <button ref={closeRef} className="customer-support-close" type="button" aria-label={MEOWBOT_NAME + " 닫기"} onClick={() => setActiveBot(null)}>
            <img src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </header>
        <div className="meowbot-function">
          {isChat ? <select className="meowbot-mode-select" aria-label="미야오봇 기능 선택" value={conversationMode}
            onChange={(event) => setConversationMode(event.target.value as ChatbotConversationMode)}>
            <option value="support">미야오봇 · 고객센터 질의응답</option>
            <option value="recommendation">미야오 봇 · 상품 추천</option>
          </select> : <p>{MEOWBOT_KOREAN_NAME} · {meowbotFunctions[displayedBot]}</p>}
          <button ref={guidelineButtonRef} className="meowbot-guideline-button" type="button"
            aria-label={MEOWBOT_KOREAN_NAME + " " + (isChat && conversationMode === "recommendation" ? "상품 추천" : meowbotFunctions[displayedBot]) + " 사용방법 및 주의사항 보기"}
            title="사용방법 및 주의사항" aria-haspopup="dialog" aria-expanded={isGuidelineOpen}
            onClick={() => setIsGuidelineOpen(true)}>
            <img src={guidelineIcon} alt="" aria-hidden="true" />
          </button>
        </div>
        <div className={"customer-support-body" + (isChat ? " customer-support-body--chat" : "")}>
          {activeBot === "faq" && <div className="customer-support-questions" aria-label="자주 묻는 질문">
            {supportQuestions.map((item) => (
              <div className="customer-support-question-block" key={item.id}>
                <button type="button" aria-expanded={selectedId === item.id}
                  aria-controls={id + "-answer-" + item.id}
                  onClick={() => setSelectedId((current) => current === item.id ? null : item.id)}>
                  {item.question}
                </button>
                {selectedId === item.id && <div ref={answerRef} className="customer-support-answer customer-support-faq-answer"
                  id={id + "-answer-" + item.id} role="status" aria-live="polite"><p>{item.answer}</p></div>}
              </div>
            ))}
            <div className="customer-support-question-block">
              <button type="button" aria-haspopup="dialog" onClick={() => { setSelectedId(null); setConversationMode("support"); setActiveBot("support"); }}>
                미야오봇에게 궁금한게 있나요?
              </button>
            </div>
          </div>}
          <div hidden={!isChat} className="meowbot-chat-container">
            {historyKey ? (["support", "recommendation"] as const).map((mode) => {
              const modeHistoryKey = mode === "support" ? historyKey : historyKey + ":recommendation";
              return <div key={modeHistoryKey} hidden={!isChat || conversationMode !== mode}>
                <ChatbotConversation historyKey={modeHistoryKey} mode={mode} active={isChat && conversationMode === mode}
                  onNavigate={() => setActiveBot(null)} />
              </div>;
            }) : <p>채팅을 준비하고 있어요.</p>}
          </div>
        </div>
      </section>
      {isOpen && isGuidelineOpen && activeBot && <CautionModal
        title={chatbotGuidelines[activeBot === "support" ? conversationMode : "faq"].title} items={chatbotGuidelines[activeBot === "support" ? conversationMode : "faq"].items}
        onClose={() => setIsGuidelineOpen(false)} />}
    </div>,
    document.body,
  );
}
