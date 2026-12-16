import loadingBubble from "../../../asset/icon/customer-support/loading-bubble.svg";

export default function ChatbotLoadingBubble() {
  return <div className="meowbot-loading" role="status">
    <img src={loadingBubble} alt="" aria-hidden="true" />
    <span className="sr-only">미야오봇이 답변을 작성하고 있어요.</span>
  </div>;
}
