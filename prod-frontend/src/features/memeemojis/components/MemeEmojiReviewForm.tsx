import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import FinalApprovalActions from "../../../common/components/FinalApprovalActions";
import { formatKoreaDateRange } from "../../../common/utils/koreaDate";
import mascotCat from "../../../asset/mascots/mascot-cat-01.png";
import FormSection from "../../../components/FormSection";
import ReviewDecisionPageFrame from "../../../components/review/ReviewDecisionPageFrame";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import StatusBadge from "../../../components/StatusBadge";
import { useAuth } from "../../auth/hooks/useAuth";
import { ProductTagSelector } from "../../products/components/ProductFormShared";
import type { ProductTagCode } from "../../products/constants/types";
import { checkMemeEmojiNameAvailability } from "../api/checkMemeEmojiNameAvailability";
import {
  approveMemeEmojiDraft,
  approveMemeEmojiFinal,
  approveMemeEmojiFinalByRequester,
  rejectMemeEmojiDraft,
  rejectMemeEmojiFinal,
  type FinalImageDecisionRequest,
} from "../api/reviewMemeEmoji";
import type { MemeEmojiReviewItem } from "../data/memeEmojiReviewItems";

export type MemeEmojiReviewMode = "illustratorDraft" | "adminDraft" | "finalSubmit" | "adminFinal" | "ownerFinal";

type Props = {
  item: MemeEmojiReviewItem;
  mode: MemeEmojiReviewMode;
};

const modeConfig: Record<MemeEmojiReviewMode, { breadcrumb: string; notice: string; submitLabel: string; title: string }> = {
  illustratorDraft: {
    breadcrumb: "커스텀 이모지 > 요청 현황 > 초안 검토",
    notice: "초안 등록 상태의 요청 사항을 확인한 뒤 초안 제작 가능 여부를 승인하거나 반려합니다.",
    submitLabel: "초안 승인",
    title: "밈모지 요청 초안 검토",
  },
  adminDraft: {
    breadcrumb: "커스텀 이모지 > 관리자 > 초안 승인",
    notice: "관리자는 등록된 초안의 기본 정보와 요청 사항을 확인한 뒤 초안 승인 여부를 결정합니다.",
    submitLabel: "초안 승인",
    title: "밈모지 초안 승인",
  },
  finalSubmit: {
    breadcrumb: "커스텀 이모지 > 요청 현황 > 최종안 제출",
    notice: "초안 승인 이후 제작된 최종안을 확인하고 제출 처리합니다.",
    submitLabel: "최종안 제출",
    title: "밈모지 최종안 제출",
  },
  adminFinal: {
    breadcrumb: "커스텀 이모지 > 관리자 > 최종안 승인",
    notice: "관리자는 제출된 최종 이미지별 승인 여부를 확인하고 최종안을 승인하거나 반려합니다.",
    submitLabel: "최종안 승인",
    title: "밈모지 최종안 승인",
  },
  ownerFinal: {
    breadcrumb: "커스텀 이모지 > 나의 등록 현황 > 최종안 승인",
    notice: "등록자는 제출된 최종안을 확인하고 이미지별 승인 또는 반려 의견을 남깁니다.",
    submitLabel: "최종안 승인",
    title: "내 밈모지 최종안 승인",
  },
};

