import { useState } from "react";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import FormSection from "../../../components/FormSection";
import ContentTextFeedback from "../../../components/ContentTextFeedback";
import { validateContentText, validateDraftContent } from "../../../utils/contentTextPolicy";
import CautionModal from "../../../common/CautionModal";
import SiteLayout from "../../../components/SiteLayout";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import { useAuth } from "../../auth/hooks/useAuth";
import { checkMemeNameAvailability } from "../api/checkMemeNameAvailability";
import { createMeme } from "../api/createMeme";

type MemeForm = {
  name: string;
  description: string;
  allowDerivative: boolean;
  allowCommercialUse: boolean;
};

const initialForm: MemeForm = {
  name: "",
  description: "",
  allowDerivative: false,
  allowCommercialUse: false,
};

export default function MemeCreatePage() {
  const { authorize } = useAuth();
  const [form, setForm] = useState<MemeForm>(initialForm);
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [nameCheckState, setNameCheckState] = useState<"idle" | "checking" | "available" | "error">("idle");

  const updateForm = <K extends keyof MemeForm>(key: K, value: MemeForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === "name") setNameCheckState("idle");
  };

  const handleCheckMemeName = async () => {
    const error = validateContentText(form.name, "밈 이름");
    if (error) {
      setNameCheckState("error");
      setMessage(error);
      return;
    }
    const name = form.name.trim();
    if (!name) {
      setNameCheckState("error");
      setMessage("밈 이름을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }
    if (name.length > 20) {
      setNameCheckState("error");
      setMessage("밈 이름은 20자 이내로 입력해 주세요.");
      return;
    }

    try {
      setNameCheckState("checking");
      const response = await authorize((accessToken) => checkMemeNameAvailability(accessToken, name));
      setNameCheckState("available");
      showStandardResponseSuccess(response.message);
    } catch {
      setNameCheckState("error");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const error = validateDraftContent(form.name, form.description, "밈 이름");
    if (error) {
      setMessage(error);
      return;
    }
    if (nameCheckState !== "available") {
      setNameCheckState("error");
      setMessage("밈 이름 중복 체크를 먼저 완료해 주세요.");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");
      await authorize(() => createMeme({
        name: form.name.trim(),
        description: form.description.trim(),
        allowDerivative: form.allowDerivative,
        allowCommercialUse: form.allowCommercialUse,
      }));
      setForm(initialForm);
      setNameCheckState("idle");
      showStandardResponseSuccess("생성된 밈은 매주 월요일 오전4시에 업데이트됩니다.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "밈을 생성하지 못했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="promotion-create-page" aria-labelledby="meme-create-title">
        <header className="promotion-create-header">
          <div>
            <p>관리자 &gt; 밈 생성</p>
            <div className="promotion-create-title-row">
              <h1 id="meme-create-title">밈 생성</h1>
              <button
                className="promotion-create-title-guide"
                type="button"
                aria-label="밈 생성 가이드 보기"
                onClick={() => setIsGuidelineOpen(true)}
              >
                <img src={guidelineIcon} alt="" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="기본 정보">
              <label className="promotion-create-field">
                <span>밈 이름 <b>*</b></span>
                <div className="promotion-create-input-count">
                  <div className="product-name-check-row">
                    <input
                      required
                      maxLength={20}
                      placeholder="밈 이름을 입력하세요"
                      value={form.name}
                      onChange={(event) => updateForm("name", event.target.value)}
                      disabled={isSubmitting || nameCheckState === "checking"}
                    />
                    <button
                      className="product-name-check-button"
                      type="button"
                      disabled={isSubmitting || nameCheckState === "checking"}
                      onClick={() => void handleCheckMemeName()}
                    >
                      {nameCheckState === "checking" ? "확인 중" : "중복 체크"}
                    </button>
                  </div>
                  <small>{form.name.length} / 20</small>
                </div>
                <ContentTextFeedback value={form.name} fieldName="밈 이름" />
              </label>
              <label className="promotion-create-field">
                <span>밈 설명 <b>*</b></span>
                <div className="promotion-create-input-count">
                  <textarea
                    required
                    maxLength={100}
                    rows={4}
                    placeholder="밈의 특징과 사용 맥락을 입력하세요"
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    disabled={isSubmitting}
                  />
                  <small>{form.description.length} / 100</small>
                </div>
                <ContentTextFeedback value={form.description} fieldName="밈 설명" description />
              </label>
            </FormSection>

            <FormSection number={2} title="사용 정책">
              <label className="promotion-create-field">
                <span>2차 가공 허용 <b>*</b></span>
                <select
                  value={String(form.allowDerivative)}
                  onChange={(event) => updateForm("allowDerivative", event.target.value === "true")}
                  disabled={isSubmitting}
                >
                  <option value="false">허용 안 함</option>
                  <option value="true">허용</option>
                </select>
              </label>
              <label className="promotion-create-field">
                <span>상업적 사용 허용 <b>*</b></span>
                <select
                  value={String(form.allowCommercialUse)}
                  onChange={(event) => updateForm("allowCommercialUse", event.target.value === "true")}
                  disabled={isSubmitting}
                >
                  <option value="false">허용 안 함</option>
                  <option value="true">허용</option>
                </select>
              </label>
            </FormSection>
          </div>

          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview">
              <h2>밈 생성 요약 <span aria-hidden="true" /></h2>
              <dl>
                <div><dt>밈 이름</dt><dd>{form.name.trim() || "입력 전"}</dd></div>
                <div><dt>밈 설명</dt><dd>{form.description.trim() || "입력 전"}</dd></div>
                <div><dt>2차 가공</dt><dd>{form.allowDerivative ? "허용" : "허용 안 함"}</dd></div>
                <div><dt>상업적 사용</dt><dd>{form.allowCommercialUse ? "허용" : "허용 안 함"}</dd></div>
              </dl>
              <p className="promotion-create-notice">생성된 밈은 밈모지 상품 등록 시 선택할 수 있습니다.</p>
            </section>
            <button type="submit" className="promotion-create-submit" disabled={isSubmitting}>
              {isSubmitting ? "생성 중" : "밈 생성"}
            </button>
            {message ? <p className="promotion-form-message" role="status">{message}</p> : null}
          </aside>
        </form>
      </section>

      {isGuidelineOpen ? (
        <CautionModal
          title="밈 생성 가이드"
          items={[
            "밈 이름은 20자 이내로 작성해 주세요.",
            "밈 설명은 100자 이내로 작성해 주세요.",
            "2차 가공 및 상업적 사용 허용 여부를 정확히 설정해 주세요.",
          ]}
          onClose={() => setIsGuidelineOpen(false)}
        />
      ) : null}
    </SiteLayout>
  );
}
