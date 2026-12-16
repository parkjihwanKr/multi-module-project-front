import { Link } from "react-router-dom";
import AdvertisementBadge, { isAdvertisement } from "../../../components/AdvertisementBadge";
import { toPublicProductImageUrl } from "../../products/utils/productImage";
import type { ChatbotResponse } from "../types/chatbot";
import ChatbotAnswerText from "./ChatbotAnswerText";

export default function ChatbotAnswer({ response, onNavigate }: { response: ChatbotResponse; onNavigate?: () => void }) {
  return (
    <div className="customer-support-answer">
      <ChatbotAnswerText text={response.answer} />
      {response.products.length > 0 && (
        <>
        <p className="advertisement-notice">광고 우선 추천 · 검색 조건에 맞는 상품을 광고 점수가 높은 순으로 보여드리며, 같은 점수는 관련도를 반영합니다.</p>
        <div className="chatbot-products">
          {response.products.map((product) => {
            const imageUrl = toPublicProductImageUrl(product.thumbnailImageKey);
            const validPath = /^\/(products|emojis|meme-emojis)\/[^/]+$/.test(product.detailPath);
            return validPath ? (
              <Link className={`chatbot-product${isAdvertisement(product.searchBoostScore) ? " is-advertisement" : ""}`} key={`${product.sourceType}:${product.id}`} to={product.detailPath} onClick={onNavigate}>
                {imageUrl ? <img src={imageUrl} alt="" /> : <span className="chatbot-product-image">상품</span>}
                <div>
                  {isAdvertisement(product.searchBoostScore) ? <AdvertisementBadge /> : null}
                  <strong>{product.title}</strong>
                  <span>{new Intl.NumberFormat("ko-KR").format(Number(product.price))}원</span>
                  <small>{[product.category, ...product.colors, ...product.sizes].filter(Boolean).join(" · ")}</small>
                </div>
              </Link>
            ) : null;
          })}
        </div>
        </>
      )}
      {response.sources.length > 0 && <p className="chatbot-sources">참고 안내: {response.sources.join(", ")}</p>}
    </div>
  );
}

