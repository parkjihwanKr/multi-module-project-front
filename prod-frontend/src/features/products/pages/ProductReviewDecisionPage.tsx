import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productBoxIcon from "../../../asset/icon/products/product-box.svg";
import FormSection from "../../../components/FormSection";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import ReviewDecisionPageFrame from "../../../components/review/ReviewDecisionPageFrame";
import { useAuth } from "../../auth/hooks/useAuth";
import { getEntitlementDetail, type EntitlementDetail, type EntitlementImage } from "../../entitlements/api/getEntitlementDetail";
import { categoryLabels } from "../components/ProductFormShared";
import { getCommerceCatalogItemDetail, getProductSourceDetail, type ProductDetail } from "../api/productDetails";
import { formatProductStatus } from "../constants/productStatus";
import { reviewEmojiPack, reviewProduct, type ProductReviewDecision } from "../api/productModeration";
import { toPublicProductImageUrl } from "../utils/productImage";
import { isSaleStartingToday } from "../utils/isSaleStartingToday";

export default function ProductReviewDecisionPage() {
  const { productId, emojiId } = useParams();
  const isEmojiReview = Boolean(emojiId);
  const reviewTargetId = emojiId ?? productId;
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [emojiImages, setEmojiImages] = useState<EntitlementImage[]>([]);
  const [emojiImageApprovals, setEmojiImageApprovals] = useState<Record<string, boolean>>({});
  const [emojiRejectReason, setEmojiRejectReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isActive = true;

    if (isEmojiReview && emojiId) {
      void authorize((accessToken) => getEntitlementDetail(accessToken, "emoji", emojiId))
        .then((emojiDetail) => {
          if (!isActive) return;
          const images = emojiDetail.emojiImageRefs ?? [];
          setEmojiImages(images);
          setEmojiImageApprovals(Object.fromEntries(
            images.flatMap((image) => image.id ? [[image.id, true]] : []),
          ));
          setEmojiRejectReason("");
          setProduct(toEmojiReviewProduct(emojiDetail));
        })
        .catch(() => {
          if (isActive) {
            setProduct(null);
            setEmojiImages([]);
          }
        });
    } else {
      void authorize((accessToken) => getProductSourceDetail(productId, accessToken))
        .then((result) => {
          if (isActive) setProduct(result);
        })
        .catch(() => {
          if (isActive) setProduct(null);
        });
    }

    return () => {
      isActive = false;
    };
  }, [authorize, emojiId, isEmojiReview, productId]);

  const decide = async (decision: ProductReviewDecision) => {
    if (!reviewTargetId || isSubmitting) return;

    if (isEmojiReview) {
      setIsSubmitting(true);
      try {
        const imageDecisions = emojiImages
          .filter((image): image is EntitlementImage & { id: string } => Boolean(image.id))
          .map((image) => {
            const approved = decision === "reject" ? false : emojiImageApprovals[image.id] !== false;
            return {
              id: image.id,
              approve: approved,
              rejectReason: approved ? undefined : emojiRejectReason.trim(),
            };
          });

        if (!imageDecisions.length) {
          showStandardResponseError({
            code: "VALID-ERROR",
            message: "No emoji images are available for review.",
            status: 400,
          });
          return;
        }

        if (imageDecisions.some((image) => !image.approve) && !emojiRejectReason.trim()) {
          showStandardResponseError({
            code: "VALID-ERROR",
            message: "Enter a rejection reason for rejected images.",
            status: 400,
          });
          return;
        }

        await authorize((accessToken) => reviewEmojiPack(accessToken, reviewTargetId, imageDecisions));
        navigate("/products/reviews", { replace: true });
      } catch {
        // readStandardResponse displays server errors in the shared error modal.
      } finally {
        setIsSubmitting(false);
      }
      return;

      const imageDecisions = emojiImages
        .filter((image): image is EntitlementImage & { id: string } => Boolean(image.id))
        .map((image) => ({
          id: image.id,
          approve: decision === "reject" ? false : emojiImageApprovals[image.id] !== false,
          rejectReason: decision === "reject" || emojiImageApprovals[image.id] === false
            ? emojiRejectReason.trim()
            : undefined,
        }));

      if (imageDecisions.length !== emojiImages.length) {
        showStandardResponseError({
          code: "VALID-ERROR",
          message: "이미지 식별자를 확인할 수 없어 검수 요청을 보낼 수 없습니다.",
          status: 400,
        });
        return;
      }

      if (imageDecisions.some((image) => !image.approve) && !emojiRejectReason.trim()) {
        showStandardResponseError({
          code: "VALID-ERROR",
          message: "미승인 이미지의 반려 사유를 입력해 주세요.",
          status: 400,
        });
        return;
      }

      setIsSubmitting(true);
      try {
        await authorize((accessToken) => reviewEmojiPack(accessToken, reviewTargetId ?? "", imageDecisions));
        navigate("/products/reviews", { replace: true });
      } catch {
        // readStandardResponse가 서버 오류를 StandardResponseErrorModal로 표시한다.
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      await authorize((accessToken) => reviewProduct(accessToken, reviewTargetId, decision));
      navigate("/products/reviews", { replace: true });
    } catch {
      // readStandardResponse가 서버 오류를 StandardResponseErrorModal로 표시한다.
    } finally {
      setIsSubmitting(false);
    }
  };

  const imageUrl = toPublicProductImageUrl(product?.coverImageKey);
  const productImageKeys = product
    ? Array.from(new Set([product.coverImageKey, ...product.imageKeys].filter(Boolean)))
    : [];
  const primaryEmojiImage = emojiImages.find((image) => image.primary) ?? null;
  const productEmojiImages = emojiImages.filter((image) => !image.primary);

  const toggleEmojiImageApproval = (imageId: string) => {
    setEmojiImageApprovals((current) => ({ ...current, [imageId]: !(current[imageId] !== false) }));
  };

  return (
    <ReviewDecisionPageFrame
      breadcrumb={isEmojiReview ? "상품 > 이모지 검수" : "상품 > 상품 검수"}
      title={isEmojiReview ? "이모지 검수 처리" : "상품 검수 처리"}
    >

        {product ? (
          <div className="promotion-create-layout">
            <div className="promotion-create-fields">
              <FormSection number={1} title="기본 정보">
                <label className="promotion-create-field">
                  <span>상품명</span>
                  <input value={product.title} disabled />
                </label>
                <label className="promotion-create-field">
                  <span>상품 설명</span>
                  <textarea value={product.detail} rows={4} disabled />
                </label>
                <div className="product-form-two-column">
                  <label><span>카테고리</span><input value={formatProductCategory(product.category)} disabled /></label>
                  <label><span>판매 상태</span><input value={formatProductStatus(product.status)} disabled /></label>
                </div>
              </FormSection>

              <FormSection number={2} title="상품 정보">
                <div className="product-form-two-column">
                  <label><span>판매가</span><input value={`${product.price.toLocaleString("ko-KR")}원`} disabled /></label>
                  <label><span>색상</span><input value={product.color} disabled /></label>
                  <label><span>사이즈</span><input value={product.size} disabled /></label>
                  <label><span>판매자</span><input value={product.ownerNickname} disabled /></label>
                </div>
              </FormSection>

              {isEmojiReview ? (
                <>
              <FormSection number={3} title="대표 이미지 검수">
                {primaryEmojiImage ? (
                  <div className="product-review-image-gallery product-review-primary-image-gallery">
                    <EmojiImageDecision
                      image={primaryEmojiImage}
                      imageIndex={1}
                      isApproved={primaryEmojiImage.id ? emojiImageApprovals[primaryEmojiImage.id] !== false : false}
                      isSubmitting={isSubmitting}
                      productTitle={product.title}
                      variant="primary"
                      onToggle={toggleEmojiImageApproval}
                    />
                  </div>
                ) : <span>등록된 대표 이미지가 없습니다.</span>}
              </FormSection>

              <FormSection number={4} title="상품 이미지 검수">
                {productEmojiImages.length ? (
                  <div className="product-review-image-gallery product-review-image-decision-gallery">
                    {productEmojiImages.map((image, index) => (
                      <EmojiImageDecision
                        image={image}
                        imageIndex={index + 1}
                        isApproved={image.id ? emojiImageApprovals[image.id] !== false : false}
                        isSubmitting={isSubmitting}
                        key={image.id || image.fileKey || index}
                        productTitle={product.title}
                        onToggle={toggleEmojiImageApproval}
                      />
                    ))}
                  </div>
                ) : <span>등록된 상품 이미지가 없습니다.</span>}
                {emojiImages.some((image) => image.id && emojiImageApprovals[image.id] === false) ? (
                  <label className="promotion-create-field product-review-reject-reason">
                    <span>미승인 사유</span>
                    <textarea
                      maxLength={500}
                      placeholder="미승인 이미지에 대한 사유를 입력해 주세요."
                      rows={3}
                      value={emojiRejectReason}
                      onChange={(event) => setEmojiRejectReason(event.target.value)}
                    />
                  </label>
                ) : null}
              </FormSection>
                </>
              ) : (
              <FormSection number={3} title="상품 이미지">
                  <div className="product-review-readonly-list">
                    {productImageKeys.length ? (
                      <div className="product-review-image-gallery">
                        {productImageKeys.map((imageKey, index) => {
                          const imageSource = toPublicProductImageUrl(imageKey);

                          return imageSource ? (
                            <img key={imageKey} src={imageSource} alt={`${product.title} 이미지 ${index + 1}`} />
                          ) : (
                            <span key={imageKey} className="product-review-image-fallback">{product.imageLabels[index] ?? product.imageLabel}</span>
                          );
                        })}
                      </div>
                    ) : <span>등록된 이미지가 없습니다.</span>}
                  </div>
              </FormSection>
              )}

              <FormSection number={isEmojiReview ? 5 : 4} title="인증 자료">
                <div className="product-review-readonly-list">
                  <strong>인증 자료</strong>
                  <span>{isEmojiReview ? "이모지 상품은 별도의 인증 자료가 없습니다." : "별도의 페이지에서 확인 가능합니다."}</span>
                </div>
                <div className="product-review-sales-period">
                  <strong>판매 기간</strong>
                  <span>{formatSalePeriod(product.saleStartAt, product.saleEndAt)}</span>
                </div>
              </FormSection>
            </div>

            <aside className="promotion-create-sidebar">
              <section className="promotion-create-preview">
                <h2>상품 요약</h2>
                <div className="product-form-preview-visual">
                  {imageUrl ? <img src={imageUrl} alt="" /> : <img src={productBoxIcon} alt="" aria-hidden="true" />}
                  <strong>{product.title}</strong>
                  <span>{formatProductCategory(product.category)}</span>
                </div>
                <dl>
                  <div><dt>판매가</dt><dd>{product.price.toLocaleString("ko-KR")}원</dd></div>
                  <div><dt>색상 / 사이즈</dt><dd>{product.color} / {product.size}</dd></div>
                  <div><dt>판매자</dt><dd>{product.ownerNickname}</dd></div>
                  <div><dt>당일 판매 요청</dt><dd>{isSaleStartingToday(product.saleStartAt) ? "예" : "아니오"}</dd></div>
                </dl>
                <div className="product-form-selected-tags">
                  {product.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              </section>
              <div className="product-review-decision-actions">
                <button type="button" className="promotion-create-submit" disabled={isSubmitting} onClick={() => void decide("approve")}>
                  {isSubmitting ? "처리 중" : "승인"}
                </button>
                <button type="button" className="product-review-reject-button" disabled={isSubmitting} onClick={() => void decide("reject")}>
                  거절
                </button>
              </div>
            </aside>
          </div>
        ) : <p role="status">상품 정보를 불러오고 있습니다.</p>}
    </ReviewDecisionPageFrame>
  );
}

function toEmojiReviewProduct(detail: EntitlementDetail): ProductDetail {
  const images = detail.emojiImageRefs ?? [];
  const tags = detail.tags?.map((tag) => tag.trim()).filter(Boolean) ?? [];
  const coverImageKey = images.find((image) => image.primary)?.fileKey || images[0]?.fileKey || detail.name;

  return {
    id: detail.id,
    title: detail.name,
    tag: tags[0] ?? "",
    imageLabel: detail.name,
    kind: "emoji",
    price: Number(detail.price) || 0,
    detail: detail.description || "등록된 설명이 없습니다.",
    status: toKoreanEmojiStatus(detail.status),
    category: "이모지",
    color: "-",
    ownerNickname: detail.ownerNickname?.trim() || "-",
    createdAt: detail.createdAt || "",
    updatedAt: detail.updatedAt || detail.createdAt || "",
    saleStartAt: detail.saleStartAt || "",
    saleEndAt: detail.saleEndAt || "",
    certificates: [],
    imageLabels: images.map((image) => image.originalFilename || detail.name),
    coverImageKey,
    imageKeys: images.map((image) => image.fileKey).filter((key): key is string => Boolean(key)),
    certVisibility: false,
    size: "-",
    viewCount: 0,
    seller: { name: detail.ownerNickname?.trim() || "-", rating: 0, responseRate: 0, shippedFrom: "-" },
    tags,
    reviews: [],
  };
}

function formatSalePeriod(saleStartAt: string, saleEndAt: string) {
  if (!saleStartAt || !saleEndAt) return "판매 기간 정보가 없습니다.";

  const format = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("ko-KR");
  };
  return `${format(saleStartAt)} ~ ${format(saleEndAt)}`;
}

