import { useState } from "react";
import SiteLayout from "../../../components/SiteLayout";

export default function PromotionCreatePage() {
  const [title, setTitle] = useState("프로모션");
  const [message, setMessage] = useState("프로모션을 등록해보세요!");
  const [period, setPeriod] = useState("2026.05.25 - 2026.06.30");

  return (
    <SiteLayout>
      <section className="promotion-form-section" aria-labelledby="promotion-form-title">
        <h1 id="promotion-form-title">프로모션 등록</h1>
        <form className="promotion-form">
          <label>
            제목
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label>
            안내 문구
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} />
          </label>
          <label>
            기간
            <input value={period} onChange={(event) => setPeriod(event.target.value)} />
          </label>
          <button type="button">등록</button>
        </form>

        <article className="promotion-preview" aria-label="프로모션 미리보기">
          <strong>{title || "프로모션"}</strong>
          <p>{message || "프로모션을 등록해보세요!"}</p>
          <span>{period || "기간 미정"}</span>
        </article>
      </section>
    </SiteLayout>
  );
}
