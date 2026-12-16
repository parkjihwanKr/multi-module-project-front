import { useCallback, useEffect, useState } from "react";
import CautionModalBase from "../../../common/CautionModalBase";
import ActionDropdown from "../../../components/ActionDropdown";
import CommerceActionButton from "../../../components/CommerceActionButton";
import menuDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import writeCommentIcon from "../../../asset/icon/comments/comment.svg";
import { HttpError } from "../../auth/api/HttpError";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  createCatalogComment, createCatalogReply, deleteCatalogComment, getCatalogComments,
  getCatalogReplies, getMyCatalogCommentIdentity, patchCatalogComment,
  type CatalogComment, type CatalogCommentPage,
} from "../api/catalogComments";
import {
  addCatalogReaction, getCatalogReactionSummary, getOwnedCatalogReactionResources, type CatalogReactionResource,
} from "../api/catalogCommentReactions";
import CatalogCommentModal, { type CatalogCommentAction } from "./CatalogCommentModal";
import CatalogCommentReactions, { type CatalogReactionMode } from "./CatalogCommentReactions";
import CatalogRatingStars from "./CatalogRatingStars";

const reviewPolicy = [
  "로그인한 회원은 구매 여부와 관계없이 후기를 작성할 수 있습니다. 후기는 작성자가 삭제하거나 아래 운영 기준에 따라 처리될 때까지 게시됩니다.",
  "평점은 1~5점이며 후기마다 표시됩니다. 답글에는 평점이 없고, 평점에 따른 노출 순위나 혜택 차이는 없습니다.",
  "운영자는 공개된 욕설·금지어 기준에 해당하는 후기만 사유를 표시하고 숨길 수 있습니다. 낮은 평점이나 부정적 의견만으로 숨기거나 임의 삭제하지 않습니다. 작성자는 본인 후기를 삭제할 수 있습니다.",
  "숨김에 대한 이의는 기존 고객센터에 접수할 수 있습니다. 문의 시 상품과 후기의 숨김 사유를 함께 알려 주세요.",
];

const emptyPage: CatalogCommentPage = { items: [], nextCursor: null, hasMore: false };

function appendPage(current: CatalogCommentPage | null | undefined, next: CatalogCommentPage): CatalogCommentPage {
  if (!current) return next;
  const seen = new Set(current.items.map(({ id }) => id));
  return { ...next, items: [...current.items, ...next.items.filter(({ id }) => !seen.has(id))] };
}

