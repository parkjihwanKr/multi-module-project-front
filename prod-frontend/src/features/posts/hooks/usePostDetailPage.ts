import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { addPostReaction } from "../api/reactions";
import {
  getPostCommentPage,
  getPostDetail,
  getPostReplyPage,
  getPostTargetReactions,
} from "../constants/postDetails";
import type { CommentPage, PostComment, PostDetail, PostReaction, PostReply } from "../types";

export function usePostDetailPage() {
  const { postId } = useParams();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [imagePage, setImagePage] = useState(1);
  const [isCommentPanelOpen, setIsCommentPanelOpen] = useState(false);
  const [comments, setComments] = useState<CommentPage<PostComment> | null>(null);
  const [repliesByComment, setRepliesByComment] = useState<Record<string, CommentPage<PostReply>>>({});
  const [reactionsByTarget, setReactionsByTarget] = useState<Record<string, PostReaction[]>>({});
  const [openReplyCommentId, setOpenReplyCommentId] = useState<string | null>(null);
  const [openInlineReactionId, setOpenInlineReactionId] = useState<string | null>(null);

  useEffect(() => {
    setPost(getPostDetail(postId));
    setImagePage(1);
    setIsCommentPanelOpen(false);
    setComments(null);
    setRepliesByComment({});
    setReactionsByTarget({});
    setOpenReplyCommentId(null);
    setOpenInlineReactionId(null);
  }, [postId]);

  const loadComments = async (page = 0) => {
    if (!post?.id) {
      return;
    }

    const response = await getPostCommentPage(post.id, page);
    setComments((current) =>
      page === 0
        ? response
        : {
            ...response,
            items: [...(current?.items ?? []), ...response.items],
          },
    );
  };

  const loadReplies = async (commentId: string, page = 0) => {
    const response = await getPostReplyPage(commentId, page);
    setRepliesByComment((current) => ({
      ...current,
      [commentId]:
        page === 0
          ? response
          : {
              ...response,
              items: [...(current[commentId]?.items ?? []), ...response.items],
            },
    }));
  };

  const handleToggleComments = async () => {
    const isOpen = isCommentPanelOpen;
    setIsCommentPanelOpen(!isOpen);

    if (!isOpen && !comments) {
      await loadComments();
    }
  };

  const handleToggleReplies = async (commentId: string) => {
    const isOpen = openReplyCommentId === commentId;
    setOpenReplyCommentId(isOpen ? null : commentId);

    if (!isOpen && !repliesByComment[commentId]) {
      await loadReplies(commentId);
    }
  };

  const handleToggleInlineReactions = async (targetId: string) => {
    const isOpen = openInlineReactionId === targetId;
    setOpenInlineReactionId(isOpen ? null : targetId);

    if (!isOpen && !reactionsByTarget[targetId]) {
      const response = await getPostTargetReactions(targetId);
      setReactionsByTarget((current) => ({ ...current, [targetId]: response }));
    }
  };

  const handleAddPostReaction = async () => {
    if (!post) {
      return;
    }

    const currentReaction = post.reactions[0] ?? { label: "좋아요", emoji: "👍", count: 0 };
    const nextReaction = await addPostReaction(post.id, currentReaction);

    setPost((current) => {
      if (!current) {
        return current;
      }

      const hasReaction = current.reactions.some((reaction) => reaction.label === nextReaction.label);
      const nextReactions = hasReaction
        ? current.reactions.map((reaction) => (reaction.label === nextReaction.label ? nextReaction : reaction))
        : [nextReaction, ...current.reactions];

      return {
        ...current,
        reactionCount: current.reactionCount + 1,
        reactions: nextReactions,
      };
    });
  };

  return {
    comments,
    imagePage,
    isCommentPanelOpen,
    openInlineReactionId,
    openReplyCommentId,
    post,
    reactionsByTarget,
    repliesByComment,
    handleAddPostReaction,
    handleToggleComments,
    handleToggleInlineReactions,
    handleToggleReplies,
    loadComments,
    loadReplies,
    setImagePage,
    setIsCommentPanelOpen,
  };
}
