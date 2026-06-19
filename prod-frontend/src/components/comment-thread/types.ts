export type CommentThreadPage<T> = {
  hasNext: boolean;
  items: T[];
  page: number;
};

export type CommentThreadItem = {
  id: string;
  author: string;
  content: string;
  reactionCount: number;
  replyCount: number;
  createdAt?: string;
  isAuthor?: boolean;
  badgeLabel?: string;
};

export type CommentThreadReply = {
  id: string;
  author: string;
  content: string;
  reactionCount: number;
  replyCount?: number;
  createdAt?: string;
  isAuthor?: boolean;
  badgeLabel?: string;
};

export type CommentThreadReaction = {
  count: number;
  emoji: string;
  image?: string;
  label?: string;
};

export type OwnedReactionResource = {
  id: string;
  image?: string;
  label: string;
  symbol: string;
  type: "emoji" | "mememoji";
};
