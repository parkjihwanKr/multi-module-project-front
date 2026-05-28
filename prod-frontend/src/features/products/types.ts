export type ProductSummary = {
  id: string;
  title: string;
  tag: string;
  imageLabel: string;
  kind: "product" | "emoji" | "memeEmoji";
};
