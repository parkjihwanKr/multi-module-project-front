import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { OwnedReactionResource } from "../../../components/CommentReactionThread";
import { guestSession } from "../../auth/api/authSession";
import { createComment, createReply, deleteComment, deleteReply, patchComment, patchReply } from "../api/comments";
import { createReaction, deleteReaction } from "../api/reactionActions";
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
  const [myReactionIdsByTarget, setMyReactionIdsByTarget] = useState<Record<string, string | undefined>>({});
  const [myPostReactionIdsByEmoji, setMyPostReactionIdsByEmoji] = useState<Record<string, string | undefined>>({});
  const [openReplyCommentId, setOpenReplyCommentId] = useState<string | null>(null);
  const [openInlineReactionId, setOpenInlineReactionId] = useState<string | null>(null);

  useEffect(() => {
    const nextPost = getPostDetail(postId);
    setPost(nextPost);
    setImagePage(1);
    setIsCommentPanelOpen(Boolean(nextPost));
    setRepliesByComment({});
    setReactionsByTarget({});
    setMyReactionIdsByTarget({});
    setMyPostReactionIdsByEmoji({});
    setOpenReplyCommentId(null);
    setOpenInlineReactionId(null);

    if (!nextPost) {
      setComments(null);
      return;
    }

    void getPostCommentPage(nextPost.id).then(setComments);
  }, [postId]);

  const loadComments = async (page = 0) => {
    if (!post?.id) return;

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

  const handleAddPostReaction = async (resource: OwnedReactionResource) => {
    if (!post) return;

    const existingReactionId = myPostReactionIdsByEmoji[resource.symbol];
    if (existingReactionId) {
      await deleteReaction(existingReactionId);
      setMyPostReactionIdsByEmoji((current) => ({ ...current, [resource.symbol]: undefined }));
      setPost((current) =>
        current
          ? {
              ...current,
              reactionCount: Math.max(0, current.reactionCount - 1),
              reactions: current.reactions
                .map((reaction) =>
                  reaction.emoji === resource.symbol ? { ...reaction, count: Math.max(0, reaction.count - 1) } : reaction,
                )
                .filter((reaction) => reaction.count > 0),
            }
          : current,
      );
      return;
    }

    const selectedCount = Object.values(myPostReactionIdsByEmoji).filter(Boolean).length;
    if (selectedCount >= 3) return;

    const response = await createReaction({
      ...(resource.type === "emoji" ? { emojiId: resource.id } : { memeEmojiId: resource.id }),
      targetId: post.id,
      targetType: "POST",
    });
    const currentReaction = post.reactions.find((reaction) => reaction.emoji === resource.symbol) ?? {
      label: resource.label,
      emoji: resource.symbol,
      image: resource.image,
      resourceId: resource.id,
      resourceType: resource.type,
      count: 0,
    };
    const nextReaction = await addPostReaction(post.id, currentReaction);
    setMyPostReactionIdsByEmoji((current) => ({ ...current, [resource.symbol]: response.id }));

    setPost((current) => {
      if (!current) return current;

      const hasReaction = current.reactions.some((reaction) => reaction.emoji === nextReaction.emoji);
      const nextReactions = hasReaction
        ? current.reactions.map((reaction) => (reaction.emoji === nextReaction.emoji ? nextReaction : reaction))
        : [nextReaction, ...current.reactions];

      return {
        ...current,
        reactionCount: current.reactionCount + 1,
        reactions: nextReactions,
      };
    });
  };

  const handleTogglePostReaction = async (reaction: PostReaction) => {
    await handleAddPostReaction({
      id: reaction.resourceId ?? reaction.emoji,
      image: reaction.image,
      label: reaction.label,
      symbol: reaction.emoji,
      type: reaction.resourceType ?? "emoji",
    });
  };

  const handleCreateComment = async (content: string) => {
    if (!post) return;
    const response = await createComment(post.id, content);
    const nextComment: PostComment = {
      id: response.id ?? `${post.id}-comment-${Date.now()}`,
      author: getSessionNickname(),
      body: content,
      reactionCount: 0,
      replies: [],
      replyCount: 0,
    };

    setComments((current) => ({
      hasNext: current?.hasNext ?? false,
      items: [...(current?.items ?? []), nextComment],
      page: current?.page ?? 0,
    }));
    setPost((current) => (current ? { ...current, commentCount: current.commentCount + 1 } : current));
    setIsCommentPanelOpen(true);
  };

  const handleCreateReply = async (commentId: string, content: string) => {
    const response = await createReply(commentId, content);
    const nextReply: PostReply = {
      id: response.id ?? `${commentId}-reply-${Date.now()}`,
      author: getSessionNickname(),
      body: content,
      reactionCount: 0,
      replyCount: 0,
    };

    setRepliesByComment((current) => {
      const currentPage = current[commentId] ?? { hasNext: false, items: [], page: 0 };
      return {
        ...current,
        [commentId]: {
          ...currentPage,
          items: [...currentPage.items, nextReply],
        },
      };
    });
    setOpenReplyCommentId(commentId);
  };

  const handleEditComment = async (commentId: string, content: string) => {
    const previous = comments;
    setComments((current) =>
      current
        ? {
            ...current,
            items: current.items.map((comment) => (comment.id === commentId ? { ...comment, body: content } : comment)),
          }
        : current,
    );
    try {
      await patchComment(commentId, content);
    } catch {
      setComments(previous);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const previousComments = comments;
    const previousReplies = repliesByComment;
    setComments((current) =>
      current
        ? {
            ...current,
            items: current.items.filter((comment) => comment.id !== commentId),
          }
        : current,
    );
    setRepliesByComment((current) => {
      const { [commentId]: _removed, ...next } = current;
      return next;
    });
    setPost((current) => (current ? { ...current, commentCount: Math.max(0, current.commentCount - 1) } : current));
    if (openReplyCommentId === commentId) setOpenReplyCommentId(null);

    try {
      await deleteComment(commentId);
    } catch {
      setComments(previousComments);
      setRepliesByComment(previousReplies);
      setPost((current) => (current ? { ...current, commentCount: current.commentCount + 1 } : current));
    }
  };

  const handleEditReply = async (commentId: string, replyId: string, content: string) => {
    const previous = repliesByComment;
    setRepliesByComment((current) => updateReplyContent(current, commentId, replyId, content));
    try {
      await patchReply(commentId, replyId, content);
    } catch {
      setRepliesByComment(previous);
    }
  };

  const handleDeleteReply = async (commentId: string, replyId: string) => {
    const previousReplies = repliesByComment;
    const previousComments = comments;
    setRepliesByComment((current) => removeReply(current, commentId, replyId));
    setComments((current) =>
      current
        ? {
            ...current,
            items: current.items.map((comment) =>
              comment.id === commentId ? { ...comment, replyCount: Math.max(0, comment.replyCount - 1) } : comment,
            ),
          }
        : current,
    );

    try {
      await deleteReply(commentId, replyId);
    } catch {
      setRepliesByComment(previousReplies);
      setComments(previousComments);
    }
  };

  const handleToggleInlineReaction = async (
    targetId: string,
    targetType: "COMMENT" | "POST",
    resource: OwnedReactionResource,
  ) => {
    const existingReactionId = myReactionIdsByTarget[targetId];

    if (existingReactionId) {
      await deleteReaction(existingReactionId);
      setMyReactionIdsByTarget((current) => ({ ...current, [targetId]: undefined }));
      setReactionsByTarget((current) => ({
        ...current,
        [targetId]: decrementReaction(current[targetId], resource.symbol),
      }));
      return;
    }

    const response = await createReaction({
      ...(resource.type === "emoji" ? { emojiId: resource.id } : { memeEmojiId: resource.id }),
      targetId,
      targetType,
    });
    setMyReactionIdsByTarget((current) => ({ ...current, [targetId]: response.id }));
    setReactionsByTarget((current) => ({
      ...current,
      [targetId]: incrementReaction(current[targetId], resource),
    }));
  };

  return {
    comments,
    imagePage,
    isCommentPanelOpen,
    myReactionIdsByTarget,
    myPostReactionIdsByEmoji,
    openInlineReactionId,
    openReplyCommentId,
    post,
    reactionsByTarget,
    repliesByComment,
    handleAddPostReaction,
    handleTogglePostReaction,
    handleCreateComment,
    handleCreateReply,
    handleDeleteComment,
    handleDeleteReply,
    handleEditComment,
    handleEditReply,
    handleToggleInlineReaction,
    handleToggleComments,
    handleToggleInlineReactions,
    handleToggleReplies,
    loadComments,
    loadReplies,
    setImagePage,
    setIsCommentPanelOpen,
  };
}

function getSessionNickname() {
  return guestSession.nickname ?? guestSession.username;
}

function updateReplyContent(
  pages: Record<string, CommentPage<PostReply>>,
  commentId: string,
  replyId: string,
  content: string,
) {
  const page = pages[commentId];
  if (!page) return pages;

  return {
    ...pages,
    [commentId]: {
      ...page,
      items: page.items.map((reply) => (reply.id === replyId ? { ...reply, body: content } : reply)),
    },
  };
}

function removeReply(pages: Record<string, CommentPage<PostReply>>, commentId: string, replyId: string) {
  const page = pages[commentId];
  if (!page) return pages;

  return {
    ...pages,
    [commentId]: {
      ...page,
      items: page.items.filter((reply) => reply.id !== replyId),
    },
  };
}

function incrementReaction(items: PostReaction[] = [], resource: OwnedReactionResource): PostReaction[] {
  const emoji = resource.symbol;
  const hasReaction = items.some((reaction) => reaction.emoji === emoji);
  if (hasReaction) {
    return items.map((reaction) => (reaction.emoji === emoji ? { ...reaction, count: reaction.count + 1 } : reaction));
  }

  return [
    {
      label: resource.label,
      emoji,
      image: resource.image,
      resourceId: resource.id,
      resourceType: resource.type,
      count: 1,
    },
    ...items,
  ];
}

function decrementReaction(items: PostReaction[] = [], emoji: string): PostReaction[] {
  return items
    .map((reaction) => (reaction.emoji === emoji ? { ...reaction, count: Math.max(0, reaction.count - 1) } : reaction))
    .filter((reaction) => reaction.count > 0);
}
