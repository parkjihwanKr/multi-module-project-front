import type { PromotionBanner } from "../types";

export const promotionBanners: PromotionBanner[] = [
  {
    id: "memecommerce-guide",
    title: "사용 가이드 라인",
    description: "처음 방문했다면 사용 흐름을 먼저 확인해 보세요.",
    href: "/posts/memecommerce-guide",
    variant: "primary",
  },
  {
    id: "promotion-create",
    title: "프로모션",
    description: "프로모션을 등록해보세요!",
    href: "/promotions/new",
    variant: "primary",
  },
  {
    id: "mememoji-create",
    title: "밈모지",
    description: "밈과 이모지가 결합된 밈모지를 등록해보세요!",
    href: "/memeeojis/new",
    variant: "secondary",
  },
];
