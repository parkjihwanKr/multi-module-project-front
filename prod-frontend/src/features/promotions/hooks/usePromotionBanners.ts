import { useEffect, useState } from "react";
import { getPromotionBannerManifest } from "../api/getPromotionBannerManifest";
import { promotionBanners as staticPromotionBanners } from "../constants/mockPromotions";
import type { PromotionBanner } from "../types";

export function usePromotionBanners(): PromotionBanner[] {
  const [banners, setBanners] = useState<PromotionBanner[]>(staticPromotionBanners);

  useEffect(() => {
    let active = true;

    void getPromotionBannerManifest()
      .then((dynamicBanners) => {
        if (active) setBanners([...dynamicBanners, ...staticPromotionBanners]);
      })
      .catch(() => {
        // manifest를 아직 배포하지 않은 환경도 고정 안내 배너는 계속 노출한다.
      });

    return () => {
      active = false;
    };
  }, []);

  return banners;
}
