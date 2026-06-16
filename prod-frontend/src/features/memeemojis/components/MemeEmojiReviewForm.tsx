import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import mascotCat from "../../../asset/mascots/mascot-cat-01.png";
import FormSection from "../../../components/FormSection";
import {
  approveMemeEmojiDraft,
  approveMemeEmojiFinal,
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
  const config = modeConfig[mode];
  const isFinalMode = mode === "finalSubmit" || mode === "adminFinal" || mode === "ownerFinal";
  const [rejectReason, setRejectReason] = useState("");
  const [rejectedImageIds, setRejectedImageIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const finalImageDecisions = useMemo<FinalImageDecisionRequest[]>(
    () =>
      item.finalImages.map((image) => ({
        approve: !rejectedImageIds.includes(image.id),
        imageId: image.id,
        rejectReason: rejectedImageIds.includes(image.id) ? rejectReason.trim() : undefined,
      })),
    [item.finalImages, rejectedImageIds, rejectReason],
  );

  const handleApprove = async () => {
    setIsSubmitting(true);
    setMessage("");

    try {
      if (isFinalMode) {
        await approveMemeEmojiFinal(item.id, finalImageDecisions.map((decision) => ({ ...decision, approve: true, rejectReason: undefined })));
      } else {
        await approveMemeEmojiDraft(item.id);
      }
      setMessage(`${config.submitLabel} 처리가 완료되었습니다.`);
    } catch {
      setMessage("승인 처리에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setMessage("반려 사유를 입력해 주세요.");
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
        await rejectMemeEmojiFinal(item.id, decisions);
      } else {
        await rejectMemeEmojiDraft(item.id, rejectReason.trim());
      }
      setMessage("반려 처리가 완료되었습니다.");
    } catch {
      setMessage("반려 처리에 실패했습니다. 잠시 후 다시 시도해 주세요.");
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
    <section className="promotion-create-page meme-emoji-review-page" aria-labelledby="meme-emoji-review-title">
      <header className="promotion-create-header">
        <div>
          <p>{config.breadcrumb}</p>
          <div className="promotion-create-title-row">
            <h1 id="meme-emoji-review-title">{config.title}</h1>
          </div>
        </div>
      </header>

      <div className="promotion-create-layout">
        <div className="promotion-create-fields">
          <FormSection number={1} title="요청 기본 정보">
            <label className="promotion-create-field">
              <span>요청명</span>
              <input readOnly value={item.title} />
            </label>
            <label className="promotion-create-field">
              <span>설명</span>
              <textarea readOnly rows={4} value={item.description} />
            </label>
            <div className="promotion-create-benefit-grid">
              <div>
                <span>기준 이모지</span>
                <strong>{item.baseEmoji}</strong>
                <small>요청자가 선택한 감정 기준</small>
              </div>
              <div>
                <span>검토 상태</span>
                <strong>{item.status}</strong>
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

          {isFinalMode ? (
            <FormSection number={3} title="최종안 이미지 검토">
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
                        <small>{image.id} · {image.preview}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="promotion-create-help">반려할 이미지가 있으면 선택 후 반려 사유를 입력하세요.</p>
            </FormSection>
          ) : null}

          <FormSection number={isFinalMode ? 4 : 3} title="검토 의견">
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
              <div><dt>최종안</dt><dd>{isFinalMode ? `${item.finalImages.length}개` : "검토 전"}</dd></div>
            </dl>
            <p className="promotion-create-notice">{config.notice}</p>
          </section>
          <button className="promotion-create-submit" disabled={isSubmitting} onClick={() => void handleApprove()} type="button">
            {isSubmitting ? "처리 중" : config.submitLabel}
          </button>
          <button className="meme-emoji-review-reject" disabled={isSubmitting} onClick={() => void handleReject()} type="button">
            반려
          </button>
          {message ? <p className="promotion-form-message" role="status">{message}</p> : null}
          <Link className="product-form-secondary-action" to="/custom-emojis">
            허브로 이동
          </Link>
        </aside>
      </div>
    </section>
  );
}

function maskName(name: string) {
  if (!name) return "";
  if (name.length <= 2) return `${name[0]}*`;

  return `${name[0]}${"*".repeat(name.length - 2)}${name[name.length - 1]}`;
}
