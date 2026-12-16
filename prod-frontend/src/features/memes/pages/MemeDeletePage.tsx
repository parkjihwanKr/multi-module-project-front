import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMemeDetail, softDeleteMeme } from "../api/getMemeList";

export default function MemeDeletePage() {
  const { memeId } = useParams();
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!memeId) return;
    void getMemeDetail(memeId).then((meme) => setName(meme.name)).catch(() => setMessage("밈 정보를 불러오지 못했습니다.")).finally(() => setIsLoading(false));
  }, [memeId]);

  const handleDelete = async () => {
    if (!memeId || isSubmitting) return;
    try {
      setIsSubmitting(true);
      setMessage("");
      await authorize((accessToken) => softDeleteMeme(accessToken, memeId));
      showStandardResponseSuccess("밈을 삭제했습니다.");
      navigate("/memes");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "밈을 삭제하지 못했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return <SiteLayout><section className="promotion-create-page" aria-labelledby="meme-delete-title"><header className="promotion-create-header"><p>관리자 &gt; 밈 관리 &gt; 삭제</p><h1 id="meme-delete-title">밈 삭제</h1></header>{isLoading ? <p role="status">밈 정보를 불러오고 있습니다.</p> : <div className="promotion-create-layout"><div className="promotion-create-fields"><section className="promotion-create-preview"><h2>삭제 대상 <span aria-hidden="true" /></h2><dl><div><dt>밈 이름</dt><dd>{name || "-"}</dd></div></dl><p className="promotion-create-notice">삭제된 밈은 밈모지 생성과 상품 등록에서 선택할 수 없습니다.</p></section></div><aside className="promotion-create-sidebar"><button type="button" className="promotion-create-submit" disabled={isSubmitting || !name} onClick={() => void handleDelete()}>{isSubmitting ? "삭제 중" : "밈 삭제"}</button><button type="button" className="promotion-create-submit" onClick={() => navigate("/memes")} disabled={isSubmitting}>목록으로</button>{message ? <p className="promotion-form-message" role="alert">{message}</p> : null}</aside></div>}</section></SiteLayout>;
}
