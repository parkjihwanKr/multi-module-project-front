import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import StatusBadge from "../../../components/StatusBadge";
import { getMemeDetail, type MemeDetail } from "../api/getMemeList";

export default function MemeDetailPage() {
  const { memeId } = useParams();
  const navigate = useNavigate();
  const [meme, setMeme] = useState<MemeDetail | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!memeId) return;
    void getMemeDetail(memeId)
      .then(setMeme)
      .catch(() => setErrorMessage("밈 상세 정보를 불러오지 못했습니다."));
  }, [memeId]);

  return (
    <SiteLayout>
      <section className="products-page product-review-page" aria-labelledby="meme-detail-title">
        <header className="product-review-header">
          <p>관리자 &gt; 밈 관리 &gt; 상세</p>
          <h1 id="meme-detail-title">밈 상세</h1>
        </header>
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
        {!meme && !errorMessage ? <p role="status">밈 상세 정보를 불러오고 있습니다.</p> : null}
        {meme ? (
          <div className="meme-detail-card">
            <dl>
              <div><dt>밈 이름</dt><dd>{meme.name}</dd></div>
              <div><dt>설명</dt><dd>{meme.description || "-"}</dd></div>
              <div><dt>대표 노출</dt><dd>{meme.highlight ? "노출" : "미노출"}</dd></div>
              <div><dt>상태</dt><dd><StatusBadge status={meme.status} /></dd></div>
              <div><dt>2차적 저작물 허용</dt><dd>{meme.allowDerivative ? "허용" : "미허용"}</dd></div>
              <div><dt>상업적 이용 허용</dt><dd>{meme.allowCommercialUse ? "허용" : "미허용"}</dd></div>
              <div><dt>등록일</dt><dd>{formatDate(meme.createdAt)}</dd></div>
            </dl>
            <div className="meme-detail-actions">
              <button type="button" onClick={() => navigate("/memes")}>목록으로</button>
              <button type="button" onClick={() => navigate(`/memes/${memeId}/edit`)}>밈 수정</button>
            </div>
          </div>
        ) : null}
      </section>
    </SiteLayout>
  );
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR");
}