export default function MemeEmojiReviewForm({ item, mode }: Props) {
  const { authorize } = useAuth();
  const config = modeConfig[mode];
  const isFinalMode = mode === "finalSubmit" || mode === "adminFinal" || mode === "ownerFinal";
  const isRequesterFinalApproval = mode === "ownerFinal";
  const isAdminReview = mode === "adminDraft" || mode === "adminFinal";
  const [rejectReason, setRejectReason] = useState("");
  const [rejectedImageIds, setRejectedImageIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [name, setName] = useState(item.title);
  const [nameCheckState, setNameCheckState] = useState<"idle" | "checking" | "available" | "error">("idle");
  const [checkedName, setCheckedName] = useState<string | null>(null);
  const [description, setDescription] = useState(item.description);
  const [price, setPrice] = useState(String(item.price));
  const [saleStartAt, setSaleStartAt] = useState(todayAsDateInputValue());
  const [saleEndAt, setSaleEndAt] = useState(todayAsDateInputValue());
  const [tags, setTags] = useState<ProductTagCode[]>(["CUTE"]);

  const finalImageDecisions = useMemo<FinalImageDecisionRequest[]>(
    () =>
      item.finalImages.map((image) => ({
        approve: !rejectedImageIds.includes(image.id),
        imageId: image.id,
        rejectReason: rejectedImageIds.includes(image.id) ? rejectReason.trim() : undefined,
      })),
    [item.finalImages, rejectedImageIds, rejectReason],
  );

  const handleNameChange = (nextName: string) => {
    setName(nextName);
    setNameCheckState("idle");
    setCheckedName(null);
  };

  const handleCheckMemeEmojiName = async () => {
    const normalizedName = name.trim();
    if (!normalizedName) {
      setNameCheckState("error");
      setMessage("밈모지 명을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }

    setNameCheckState("checking");
    setMessage("");
    try {
      const response = await authorize((accessToken) =>
        checkMemeEmojiNameAvailability(accessToken, normalizedName));
      setNameCheckState("available");
      setCheckedName(normalizedName);
      showStandardResponseSuccess(response.message);
    } catch (error) {
      setNameCheckState("error");
      setCheckedName(null);
      setMessage(error instanceof Error ? error.message : "밈모지 명 중복 확인에 실패했습니다.");
    }
  };

  const handleApprove = async () => {
    if (isRequesterFinalApproval && (nameCheckState !== "available" || checkedName !== name.trim())) {
      setNameCheckState("error");
      setMessage("요청자 최종 승인은 현재 밈모지 명의 중복 체크를 완료한 뒤 진행할 수 있습니다.");
      return;
    }

    if (isRequesterFinalApproval && !isValidPrice(price)) {
      setMessage("가격은 100원부터 3,000원까지의 정수로 입력해 주세요.");
      return;
    }

    if (isFinalMode && !finalImageDecisions.length) {
      setMessage("최종안 이미지가 없습니다. 이미지가 포함된 밈모지 상세 응답을 확인해 주세요.");
      return;
    }
    setIsSubmitting(true);
    setMessage("");

    try {
      if (isFinalMode) {
        const imageDecisions = finalImageDecisions.map((decision) => ({ ...decision, approve: true, rejectReason: undefined }));
        if (mode === "ownerFinal") {
          await authorize((accessToken) => approveMemeEmojiFinalByRequester(item.id, {
            name: name.trim(), description: description.trim(), price: price.trim(),
            saleStartAt: toUtcStartOfDay(saleStartAt), saleEndAt: toUtcEndOfDay(saleEndAt),
            tags, imageDecisions,
          }, accessToken));
        } else {
          await authorize((accessToken) => approveMemeEmojiFinal(item.id, imageDecisions, accessToken));
        }
      } else {
        await authorize((accessToken) => approveMemeEmojiDraft(item.id, accessToken));
      }
      showStandardResponseSuccess(`${config.submitLabel} 처리가 완료되었습니다.`);
    } catch {
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setMessage("반려 사유를 입력해 주세요.");
      return;
    }

    if (isFinalMode && !finalImageDecisions.length) {
      setMessage("최종안 이미지가 없습니다. 이미지가 포함된 밈모지 상세 응답을 확인해 주세요.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      if (isFinalMode) {
        const decisions = finalImageDecisions.map((decision) => ({
          ...decision,
          approve: rejectedImageIds.length ? decision.approve : false,
          rejectReason: decision.approve && rejectedImageIds.length ? undefined : rejectReason.trim(),
        }));
        await authorize((accessToken) => rejectMemeEmojiFinal(item.id, decisions, accessToken));
      } else {
        await authorize((accessToken) => rejectMemeEmojiDraft(item.id, rejectReason.trim(), accessToken));
      }
      setMessage("반려 처리가 완료되었습니다.");
    } catch {
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleRejectedImage = (imageId: string) => {
    setRejectedImageIds((current) =>
      current.includes(imageId) ? current.filter((id) => id !== imageId) : [...current, imageId],
    );
  };

  return (
    <ReviewDecisionPageFrame
      breadcrumb={config.breadcrumb}
      className="meme-emoji-review-page"
      headingId="meme-emoji-review-title"
      title={config.title}
    >
      <div className="promotion-create-layout">
        <div className="promotion-create-fields">
          <FormSection number={1} title={isRequesterFinalApproval ? "요청 기본 정보 수정" : "요청 기본 정보"}>
            <label className="promotion-create-field">
              <span>밈모지 명</span>
              {isRequesterFinalApproval ? (
                <div className="promotion-create-input-count">
                  <div className="product-name-check-row">
                    <input
                      maxLength={20}
                      value={name}
                      onChange={(event) => handleNameChange(event.target.value)}
                      disabled={nameCheckState === "checking" || isSubmitting}
                    />
                    <button
                      className="product-name-check-button"
                      type="button"
                      disabled={nameCheckState === "checking" || isSubmitting}
                      onClick={() => void handleCheckMemeEmojiName()}
                    >
                      {nameCheckState === "checking" ? "확인 중" : "중복 체크"}
                    </button>
                  </div>
                  <small>{name.length} / 20</small>
                  {nameCheckState === "available" ? (
                    <em className="product-name-check-status">중복 확인이 완료되었습니다.</em>
                  ) : nameCheckState === "error" ? (
                    <em className="product-name-check-status is-error">중복 체크가 필요합니다.</em>
                  ) : null}
                </div>
              ) : (
                <input maxLength={20} readOnly value={item.title} />
              )}
            </label>
            <label className="promotion-create-field">
              <span>설명</span>
              <textarea
                maxLength={100}
                readOnly={!isRequesterFinalApproval}
                rows={4}
                value={isRequesterFinalApproval ? description : item.description}
                onChange={isRequesterFinalApproval ? (event) => setDescription(event.target.value) : undefined}
              />
            </label>
            <div className="promotion-create-benefit-grid">
              <div>
                <span>기준 이모지</span>
                <strong>{item.baseEmoji}</strong>
                <small>요청자가 선택한 감정 기준</small>
              </div>
              <div>
                <span>검토 상태</span>
                <strong><StatusBadge status={item.status} /></strong>
                <small>{item.createdAt} 등록</small>
              </div>
            </div>
          </FormSection>

          <FormSection number={2} title="요청 사항">
            <label className="promotion-create-field">
              <span>상세 요청</span>
              <textarea readOnly rows={5} value={item.details} />
            </label>
            <div className="promotion-create-product-preview meme-emoji-review-preview">
              <img src={mascotCat} alt="" aria-hidden="true" />
              <div>
                <strong>{item.draftImageKey}</strong>
                <span>private draft asset key</span>
              </div>
              <span className="promotion-create-selected-count">초안</span>
            </div>
          </FormSection>

          {isRequesterFinalApproval ? (
            <FormSection number={3} title="태그 선택">
              <div className="promotion-create-section-title">
                <span>상품 태그 <b>*</b></span>
                <strong>{tags.length} / 3개 선택</strong>
              </div>
              <ProductTagSelector selectedTags={tags} onChange={setTags} includeDigital />
              <p className="promotion-create-help">최소 1개, 최대 3개까지 선택할 수 있습니다.</p>
            </FormSection>
          ) : null}

          {isRequesterFinalApproval ? (
            <FormSection number={4} title="가격 설정">
              <label className="promotion-create-field">
                <span>판매 가격 <b>*</b></span>
                <input
                  inputMode="numeric"
                  max={3000}
                  min={100}
                  placeholder="100~3,000"
                  value={price}
                  onChange={(event) => setPrice(event.target.value.replace(/\D/g, ""))}
                />
              </label>
              <p className="promotion-create-help">100원부터 3,000원까지 설정할 수 있습니다.</p>
            </FormSection>
          ) : null}

          {isFinalMode ? (
            <FormSection number={isRequesterFinalApproval ? 5 : 3} title="최종안 이미지 검토">
              <div className="promotion-create-product-options meme-emoji-final-options" role="group" aria-label="최종안 이미지 반려 선택">
                {item.finalImages.map((image) => {
                  const isRejected = rejectedImageIds.includes(image.id);
                  return (
                    <button
                      aria-pressed={isRejected}
                      className={isRejected ? "is-selected" : undefined}
                      key={image.id}
                      onClick={() => toggleRejectedImage(image.id)}
                      type="button"
                    >
                      <span className="promotion-create-product-check" aria-hidden="true">{isRejected ? "!" : ""}</span>
                      <span>
                        <strong>{image.label}</strong>
                        {image.preview.startsWith("http") ? (
                          <img className="meme-emoji-final-image-preview" src={image.preview} alt={`${image.label} 미리보기`} />
                        ) : null}
                        <small>{image.id}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="promotion-create-help">반려할 이미지가 있으면 선택 후 반려 사유를 입력하세요.</p>
            </FormSection>
          ) : null}

          <FormSection number={isRequesterFinalApproval ? 6 : isFinalMode ? 4 : 3} title={isRequesterFinalApproval ? "이미지 반려 사유" : "검토 의견"}>
            <label className="promotion-create-field">
              <span>반려 사유</span>
              <div className="promotion-create-input-count">
                <textarea
                  maxLength={500}
                  placeholder="반려 시 사유를 입력하세요"
                  rows={4}
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                />
                <small>{rejectReason.length} / 500</small>
              </div>
            </label>
          </FormSection>

          {isRequesterFinalApproval ? (
            <FormSection number={7} title="판매 기간 설정">
              <div className="promotion-create-benefit-grid">
                <label className="promotion-create-field"><span>판매 시작일</span><input type="date" value={saleStartAt} onChange={(event) => setSaleStartAt(event.target.value)} /></label>
                <label className="promotion-create-field"><span>판매 종료일</span><input min={saleStartAt} type="date" value={saleEndAt} onChange={(event) => setSaleEndAt(event.target.value)} /></label>
              </div>
            </FormSection>
          ) : null}
        </div>

        <aside className="promotion-create-sidebar">
          <section className="promotion-create-preview">
            <h2>검토 요약</h2>
            <div className="product-form-preview-visual meme-emoji-review-visual">
              <img src={mascotCat} alt="" aria-hidden="true" />
              <strong>{item.title}</strong>
              <span>{item.baseEmoji}</span>
            </div>
            <dl>
              <div><dt>요청 번호</dt><dd>{item.id}</dd></div>
              <div><dt>요청자</dt><dd>{maskName(item.requesterName)}</dd></div>
              <div><dt>등록자</dt><dd>{maskName(item.creatorName)}</dd></div>
              <div><dt>검토 금액</dt><dd>{item.price.toLocaleString("ko-KR")}원</dd></div>
              {isFinalMode ? <div><dt>판매 기간</dt><dd>{formatKoreaDateRange(
                isRequesterFinalApproval ? saleStartAt : item.saleStartAt,
                isRequesterFinalApproval ? saleEndAt : item.saleEndAt,
              )}</dd></div> : null}
              {isAdminReview ? <div><dt>판매 시작일</dt><dd>{item.saleStartAt ?? "-"}</dd></div> : null}
              {isAdminReview ? <div><dt>판매 종료일</dt><dd>{item.saleEndAt ?? "-"}</dd></div> : null}
              <div><dt>최종안</dt><dd>{isFinalMode ? `${item.finalImages.length}개` : "검토 전"}</dd></div>
            </dl>
            <p className="promotion-create-notice">{config.notice}</p>
          </section>
          <FinalApprovalActions approveLabel={config.submitLabel} isSubmitting={isSubmitting} onApprove={() => void handleApprove()} onReject={() => void handleReject()} />
          {message ? <p className="promotion-form-message" role="status">{message}</p> : null}
          <Link className="product-form-secondary-action" to="/custom-emojis">
            허브로 이동
          </Link>
        </aside>
      </div>
    </ReviewDecisionPageFrame>
  );
}

function todayAsDateInputValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function toUtcStartOfDay(value: string) {
  return `${value}T00:00:00Z`;
}

function toUtcEndOfDay(value: string) {
  return `${value}T23:59:59Z`;
}

function isValidPrice(value: string) {
  if (!/^\d+$/.test(value)) return false;

  const numericPrice = Number(value);
  return numericPrice >= 100 && numericPrice <= 3000;
}

function maskName(name: string) {
  if (!name) return "";
  if (name.length <= 2) return `${name[0]}*`;

  return `${name[0]}${"*".repeat(name.length - 2)}${name[name.length - 1]}`;
}
