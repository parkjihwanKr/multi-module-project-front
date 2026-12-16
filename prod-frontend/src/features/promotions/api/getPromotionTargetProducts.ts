import { getMyCommerceCatalogSummaryPage } from "../../products/api/getCommerceCatalogSummaryPage";
import type { CommerceCatalogType } from "../../products/api/commerceCatalogApi";
import type { ProductSummary } from "../../products/types";

export type PromotionTargetCatalogType = Extract<CommerceCatalogType, "PRODUCT" | "EMOJI" | "MEME_EMOJI">;

/** 프로모션 등록 대상으로 선택 가능한 내 판매 카탈로그를 유형별로 조회한다. */
export async function getPromotionTargetProducts(
  accessToken: string,
  type: PromotionTargetCatalogType,
): Promise<ProductSummary[]> {
  // 특정 type 조회는 서버 정책상 status를 하나씩만 받을 수 있다.
  const pages = await Promise.all(
    (["ON_SALE", "COMING_SOON"] as const).map((status) =>
      getMyCommerceCatalogSummaryPage(
        accessToken,
        { type, status, size: 20 },
        { suppressErrorModal: true },
      ),
    ),
  );

  return pages.flatMap((page) => page.items);
}
