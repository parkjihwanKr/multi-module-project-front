export type RegisterPromotionRequest = {
  title: string;
  description: string;
};

export async function registerPromotion(request: RegisterPromotionRequest) {
  await new Promise((resolve) => window.setTimeout(resolve, 180));

  return {
    id: `promotion-${Date.now()}`,
    ...request,
  };
}

export async function registerMememojiPromotion() {
  return registerPromotion({
    title: "밈모지",
    description: "밈과 이모지가 결합된 밈모지를 등록해보세요!",
  });
}
