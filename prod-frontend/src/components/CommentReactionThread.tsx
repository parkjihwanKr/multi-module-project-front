import { useEffect, useRef, useState } from "react";
import HeaderModal from "./header/HeaderModal";
import CommentCard from "./comment-thread/CommentCard";
import CommentForm from "./comment-thread/CommentForm";
import ReplyCard from "./comment-thread/ReplyCard";
import { useCommentThreadState } from "./comment-thread/useCommentThreadState";
import { guestSession } from "../features/auth/api/authSession";
import { getReactionPickerResources } from "../features/posts/api/reactionSummary";
import type {
  CommentThreadItem,
  CommentThreadPage,
  CommentThreadReaction,
  CommentThreadReply,
  OwnedReactionResource,
} from "./comment-thread/types";

export type {
  CommentThreadItem,
  CommentThreadPage,
  CommentThreadReaction,
  CommentThreadReply,
  OwnedReactionResource,
} from "./comment-thread/types";

const COMMENT_PLACEHOLDER = "\uB313\uAE00\uC744 \uC785\uB825\uD574\uC8FC\uC138\uC694";
const COMMENT_SUBMIT_LABEL = "\uB4F1\uB85D";
const REPLY_LABEL = "\uB2F5\uAE00";
const REPLY_MORE_LABEL = "\uB2F5\uAE00 3\uAC1C \uB354\uBCF4\uAE30";
const REPLY_PLACEHOLDER = "\uB2F5\uAE00\uC744 \uC785\uB825\uD574\uC8FC\uC138\uC694";
const EMPTY_REPLY_MODAL_TITLE = "\uB2F5\uAE00 \uC548\uB0B4";
const EMPTY_REPLY_MODAL_MESSAGE = "\uB2F5\uAE00\uC774 \uC874\uC7AC\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.";
const EMPTY_REPLY_MODAL_CLOSE = "\uD655\uC778";
const COMMENT_EDIT_MODAL_TITLE = "\uB313\uAE00 \uC218\uC815";
const REPLY_EDIT_MODAL_TITLE = "\uB300\uB313\uAE00 \uC218\uC815";
const COMMENT_DELETE_MODAL_TITLE = "\uB313\uAE00 \uC0AD\uC81C";
const REPLY_DELETE_MODAL_TITLE = "\uB300\uB313\uAE00 \uC0AD\uC81C";
const DELETE_MODAL_MESSAGE = "\uC120\uD0DD\uD55C \uB0B4\uC6A9\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?";
const MODAL_CANCEL_LABEL = "\uCDE8\uC18C";
const MODAL_DELETE_LABEL = "\uC0AD\uC81C";
const MODAL_SAVE_LABEL = "\uC800\uC7A5";

type ThreadEditTarget = {
  commentId?: string;
  content: string;
  id: string;
  kind: "comment" | "reply";
};

type CommentReactionThreadProps = {
  comments: CommentThreadPage<CommentThreadItem> | null;
  isCommentsOpen: boolean;
  myReactionIdsByTarget: Record<string, string | undefined>;
  openReactionId: string | null;
  dropdownResetKey?: number;
  commentFocusKey?: number;
  openReplyCommentId: string | null;
  reactionsByTarget: Record<string, CommentThreadReaction[]>;
  repliesByComment: Record<string, CommentThreadPage<CommentThreadReply>>;
  commentPlaceholder?: string;
  allowNestedReplies?: boolean;
  showCommentForm?: boolean;
  onCloseComments: () => void;
  onCreateComment: (content: string) => void;
  onCreateReply: (commentId: string, content: string) => void;
  onEditComment?: (commentId: string, content: string) => void;
  onDeleteComment?: (commentId: string) => void;
  onEditReply?: (commentId: string, replyId: string, content: string) => void;
  onDeleteReply?: (commentId: string, replyId: string) => void;
  onThreadDropdownOpen?: () => void;
  onLoadMoreComments?: (page: number) => void;
  onLoadMoreReplies: (commentId: string, page: number) => void;
  onToggleReaction: (targetId: string, resource: OwnedReactionResource) => void;
  onToggleReactions: (targetId: string) => void;
  onToggleReplies: (commentId: string) => void;
};

