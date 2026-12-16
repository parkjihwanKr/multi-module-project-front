import { useEffect, useRef, useState } from "react";
import ReactionPickerButton from "../../../components/comment-thread/ReactionPickerButton";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  addCatalogReaction, cancelCatalogReaction, getCatalogReactionSummary, reactionKey,
  type CatalogReactionResource, type CatalogReactionSummary,
} from "../api/catalogCommentReactions";
import { toPublicProductImageUrl } from "../utils/productImage";

export type CatalogReactionMode = "summary" | "picker";

export default function CatalogCommentReactions({ mode, onClosePicker, targetId, loadOwnedResources }: {
  mode: CatalogReactionMode | null;
  onClosePicker: () => void;
  targetId: string;
  loadOwnedResources: () => Promise<CatalogReactionResource[]>;
}) {
  const { authStatus, authorize } = useAuth();
  const authenticated = authStatus === "authenticated";
  const [summary, setSummary] = useState<CatalogReactionSummary[] | null>(null);
  const [summaryError, setSummaryError] = useState(false);
  const [reload, setReload] = useState(0);
  const [pickerPage, setPickerPage] = useState(1);
  const [resources, setResources] = useState<CatalogReactionResource[] | null>(null);
  const [pickerError, setPickerError] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    if (mode !== "summary" || authStatus === "checking") return;
    let active = true;
    setSummary(null);
    setSummaryError(false);
    const read = () => getCatalogReactionSummary(targetId, authenticated);
    void (authenticated ? authorize(read) : read())
      .then((items) => { if (active) setSummary(items); })
      .catch(() => { if (active) setSummaryError(true); });
    return () => { active = false; };
  }, [mode, authStatus, authenticated, authorize, targetId, reload]);

  useEffect(() => {
    if (mode !== "picker" || !authenticated) return;
    let active = true;
    setPickerPage(1);
    setResources(null);
    setPickerError(false);
    setFeedback(null);
    void loadOwnedResources()
      .then((items) => { if (active) setResources(items); })
      .catch(() => { if (active) setPickerError(true); });
    return () => { active = false; };
  }, [mode, authenticated, loadOwnedResources]);

  async function changeReaction(action: () => Promise<void>, failureMessage: string) {
    if (!authenticated || pending.current) return;
    pending.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await action();
    } catch {
      setFeedback({ error: true, message: failureMessage });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function addReaction(resource: CatalogReactionResource) {
    void changeReaction(async () => {
      await authorize(() => addCatalogReaction(targetId, resource, true));
      setReload((current) => current + 1);
      setFeedback({ error: false, message: "리액션을 달았습니다." });
      onClosePicker();
    }, "리액션을 등록하지 못했습니다.");
  }

  function removeReaction(reactionId: string) {
    void changeReaction(async () => {
      await authorize(() => cancelCatalogReaction(reactionId));
      setSummary((current) => current?.flatMap((item) => {
        if (item.myReactionId !== reactionId) return [item];
        return item.count > 1 ? [{ ...item, count: item.count - 1, myReactionId: null }] : [];
      }) ?? null);
    }, "리액션을 취소하지 못했습니다.");
  }

  if (!mode && !feedback) return null;

  return (
    <div className="catalog-comment-reactions">
      {mode === "summary" ? (
        <div className="catalog-comment-reaction-details" role="group" aria-label="댓글 리액션"
          aria-busy={(!summary && !summaryError) || busy}>
          {!summary && !summaryError ? <small role="status">리액션을 불러오는 중입니다.</small> : null}
          {summaryError ? (
            <>
              <small role="alert">리액션을 불러오지 못했습니다.</small>
              <button type="button" onClick={() => setReload((current) => current + 1)}>다시 불러오기</button>
            </>
          ) : null}
          {summary?.length === 0 ? <small>등록된 리액션이 없습니다.</small> : null}
          {summary?.map((item) => {
            const label = item.name || (item.emojiType === "EMOJI" ? "이모지" : "밈모지");
            const url = toPublicProductImageUrl(item.imageKey);
            const description = label + " " + item.count + "개";
            const chip = <>{url ? <img src={url} alt="" /> : <span>{label}</span>}<span>{item.count}</span></>;
            const key = reactionKey(item.emojiType, item.reactionEmojiId);
            const reactionId = authenticated ? item.myReactionId : null;
            return reactionId ? (
              <button className="catalog-comment-reaction-chip is-active" type="button" key={key}
                aria-label={description + ", 내 리액션 취소"} title={description} aria-pressed="true" disabled={busy}
                onClick={() => removeReaction(reactionId)}>{chip}</button>
            ) : (
              <span className="catalog-comment-reaction-chip" key={key} role="img" aria-label={description}
                title={description}>{chip}</span>
            );
          })}
        </div>
      ) : null}
      {mode === "picker" && authenticated ? (
        <div className="catalog-comment-reaction-picker">
          <button type="button" onClick={onClosePicker}>닫기</button>
          {pickerError ? <small role="alert">보유한 이모지·밈모지를 불러오지 못했습니다.</small> : null}
          {!resources && !pickerError ? <small role="status">보유한 이모지·밈모지를 불러오는 중입니다.</small> : null}
          {resources ? (
            <ReactionPickerButton allowFallback={false} count={0} hideTrigger isActive={false} isOpen
              isLoading={busy} onPageChange={setPickerPage} onToggle={onClosePicker} page={pickerPage}
              resources={resources} targetId={targetId}
              onSelect={(_id, selected) => {
                const resource = resources.find((item) => item.id === selected.id && item.type === selected.type);
                if (resource) addReaction(resource);
              }} />
          ) : null}
        </div>
      ) : null}
      {feedback ? <small role={feedback.error ? "alert" : "status"}>{feedback.message}</small> : null}
    </div>
  );
}