export default function CatalogCommentsPanel({ catalogId }: { catalogId: string }) {
  const { authStatus, authorize, user } = useAuth();
  const authenticated = authStatus === "authenticated";
  const reactionSession = authStatus + ":" + (user?.id ?? "");
  const loadOwnedResources = useCallback(() => authorize(getOwnedCatalogReactionResources), [authorize]);
  const [page, setPage] = useState<CatalogCommentPage | null>(null);
  const [replies, setReplies] = useState<Record<string, CatalogCommentPage>>({});
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});
  const [loadingReplies, setLoadingReplies] = useState<Record<string, boolean>>({});
  const [loadingMore, setLoadingMore] = useState(false);
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [identity, setIdentity] = useState<{ authorKey: string; session: string } | null>(null);
  const [dialog, setDialog] = useState<{ action: CatalogCommentAction; session: string } | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [reactionPanel, setReactionPanel] = useState<{ id: string; mode: CatalogReactionMode; session: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void getCatalogComments(catalogId)
      .then((result) => { if (live) setPage((current) => appendPage(current, result)); })
      .catch(() => { if (live) setError("후기를 불러오지 못했습니다."); });
    return () => { live = false; };
  }, [catalogId]);

  useEffect(() => {
    if (!authenticated) {
      setIdentity(null);
      setDialog(null);
      setMenuId(null);
      setReactionPanel(null);
      return;
    }
    let live = true;
    void authorize(getMyCatalogCommentIdentity)
      .then(({ authorKey }) => { if (live) setIdentity({ authorKey, session: reactionSession }); })
      .catch(() => { if (live) setIdentity(null); });
    return () => { live = false; };
  }, [authenticated, authorize, reactionSession]);

  function isOwner(item: CatalogComment) {
    return authenticated && identity?.session === reactionSession && item.authorKey === identity.authorKey;
  }

  function openDialog(action: CatalogCommentAction) {
    setMenuId(null);
    setDialog({ action, session: reactionSession });
  }

  function updateItem(item: CatalogComment, parentId?: string) {
    const replace = (current: CatalogCommentPage) => ({
      ...current,
      items: current.items.map((entry) => entry.id === item.id ? item : entry),
    });

    if (parentId) {
      setReplies((current) => ({ ...current, [parentId]: replace(current[parentId] ?? emptyPage) }));
    } else {
      setPage((current) => current && replace(current));
    }
  }

  async function save(action: CatalogCommentAction, content: string, rating?: number) {
    if (action.kind === "createReview") {
      const created = await authorize(() => createCatalogComment(catalogId, content, rating ?? 5));
      setPage((current) => ({ ...(current ?? emptyPage), items: [created, ...(current?.items ?? [])] }));
      return created;
    }
    if (action.kind === "createReply") {
      const { parentId } = action;
      const created = await authorize(() => createCatalogReply(parentId, content));
      setReplies((current) => ({
        ...current,
        [parentId]: { ...(current[parentId] ?? emptyPage), items: [created, ...(current[parentId]?.items ?? [])] },
      }));
      setPage((current) => current && ({
        ...current,
        items: current.items.map((item) => item.id === parentId ? { ...item, replyCount: item.replyCount + 1 } : item),
      }));
      return created;
    }

    const { item, parentId } = action;
    if (!isOwner(item) || item.moderationStatus !== "VISIBLE") throw new Error("Comment is not editable");
    if (action.kind === "delete") {
      await authorize(() => deleteCatalogComment(item.id));
      updateItem({
        ...item,
        content: parentId ? "작성자가 삭제한 답글입니다." : "작성자가 삭제한 후기입니다.",
        rating: null,
        moderationStatus: "AUTHOR_DELETED",
      }, parentId);
      return;
    }
    const updated = await authorize(() => patchCatalogComment(item.id, content, rating));
    updateItem(updated, parentId);
    return updated;
  }

  async function attachReaction(id: string, resource: CatalogReactionResource) {
    try {
      await authorize(() => addCatalogReaction(id, resource, true));
    } catch (error) {
      if (!(error instanceof HttpError) || error.status !== 409) throw error;
      const summary = await authorize(() => getCatalogReactionSummary(id, true));
      const type = resource.type === "emoji" ? "EMOJI" : "MEME_EMOJI";
      if (!summary.some((item) => item.emojiType === type && item.reactionEmojiId === resource.id && item.myReactionId)) {
        throw error;
      }
    }
  }

  async function loadReplies(commentId: string, cursor?: string) {
    setLoadingReplies((current) => ({ ...current, [commentId]: true }));
    setError(null);
    try {
      const next = await getCatalogReplies(commentId, cursor);
      setReplies((current) => ({ ...current, [commentId]: appendPage(current[commentId], next) }));
      setOpenReplies((current) => ({ ...current, [commentId]: true }));
    } catch {
      setError(cursor ? "다음 답글을 불러오지 못했습니다." : "답글을 불러오지 못했습니다.");
    } finally {
      setLoadingReplies((current) => ({ ...current, [commentId]: false }));
    }
  }

  function toggleReplies(commentId: string) {
    if (replies[commentId]) {
      setOpenReplies((current) => ({ ...current, [commentId]: !current[commentId] }));
    } else {
      void loadReplies(commentId);
    }
  }

  async function loadMore() {
    if (!page?.nextCursor || loadingMore) return;
    setLoadingMore(true);
    setError(null);
    try {
      const next = await getCatalogComments(catalogId, page.nextCursor);
      setPage((current) => appendPage(current, next));
    } catch {
      setError("다음 후기를 불러오지 못했습니다.");
    } finally {
      setLoadingMore(false);
    }
  }

  function renderComment(item: CatalogComment, parentId?: string) {
    const mine = isOwner(item);
    const visible = item.moderationStatus === "VISIBLE";
    const label = parentId ? "답글" : "후기";
    const menuOpen = menuId === item.id;
    const reactionMode = reactionPanel?.id === item.id && reactionPanel.session === reactionSession
      ? reactionPanel.mode : null;
    const expanded = Boolean(openReplies[item.id]);
    const replyToggle = parentId ? null : (
      <button type="button" aria-expanded={expanded} disabled={loadingReplies[item.id]}
        onClick={() => toggleReplies(item.id)}>
        답글 {item.replyCount}개 {expanded ? "접기" : "보기"}
      </button>
    );

    function toggleReactionPanel(mode: CatalogReactionMode) {
      setMenuId(null);
      setReactionPanel(reactionMode === mode ? null : { id: item.id, mode, session: reactionSession });
    }

    return (
      <>
        <div className="catalog-review-header">
          <div className="catalog-review-meta">
            <div className="catalog-review-author">
              <span className="catalog-review-avatar" aria-hidden="true">{mine ? "나" : "회"}</span>
              <div>
                <strong>{mine ? "나" : `회원 ${item.authorKey?.slice(0, 6) ?? "익명"}`}</strong>
                <time dateTime={item.createdAt}>{formatReviewDate(item.createdAt)}</time>
                {item.rating ? <CatalogRatingStars rating={item.rating} /> : null}
              </div>
            </div>
          </div>
          <div className="catalog-review-content">
            <p>{parentId && item.moderationStatus === "AUTHOR_DELETED" ? "작성자가 삭제한 답글입니다." : item.content}</p>
            {item.moderationReason ? (
              <p>숨김 사유: {item.moderationReason === "PROFANITY" ? "욕설·금지어" : item.moderationReason}</p>
            ) : null}
          </div>
          {visible ? (
            <div className="catalog-comment-menu"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setMenuId((current) => current === item.id ? null : current);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && menuOpen) {
                  setMenuId(null);
                  event.currentTarget.querySelector("button")?.focus();
                }
              }}>
              <button className="comment-more-button" type="button" aria-label={label + " 메뉴"}
                aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuId(menuOpen ? null : item.id)}>
                <img src={menuDotsIcon} alt="" aria-hidden="true" />
              </button>
              {menuOpen ? (
                <ActionDropdown items={[
                  { key: "view-reactions", label: "댓글 리액션 보기", onClick: () => toggleReactionPanel("summary") },
                  ...(authenticated ? [
                    { key: "add-reaction", label: "댓글 리액션 달기", onClick: () => toggleReactionPanel("picker") },
                  ] : []),
                  ...(mine ? [
                    { key: "edit", label: label + " 수정", onClick: () => openDialog({ kind: "edit", item, parentId }) },
                    { key: "delete", label: label + " 삭제", onClick: () => openDialog({ kind: "delete", item, parentId }) },
                  ] : []),
                ]} />
              ) : null}
            </div>
          ) : null}
        </div>
        {replyToggle ? <div className="catalog-comment-actions">{replyToggle}</div> : null}
        {visible ? (
          <CatalogCommentReactions targetId={item.id} key={reactionSession} loadOwnedResources={loadOwnedResources}
            mode={reactionMode} onClosePicker={() => setReactionPanel((current) =>
              current?.id === item.id && current.mode === "picker" && current.session === reactionSession
                ? null : current,
            )} />
        ) : null}
      </>
    );
  }

  return (
    <section className="product-review-section catalog-comments-panel" aria-label="상품 후기">
      <div className="catalog-review-toolbar">
        <h2>후기</h2>
        <button className="catalog-review-guideline" type="button"
          aria-label="상품 후기 운영 기준 보기" onClick={() => setIsPolicyOpen(true)}>
          <img src={guidelineIcon} alt="" aria-hidden="true" />
        </button>
      </div>
      <div className="catalog-review-compose-action">
        {authenticated ? (
          <CommerceActionButton variant="primary" onClick={() => openDialog({ kind: "createReview" })}>
            <img src={writeCommentIcon} alt="" aria-hidden="true" /> 후기 작성
          </CommerceActionButton>
        ) : <p>후기와 답글 작성은 로그인 후 이용할 수 있습니다.</p>}
      </div>
      {isPolicyOpen ? <CautionModalBase title="상품 후기 운영 기준" items={reviewPolicy}
        onClose={() => setIsPolicyOpen(false)} /> : null}
      {authenticated && dialog?.session === reactionSession ? (
        <CatalogCommentModal action={dialog.action} loadOwnedResources={loadOwnedResources}
          onAttach={attachReaction} onClose={() => setDialog(null)}
          onSave={(content, rating) => save(dialog.action, content, rating)} />
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
      {page?.items.length === 0 ? <p>아직 작성된 후기가 없습니다.</p> : null}
      <ul className="product-review-list">
        {page?.items.map((comment) => {
          const replyPage = replies[comment.id];
          const expanded = Boolean(openReplies[comment.id]);
          return (
            <li className="product-review-card" key={comment.id}>
              {renderComment(comment)}
              {expanded && replyPage ? (
                <div className="catalog-comment-reply-thread">
                  {replyPage.items.length ? (
                    <ul className="catalog-comment-replies">
                      {replyPage.items.map((reply) => <li key={reply.id}>{renderComment(reply, comment.id)}</li>)}
                    </ul>
                  ) : null}
                  {replyPage.nextCursor ? (
                    <button type="button" disabled={loadingReplies[comment.id]}
                      onClick={() => void loadReplies(comment.id, replyPage.nextCursor ?? undefined)}>
                      답글 더 보기
                    </button>
                  ) : null}
                  {authenticated && comment.moderationStatus === "VISIBLE" ? (
                    <button type="button" onClick={() => openDialog({ kind: "createReply", parentId: comment.id })}>답글 작성</button>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {page?.nextCursor ? <button type="button" disabled={loadingMore} onClick={() => void loadMore()}>후기 더 보기</button> : null}
    </section>
  );
}

function formatReviewDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("ko-KR");
}

