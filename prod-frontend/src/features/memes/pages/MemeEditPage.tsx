import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FormSection from "../../../components/FormSection";
import ContentTextFeedback from "../../../components/ContentTextFeedback";
import { validateContentText, validateDraftContent } from "../../../utils/contentTextPolicy";
import SiteLayout from "../../../components/SiteLayout";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import { useAuth } from "../../auth/hooks/useAuth";
import { checkMemeNameAvailability } from "../api/checkMemeNameAvailability";
import { getMemeDetail, patchMeme } from "../api/getMemeList";

export default function MemeEditPage() {
  const { memeId } = useParams();
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const [name, setName] = useState("");
  const [initialName, setInitialName] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [nameCheckState, setNameCheckState] = useState<"idle" | "checking" | "available" | "error">("idle");

  useEffect(() => {
    if (!memeId) return;
    void getMemeDetail(memeId)
      .then((meme) => { setName(meme.name); setInitialName(meme.name); setDescription(meme.description ?? ""); })
      .catch(() => setMessage("밈 정보를 불러오지 못했습니다."))
      .finally(() => setIsLoading(false));
  }, [memeId]);

  const handleCheckMemeName = async () => {
    const error = validateContentText(name, "밈 이름");
    if (error) {
      setNameCheckState("error");
      setMessage(error);
      return;
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameCheckState("error");
      setMessage("밈 이름을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }
    if (trimmedName.length > 20) {
      setNameCheckState("error");
      setMessage("밈 이름은 20자 이내로 입력해 주세요.");
      return;
    }
    if (trimmedName === initialName) {
      setNameCheckState("available");
      showStandardResponseSuccess("현재 사용 중인 밈 이름입니다.");
      return;
    }

    try {
      setNameCheckState("checking");
      const response = await authorize((accessToken) => checkMemeNameAvailability(accessToken, trimmedName));
      setNameCheckState("available");
      showStandardResponseSuccess(response.message);
    } catch {
      setNameCheckState("error");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!memeId || isSubmitting) return;
    const error = validateDraftContent(name, description, "밈 이름");
    if (error) {
      setMessage(error);
      return;
    }
    if (name.trim() !== initialName && nameCheckState !== "available") {
      setNameCheckState("error");
      setMessage("변경한 밈 이름의 중복 체크를 먼저 완료해 주세요.");
      return;
    }
    try {
      setIsSubmitting(true);
      setMessage("");
      await authorize((accessToken) => patchMeme(accessToken, memeId, { name: name.trim(), description: description.trim() }));
      showStandardResponseSuccess("밈 정보를 수정했습니다.");
      navigate("/memes");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "밈 정보를 수정하지 못했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="promotion-create-page" aria-labelledby="meme-edit-title">
        <header className="promotion-create-header"><p>관리자 &gt; 밈 관리 &gt; 수정</p><h1 id="meme-edit-title">밈 수정</h1></header>
        {isLoading ? <p role="status">밈 정보를 불러오고 있습니다.</p> : (
          <form className="promotion-create-layout" onSubmit={handleSubmit}>
            <div className="promotion-create-fields"><FormSection number={1} title="기본 정보">
              <label className="promotion-create-field"><span>밈 이름 <b>*</b></span><div className="promotion-create-input-count"><div className="product-name-check-row"><input required maxLength={20} value={name} onChange={(event) => { setName(event.target.value); setNameCheckState("idle"); }} disabled={isSubmitting || nameCheckState === "checking"} /><button className="product-name-check-button" type="button" disabled={isSubmitting || nameCheckState === "checking"} onClick={() => void handleCheckMemeName()}>{nameCheckState === "checking" ? "확인 중" : "중복 체크"}</button></div><small>{name.length} / 20</small></div></label>
              <ContentTextFeedback value={name} fieldName="밈 이름" />
              <label className="promotion-create-field"><span>밈 설명 <b>*</b></span><div className="promotion-create-input-count"><textarea required maxLength={100} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} disabled={isSubmitting} /><small>{description.length} / 100</small></div></label>
              <ContentTextFeedback value={description} fieldName="밈 설명" description />
            </FormSection></div>
            <aside className="promotion-create-sidebar"><section className="promotion-create-preview"><h2>수정 요약 <span aria-hidden="true" /></h2><dl><div><dt>밈 이름</dt><dd>{name.trim() || "입력 전"}</dd></div><div><dt>밈 설명</dt><dd>{description.trim() || "입력 전"}</dd></div></dl></section><button type="submit" className="promotion-create-submit" disabled={isSubmitting}>{isSubmitting ? "수정 중" : "밈 수정"}</button>{message ? <p className="promotion-form-message" role="alert">{message}</p> : null}</aside>
          </form>
        )}
      </section>
    </SiteLayout>
  );
}
