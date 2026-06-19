import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";

export default function MemeEmojiRefundPage() {
  const navigate = useNavigate();
  const { packId } = useParams();
  const [searchParams] = useSearchParams();
  const [reason, setReason] = useState("");
  const refundTargetName = searchParams.get("name") || (packId ? `${packId}번 팩` : "전체");

  return (
    <SiteLayout>
      <section className="post-create-page" aria-labelledby="meme-refund-title">
        <header>
          <h1 id="meme-refund-title">이모지/밈모지 환불</h1>
          <p>선택한 팩의 환불 사유를 입력해 주세요.</p>
        </header>
        <form className="post-create-form" onSubmit={(event) => {
          event.preventDefault();
          navigate("/custom-emojis/my");
          }}>
          <label>
            <span>환불 대상</span>
            <input readOnly value={refundTargetName} />
          </label>
          <label>
            <span>환불 사유</span>
            <textarea required maxLength={255} rows={6} value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
          <div className="post-create-actions">
            <button type="submit">환불 요청</button>
            <Link to="/custom-emojis/my">취소</Link>
          </div>
        </form>
      </section>
    </SiteLayout>
  );
}
