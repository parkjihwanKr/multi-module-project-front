import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { softDeleteMemeEmoji } from "../api/softDeleteMemeEmoji";

export default function MemeEmojiRequestDeletePage() {
  const { memeEmojiId } = useParams();
  const { authorize } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async () => {
    if (!memeEmojiId) return;
    try {
      setIsSubmitting(true);
      setMessage("");
      await authorize((accessToken) => softDeleteMemeEmoji(accessToken, memeEmojiId));
      navigate("/custom-emojis/requests", { replace: true });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "밈모지 요청 삭제에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="product-detail-page" aria-labelledby="meme-emoji-request-delete-title">
        <h1 id="meme-emoji-request-delete-title">밈모지 요청 취소</h1>
        <p>삭제한 밈모지 요청은 복구 전까지 목록과 판매 화면에서 노출되지 않습니다.</p>
        {message ? <p role="alert">{message}</p> : null}
        <div className="product-detail-actions">
          <button type="button" onClick={() => navigate(-1)} disabled={isSubmitting}>돌아가기</button>
          <button type="button" onClick={() => void submit()} disabled={isSubmitting || !memeEmojiId}>{isSubmitting ? "처리 중..." : "밈모지 요청 삭제"}</button>
        </div>
      </section>
    </SiteLayout>
  );
}
