export type ProductReactionSummary = {
  emoji: string;
  count: number;
};

const reactions: ProductReactionSummary[] = [
  { emoji: "😂", count: 42 },
  { emoji: "🔥", count: 38 },
  { emoji: "👍", count: 35 },
  { emoji: "✨", count: 31 },
  { emoji: "💬", count: 28 },
  { emoji: "😎", count: 25 },
  { emoji: "🥹", count: 22 },
  { emoji: "👏", count: 19 },
  { emoji: "💡", count: 16 },
  { emoji: "🎁", count: 13 },
];

export async function getProductReviewTopReactions(reviewId: string): Promise<ProductReactionSummary[]> {
  const reviewOffset = reviewId.endsWith("review-2") ? 4 : 0;

  return Promise.resolve(
    reactions.map((reaction, index) => ({
      ...reaction,
      count: Math.max(1, reaction.count - reviewOffset - index),
    })),
  );
}

export async function getProductCommentTopReactions(targetId: string): Promise<ProductReactionSummary[]> {
  const targetOffset = Array.from(targetId).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 9;

  return Promise.resolve(
    reactions.slice(0, 5).map((reaction, index) => ({
      ...reaction,
      count: Math.max(1, reaction.count - targetOffset - index * 2),
    })),
  );
}