function formatProductCategory(category: string) {
  const normalizedCategory = category.trim().toUpperCase();
  return categoryLabels[normalizedCategory as keyof typeof categoryLabels] ?? category;
}

function toKoreanEmojiStatus(status: string | null | undefined) {
  const labels: Record<string, string> = {
    ACTIVE: "활성",
    ON_SALE: "판매 중",
    REVIEW_PENDING: "검수 대기",
    REJECTED: "반려",
    COMING_SOON: "판매 예정",
    DELETED: "삭제됨",
  };
  const code = status?.trim().toUpperCase();
  return code ? labels[code] ?? code : "검수 대기";
}

function EmojiImageDecision({
  image,
  imageIndex,
  isApproved,
  isSubmitting,
  productTitle,
  variant = "product",
  onToggle,
}: {
  image: EntitlementImage;
  imageIndex: number;
  isApproved: boolean;
  isSubmitting: boolean;
  productTitle: string;
  variant?: "primary" | "product";
  onToggle: (imageId: string) => void;
}) {
  const imageId = image.id ?? "";
  const imageSource = toPublicProductImageUrl(image.fileKey);
  const className = [
    "product-review-image-decision",
    variant === "primary" ? "product-review-primary-image-decision" : "",
    isApproved ? "is-approved" : "",
  ].filter(Boolean).join(" ");

  return (
    <label className={className}>
      {imageSource ? (
        <img src={imageSource} alt={`${productTitle} ${variant === "primary" ? "대표" : "상품"} 이미지 ${imageIndex}`} />
      ) : (
        <span className="product-review-image-fallback">{image.originalFilename ?? productTitle}</span>
      )}
      <span className="product-review-image-decision-control">
        <input
          aria-label={`${variant === "primary" ? "대표" : "상품"} 이미지 ${imageIndex} 승인`}
          checked={isApproved}
          disabled={!imageId || isSubmitting}
          onChange={() => onToggle(imageId)}
          type="checkbox"
        />
      </span>
    </label>
  );
}
