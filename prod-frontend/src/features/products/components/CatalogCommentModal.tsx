import { useId, useRef, useState } from "react";
import ApiModal from "../../../components/ApiModal";
import ReactionPickerButton from "../../../components/comment-thread/ReactionPickerButton";
import type { CatalogComment } from "../api/catalogComments";
import type { CatalogReactionResource } from "../api/catalogCommentReactions";
import CatalogRatingStars from "./CatalogRatingStars";

export type CatalogCommentAction =
  | { kind: "createReview" }
  | { kind: "createReply"; parentId: string }
  | { kind: "edit" | "delete"; item: CatalogComment; parentId?: string };

type Props = {
  action: CatalogCommentAction;
  loadOwnedResources: () => Promise<CatalogReactionResource[]>;
  onAttach: (id: string, resource: CatalogReactionResource) => Promise<unknown>;
  onClose: () => void;
  onSave: (content: string, rating?: number) => Promise<CatalogComment | void>;
};

export default function CatalogCommentModal({ action, loadOwnedResources, onAttach, onClose, onSave }: Props) {
  const contentId = useId();
  const item = "item" in action ? action.item : undefined;
  const label = "parentId" in action && action.parentId ? "답글" : "후기";
  const deleting = action.kind === "delete";
  const title = label + (deleting ? " 삭제" : action.kind === "edit" ? " 수정" : " 작성");
  const [content, setContent] = useState(item?.content ?? "");
  const [rating, setRating] = useState(item?.rating ?? 5);
  const [savedId, setSavedId] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const pending = useRef(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerPage, setPickerPage] = useState(1);
  const [resources, setResources] = useState<CatalogReactionResource[]>();
  const [loadingOwned, setLoadingOwned] = useState(false);
  const [pickerError, setPickerError] = useState("");
  const [selected, setSelected] = useState<CatalogReactionResource>();

  async function togglePicker() {
    setPickerOpen(!pickerOpen);
    if (pickerOpen || loadingOwned) return;
    setPickerPage(1);
    setLoadingOwned(true);
    setPickerError("");
    try {
      setResources(await loadOwnedResources());
    } catch {
      setPickerOpen(false);
      setPickerError("보유한 이모지·밈모지를 불러오지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setLoadingOwned(false);
    }
  }

  async function confirm() {
    if (pending.current || (!deleting && !content.trim())) return;
    pending.current = true;
    setIsSubmitting(true);
    setError(undefined);
    let id = savedId;
    try {
      if (!id) {
        const saved = await onSave(content.trim(), label === "후기" && !deleting ? rating : undefined);
        id = saved?.id;
        if (id && selected) setSavedId(id);
      }
      if (id && selected) await onAttach(id, selected);
      onClose();
    } catch {
      setError(id
        ? "후기는 등록되었습니다. 리액션 등록을 다시 시도할 수 있습니다."
        : `${title}에 실패했습니다. 다시 시도해 주세요.`);
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <ApiModal
      title={title}
      actionLabel={savedId ? "리액션 다시 등록" : deleting ? "삭제" : action.kind === "edit" ? "저장" : "작성"}
      cancelLabel={savedId ? "닫기" : "취소"}
      confirmDisabled={!deleting && !content.trim()}
      isSubmitting={isSubmitting}
      errorMessage={error}
      onCancel={() => { if (!pending.current) onClose(); }}
      onConfirm={() => void confirm()}
    >
      {deleting ? <p>작성한 {label}을 삭제할까요?</p> : (
        <fieldset className="catalog-review-compose-form" disabled={isSubmitting || Boolean(savedId)}>
          <label htmlFor={contentId}>{label} 내용 *</label>
          <textarea id={contentId} value={content} maxLength={200} required
            onChange={(event) => setContent(event.target.value)} />
          <small className="catalog-review-character-count">{content.length}/200자</small>
          {label === "후기" ? (
            <div className={action.kind === "createReview" ? "catalog-review-input-row" : "catalog-review-rating-field"}>
              <span className="catalog-review-field-label">평점 *</span>
              <CatalogRatingStars rating={rating} onChange={setRating} />
              {action.kind === "createReview" ? (
                <>
                  <ReactionPickerButton allowFallback={false} count={0} isActive={false} isOpen={pickerOpen}
                    isLoading={loadingOwned} page={pickerPage} resources={resources ?? []} targetId={contentId}
                    triggerClassName="catalog-review-reaction-trigger" triggerLabel="리액션"
                    onPageChange={setPickerPage} onToggle={() => void togglePicker()}
                    onSelect={(_id, resource) => {
                      setSelected(resources?.find((entry) => entry.id === resource.id && entry.type === resource.type));
                      setPickerOpen(false);
                    }} />
                  {loadingOwned ? <p role="status">보유한 이모지·밈모지를 불러오는 중입니다.</p> : null}
                  {pickerError ? <p className="api-modal-error" role="alert">{pickerError}</p> : null}
                  {selected ? (
                    <div className="catalog-review-selected-reaction">
                      {selected.image ? <img src={selected.image} alt="" /> : null}
                      <span>{selected.label}</span>
                      <button type="button" onClick={() => setSelected(undefined)}>선택 해제</button>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          ) : null}
        </fieldset>
      )}
    </ApiModal>
  );
}