export default function CommentReactionThread({
  comments,
  isCommentsOpen,
  myReactionIdsByTarget,
  openReactionId,
  dropdownResetKey = 0,
  commentFocusKey = 0,
  openReplyCommentId,
  reactionsByTarget,
  repliesByComment,
  commentPlaceholder = COMMENT_PLACEHOLDER,
  allowNestedReplies = true,
  showCommentForm = true,
  onCreateComment,
  onCreateReply,
  onEditComment,
  onDeleteComment,
  onEditReply,
  onDeleteReply,
  onThreadDropdownOpen,
  onLoadMoreReplies,
  onToggleReaction,
  onToggleReactions,
  onToggleReplies,
}: CommentReactionThreadProps) {
  const {
    commentDraft,
    openMenuTargetId,
    openPickerTargetId,
    pickerPage,
    replyComposerCommentId,
    replyDrafts,
    selectReaction,
    setCommentDraft,
    setOpenMenuTargetId,
    setOpenPickerTargetId,
    setPickerPage,
    setReplyComposerCommentId,
    setReplyDrafts,
    submitComment,
    submitReply,
    togglePicker,
  } = useCommentThreadState({ onCreateComment, onCreateReply, onToggleReaction });

  const items = sortByOldest(comments?.items ?? []);
  const [isEmptyReplyModalOpen, setIsEmptyReplyModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ThreadEditTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ThreadEditTarget | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const commentFormRef = useRef<HTMLFormElement | null>(null);
  const replyFormRef = useRef<HTMLFormElement | null>(null);
  const [replyFocusKey, setReplyFocusKey] = useState(0);
  const [reactionResourcesByTarget, setReactionResourcesByTarget] = useState<Record<string, OwnedReactionResource[]>>({});
  const [reactionResourceLoadingByTarget, setReactionResourceLoadingByTarget] = useState<Record<string, boolean>>({});
  const sessionAuthorName = normalizeAuthor(guestSession.nickname ?? guestSession.username);

  useEffect(() => {
    setOpenMenuTargetId(null);
    setOpenPickerTargetId(null);
  }, [dropdownResetKey, setOpenMenuTargetId]);

  useEffect(() => {
    if (!replyComposerCommentId) return;
    const frameId = window.requestAnimationFrame(() => {
      replyFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      replyFormRef.current?.querySelector("input")?.focus();
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [replyFocusKey]);

  useEffect(() => {
    if (!showCommentForm) return;
    const frameId = window.requestAnimationFrame(() => {
      commentFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      commentFormRef.current?.querySelector("input")?.focus();
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [commentFocusKey]);

  useEffect(() => {
    setEditDraft(editTarget?.content ?? "");
  }, [editTarget]);

  if (!isCommentsOpen) return null;

  const handleMenuToggle = (targetId: string | null) => {
    if (targetId) {
      onThreadDropdownOpen?.();
      void loadReactionResources(targetId);
    }
    setOpenPickerTargetId(null);
    setOpenMenuTargetId(targetId);
  };

  const handleTogglePicker = (targetId: string) => {
    onThreadDropdownOpen?.();
    void loadReactionResources(targetId);
    setOpenMenuTargetId(targetId);
    togglePicker(targetId);
  };

  const loadReactionResources = async (targetId: string) => {
    if (reactionResourcesByTarget[targetId] || reactionResourceLoadingByTarget[targetId]) return;
    setReactionResourceLoadingByTarget((current) => ({ ...current, [targetId]: true }));
    try {
      const resources = await getReactionPickerResources(targetId);
      setReactionResourcesByTarget((current) => ({ ...current, [targetId]: resources }));
    } catch {
      setReactionResourcesByTarget((current) => ({ ...current, [targetId]: [] }));
    } finally {
      setReactionResourceLoadingByTarget((current) => ({ ...current, [targetId]: false }));
    }
  };

  const toggleRepliesOnly = (comment: CommentThreadItem) => {
    setReplyComposerCommentId(null);
    setOpenMenuTargetId(null);
    setOpenPickerTargetId(null);
    if (comment.replyCount <= 0) {
      setIsEmptyReplyModalOpen(true);
      return;
    }
    onToggleReplies(comment.id);
  };

  const openReplyComposer = (comment: CommentThreadItem) => {
    setReplyComposerCommentId(comment.id);
    setReplyFocusKey((current) => current + 1);
    setOpenMenuTargetId(null);
    setOpenPickerTargetId(null);
    if (openReplyCommentId !== comment.id) onToggleReplies(comment.id);
  };

  const submitEdit = () => {
    if (!editTarget) return;
    const nextContent = editDraft.trim();
    if (!nextContent) return;

    if (editTarget.kind === "comment") {
      onEditComment?.(editTarget.id, nextContent);
    } else if (editTarget.commentId) {
      onEditReply?.(editTarget.commentId, editTarget.id, nextContent);
    }
    setEditTarget(null);
  };

  const submitDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.kind === "comment") {
      onDeleteComment?.(deleteTarget.id);
    } else if (deleteTarget.commentId) {
      onDeleteReply?.(deleteTarget.commentId, deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="comment-thread-shell product-review-comments post-comments-frame">
      <ul className="comment-thread-list">
        {items.map((comment, index) => {
          const replyPage = repliesByComment[comment.id];
          const replies = sortByOldest(replyPage?.items ?? []);
          const isReplyOpen = openReplyCommentId === comment.id;
          const shouldShowReplyComposer = replyComposerCommentId === comment.id;
          const isCommentOwner = isSameAuthor(comment.author, sessionAuthorName);

          return (
            <li key={comment.id} className="comment-thread-list-item">
              <CommentCard
                comment={{ ...comment, isAuthor: Boolean(comment.isAuthor) || isCommentOwner }}
                index={index}
                isFeatured={false}
                isMenuOpen={openMenuTargetId === comment.id}
                isReactionActive={Boolean(myReactionIdsByTarget[comment.id])}
                isReactionOpen={openReactionId === comment.id}
                isReactionPickerOpen={openPickerTargetId === comment.id}
                isReactionResourceLoading={Boolean(reactionResourceLoadingByTarget[comment.id])}
                isReplyOpen={isReplyOpen}
                showReplyActions={allowNestedReplies}
                page={pickerPage}
                reactionResources={reactionResourcesByTarget[comment.id]}
                reactions={reactionsByTarget[comment.id] ?? []}
                onMenuToggle={handleMenuToggle}
                onPageChange={setPickerPage}
                onSelectReaction={selectReaction}
                onToggleReactionPicker={handleTogglePicker}
                onToggleReactions={onToggleReactions}
                onToggleReplies={() => toggleRepliesOnly(comment)}
                onViewReplies={() => toggleRepliesOnly(comment)}
                onWriteReply={() => openReplyComposer(comment)}
                onEdit={onEditComment ? () => setEditTarget({ content: comment.content, id: comment.id, kind: "comment" }) : undefined}
                onDelete={
                  onDeleteComment ? () => setDeleteTarget({ content: comment.content, id: comment.id, kind: "comment" }) : undefined
                }
              />

              {allowNestedReplies && isReplyOpen ? (
                <div className="comment-reply-block">
                  <div className="comment-reply-timeline" aria-hidden="true" />
                  <ul>
                    {replies.map((reply, replyIndex) => {
                      const isReplyOwner = isSameAuthor(reply.author, sessionAuthorName);
                      return (
                      <li key={reply.id} className="comment-reply-list-item">
                        <ReplyCard
                          reply={{ ...reply, isAuthor: Boolean(reply.isAuthor) || isReplyOwner }}
                          index={replyIndex}
                          isMenuOpen={openMenuTargetId === reply.id}
                          isReactionActive={Boolean(myReactionIdsByTarget[reply.id])}
                          isReactionOpen={openReactionId === reply.id}
                          isReactionPickerOpen={openPickerTargetId === reply.id}
                          isReactionResourceLoading={Boolean(reactionResourceLoadingByTarget[reply.id])}
                          page={pickerPage}
                          reactionResources={reactionResourcesByTarget[reply.id]}
                          reactions={reactionsByTarget[reply.id] ?? []}
                          onMenuToggle={handleMenuToggle}
                          onPageChange={setPickerPage}
                          onSelectReaction={selectReaction}
                          onToggleReactionPicker={handleTogglePicker}
                          onViewReactions={() => onToggleReactions(reply.id)}
                          onViewReplies={() => undefined}
                          onWriteReply={() => undefined}
                          onEdit={
                            onEditReply
                              ? () => setEditTarget({ commentId: comment.id, content: reply.content, id: reply.id, kind: "reply" })
                              : undefined
                          }
                          onDelete={
                            onDeleteReply
                              ? () => setDeleteTarget({ commentId: comment.id, content: reply.content, id: reply.id, kind: "reply" })
                              : undefined
                          }
                        />
                      </li>
                      );
                    })}
                  </ul>

                  {replyPage?.hasNext ? (
                    <button className="comment-load-more" type="button" onClick={() => onLoadMoreReplies(comment.id, replyPage.page + 1)}>
                      {REPLY_MORE_LABEL} <span aria-hidden="true">{"\u2304"}</span>
                    </button>
                  ) : null}

                  {shouldShowReplyComposer ? (
                    <CommentForm
                      buttonLabel={REPLY_LABEL}
                      placeholder={REPLY_PLACEHOLDER}
                      ref={replyFormRef}
                      value={replyDrafts[comment.id] ?? ""}
                      onChange={(value) => setReplyDrafts((current) => ({ ...current, [comment.id]: value }))}
                      onSubmit={() => submitReply(comment.id)}
                    />
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {showCommentForm ? (
        <CommentForm
          buttonLabel={COMMENT_SUBMIT_LABEL}
          placeholder={commentPlaceholder}
          ref={commentFormRef}
          value={commentDraft}
          onChange={setCommentDraft}
          onSubmit={submitComment}
        />
      ) : null}
      {isEmptyReplyModalOpen ? (
        <HeaderModal labelledBy="empty-reply-modal-title" onClose={() => setIsEmptyReplyModalOpen(false)}>
          <div className="empty-reply-modal">
            <div className="header-modal-header">
              <h2 id="empty-reply-modal-title">{EMPTY_REPLY_MODAL_TITLE}</h2>
              <button type="button" aria-label={EMPTY_REPLY_MODAL_CLOSE} onClick={() => setIsEmptyReplyModalOpen(false)}>
                x
              </button>
            </div>
            <div className="header-modal-content">
              <strong>{EMPTY_REPLY_MODAL_MESSAGE}</strong>
            </div>
            <div className="modal-action-row">
              <button type="button" onClick={() => setIsEmptyReplyModalOpen(false)}>{EMPTY_REPLY_MODAL_CLOSE}</button>
            </div>
          </div>
        </HeaderModal>
      ) : null}
      {editTarget ? (
        <HeaderModal labelledBy="comment-edit-modal-title" onClose={() => setEditTarget(null)}>
          <form
            className="comment-edit-modal"
            onSubmit={(event) => {
              event.preventDefault();
              submitEdit();
            }}
          >
            <div className="header-modal-header">
              <h2 id="comment-edit-modal-title">
                {editTarget.kind === "reply" ? REPLY_EDIT_MODAL_TITLE : COMMENT_EDIT_MODAL_TITLE}
              </h2>
              <button type="button" aria-label={MODAL_CANCEL_LABEL} onClick={() => setEditTarget(null)}>
                x
              </button>
            </div>
            <div className="header-modal-content">
              <textarea maxLength={200} value={editDraft} onChange={(event) => setEditDraft(event.target.value)} />
            </div>
            <div className="modal-action-row">
              <button type="button" onClick={() => setEditTarget(null)}>{MODAL_CANCEL_LABEL}</button>
              <button type="submit" disabled={!editDraft.trim()}>{MODAL_SAVE_LABEL}</button>
            </div>
          </form>
        </HeaderModal>
      ) : null}
      {deleteTarget ? (
        <HeaderModal labelledBy="comment-delete-modal-title" onClose={() => setDeleteTarget(null)}>
          <div className="comment-delete-modal">
            <div className="header-modal-header">
              <h2 id="comment-delete-modal-title">
                {deleteTarget.kind === "reply" ? REPLY_DELETE_MODAL_TITLE : COMMENT_DELETE_MODAL_TITLE}
              </h2>
              <button type="button" aria-label={MODAL_CANCEL_LABEL} onClick={() => setDeleteTarget(null)}>
                x
              </button>
            </div>
            <div className="header-modal-content">
              <strong>{DELETE_MODAL_MESSAGE}</strong>
              <p>{deleteTarget.content}</p>
            </div>
            <div className="modal-action-row">
              <button type="button" onClick={() => setDeleteTarget(null)}>{MODAL_CANCEL_LABEL}</button>
              <button type="button" onClick={submitDelete}>{MODAL_DELETE_LABEL}</button>
            </div>
          </div>
        </HeaderModal>
      ) : null}
    </div>
  );
}

function normalizeAuthor(value?: string) {
  return (value ?? "").trim();
}

function isSameAuthor(author: string, sessionAuthorName: string) {
  if (!sessionAuthorName) return false;
  return normalizeAuthor(author) === sessionAuthorName;
}

function sortByOldest<T extends { createdAt?: string }>(items: T[]) {
  return items
    .map((item, index) => ({ index, item, time: getCreatedAtTime(item.createdAt) }))
    .sort((a, b) => a.time - b.time || a.index - b.index)
    .map(({ item }) => item);
}

function getCreatedAtTime(createdAt?: string) {
  if (!createdAt) return 0;
  const time = Date.parse(createdAt);
  return Number.isNaN(time) ? 0 : time;
}
