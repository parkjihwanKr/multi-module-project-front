import type { PostCardItem } from "../pages/PostsPage";

export type PostImage = {
  id: string;
  label: string;
  caption: string;
};

export type PostReply = {
  id: string;
  author: string;
  body: string;
  reactionCount: number;
  replyCount?: number;
};

export type PostComment = PostReply & {
  replies: PostReply[];
  replyCount: number;
};

export type PostReaction = {
  label: string;
  emoji: string;
  count: number;
  image?: string;
  resourceId?: string;
  resourceType?: "emoji" | "mememoji";
};

export type PostDetail = PostCardItem & {
  body: string;
  images: PostImage[];
  comments: PostComment[];
  reactions: PostReaction[];
};

export type CommentPage<T> = {
  items: T[];
  page: number;
  hasNext: boolean;
};

export type PostReviewPanel = { type: "comments" | "reactions" } | null;
