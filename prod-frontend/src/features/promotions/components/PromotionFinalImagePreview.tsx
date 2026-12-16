import shoppingCat from "../../../asset/logo/shopping-cat.png";
import FallbackImage from "../../../components/FallbackImage";
import { toPublicProductImageUrl } from "../../products/utils/productImage";
import type { PromotionImageRef } from "../api/getPromotion";

type Props = {
  imageRef?: PromotionImageRef | null;
  mobileImageRef?: PromotionImageRef | null;
};

/** 요청자와 관리자가 제출된 프로모션 최종안을 확인할 때 함께 사용하는 이미지 미리보기다. */
export default function PromotionFinalImagePreview({ imageRef, mobileImageRef }: Props) {
  if (!imageRef) {
    return <p className="promotion-create-help">아직 제출된 최종 이미지가 없습니다.</p>;
  }

  const imageUrl = toPublicProductImageUrl(imageRef.fileKey);
  return <div className="promotion-final-image-previews"><div><p>페이지용 이미지</p><FallbackImage
    className="promotion-final-image-preview"
    src={imageUrl}
    fallbackSrc={shoppingCat}
    alt="제출된 프로모션 최종안"
  /></div>{mobileImageRef ? <div><p>모바일용 이미지</p><FallbackImage
    className="promotion-final-image-preview promotion-final-image-preview-mobile"
    src={toPublicProductImageUrl(mobileImageRef.fileKey)}
    fallbackSrc={shoppingCat} alt="제출된 모바일용 프로모션 최종안"
  /></div> : null}</div>;
}
