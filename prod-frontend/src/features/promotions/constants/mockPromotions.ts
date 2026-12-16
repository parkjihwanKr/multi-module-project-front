import type { PromotionBanner } from "../types";

const promotionImageModules = import.meta.glob("../../../asset/image/main-promotion-000[1-3].png", {
  eager: true,
  import: "default",
}) as Record<string, string>;

const bannerMetadataBySequence: Record<string, Pick<PromotionBanner, "title" | "description" | "href">> = {
  "0001": {
    title: "사용 가이드 라인",
    description: "처음 방문했다면 사용 흐름을 먼저 확인해 보세요.",
    href: "/posts/memeowhub-guide",
  },
  "0002": {
    title: "프로모션",
    description: "프로모션을 등록해보세요!",
    href: "/promotions/new",
  },
  "0003": {
    title: "밈모지",
    description: "밈과 이모지가 결합된 밈모지를 등록해보세요!",
    href: "/meme-emojis/new",
  },
};

export const promotionBanners: PromotionBanner[] = Object.entries(promotionImageModules)
  .sort(([leftPath], [rightPath]) => {
    const leftSequence = getSequence(leftPath);
    const rightSequence = getSequence(rightPath);
    return Number(leftSequence) - Number(rightSequence);
  })
  .map(([path, imageSrc]) => {
    const fileName = path.split("/").at(-1) ?? "main-promotion";
    const sequence = fileName.match(/main-promotion-(\d{4})\.png$/)?.[1] ?? "0000";
    const metadata = bannerMetadataBySequence[sequence] ?? {
      title: `프로모션 ${Number(sequence)}`,
      description: "진행 중인 프로모션을 확인해보세요.",
      href: "/promotions",
    };

    return {
      id: `main-promotion-${sequence}`,
      ...metadata,
      imageSrc,
      variant: "primary",
    };
  });

function getSequence(path: string): string {
  const fileName = path.split("/").at(-1) ?? "";
  return fileName.match(/main-promotion-(\d{4})\.png$/)?.[1] ?? "0000";
}
