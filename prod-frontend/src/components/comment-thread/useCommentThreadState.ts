import { useState } from "react";
import type { OwnedReactionResource } from "./types";

export function useCommentThreadState({
  onCreateComment,
  onCreateReply,
  onToggleReaction,
}: {
  onCreateComment: (content: string) => void;
  onCreateReply: (commentId: string, content: string) => void;
  onToggleReaction: (targetId: string, resource: OwnedReactionResource) => void;
}) {
  const [commentDraft, setCommentDraft] = useState("");
  const [openMenuTargetId, setOpenMenuTargetId] = useState<string | null>(null);
  const [openPickerTargetId, setOpenPickerTargetId] = useState<string | null>(null);
  const [pickerPage, setPickerPage] = useState(1);
  const [replyComposerCommentId, setReplyComposerCommentId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const submitComment = () => {
    const content = commentDraft.trim();
    if (!content) return;
    onCreateComment(content);
    setCommentDraft("");
  };

  const submitReply = (commentId: string) => {
    const content = replyDrafts[commentId]?.trim();
    if (!content) return;
    onCreateReply(commentId, content);
    setReplyDrafts((current) => ({ ...current, [commentId]: "" }));
  };

  const togglePicker = (targetId: string) => {
    setOpenPickerTargetId((current) => (current === targetId ? null : targetId));
    setPickerPage(1);
  };

  const selectReaction = (targetId: string, resource: OwnedReactionResource) => {
    onToggleReaction(targetId, resource);
    setOpenPickerTargetId(null);
    setOpenMenuTargetId(null);
  };

  return {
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
  };
}
