import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import NotImplementedModal from "../../../components/NotImplementedModal";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import ProductDetails from "../../products/components/ProductDetails";
import type { ProductDetail } from "../../products/api/productDetails";
import { toPublicProductImageUrl } from "../../products/utils/productImage";
import { getEntitlementDetail, type EntitlementDetail } from "../api/getEntitlementDetail";
import type { EntitlementType } from "../api/getMyEntitlements";

type Props = { type: EntitlementType };

export default function EntitlementDetailPage({ type }: Props) {
  const { emojiId, memeEmojiId } = useParams();
  const id = type === "emoji" ? emojiId : memeEmojiId;
  const location = useLocation();
  const { authStatus, authorize } = useAuth();
  const [detail, setDetail] = useState<EntitlementDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false);

  useEffect(() => {
    if (authStatus !== "authenticated" || !id) return;
    setIsLoading(true);
    setMessage("");
    void authorize((accessToken) => getEntitlementDetail(accessToken, type, id))
      .then(setDetail)
      .catch(() => setMessage("상세 정보를 불러오지 못했습니다."))
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, id, type]);

  const images = useMemo(
    () => (detail?.emojiImageRefs ?? []).slice().sort((left, right) => Number(Boolean(right.primary)) - Number(Boolean(left.primary))),
    [detail],
  );
  const mainImage = images[0];
  const mainImageUrl = toPublicProductImageUrl(mainImage?.fileKey);
  const productDetail = useMemo(() => detail ? toProductDetail(detail, type, images) : null, [detail, images, type]);

  if (authStatus === "checking") return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  if (authStatus === "guest") return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const typeLabel = type === "emoji" ? "이모지" : "밈모지";
  const listPath = type === "emoji" ? "/entitlements/emojis" : "/entitlements/meme-emojis";

  return (
    <SiteLayout>
      <section className="product-detail-page entitlement-detail-page" aria-labelledby="product-detail-title">
        {isLoading ? <p className="product-detail-empty">상세 정보를 불러오고 있습니다.</p> : null}
        {message ? <p className="product-detail-empty" role="alert">{message}</p> : null}
        {!isLoading && !message && detail ? (
          <>
            <div className="product-detail-hero">
              <div className="product-detail-image-gallery" aria-label={`${typeLabel} 이미지`}>
                <div className="product-detail-image">
                  {mainImageUrl ? <img className="product-detail-image-media" src={mainImageUrl} alt={`${detail.name} 대표 이미지`} /> : <span>{typeLabel} 이미지</span>}
                </div>
              </div>
              <div className="product-detail-panel entitlement-detail-panel">
                <span className={`entitlement-status entitlement-status--${toStatusClassName(detail.status)}`}>{formatStatus(detail.status)}</span>
                <h1 id="product-detail-title">{detail.name}</h1>
                <dl className="product-detail-price">
                  <div><dt>유형</dt><dd>{typeLabel}</dd></div>
                  <div><dt>등록일</dt><dd>{formatDate(detail.createdAt)}</dd></div>
                  <div><dt>수정일</dt><dd>{formatDate(detail.updatedAt)}</dd></div>
                  <div><dt>이미지 수</dt><dd>{images.length}개</dd></div>
                </dl>
              </div>
            </div>
            {productDetail ? (
              <ProductDetails
                product={productDetail}
                openReviewPanel={null}
                commentsByReview={{}}
                repliesByComment={{}}
                reactionsByReview={{}}
                myReactionIdsByTarget={{}}
                openReplyCommentId={null}
                openInlineReactionId={null}
                onToggleComments={() => undefined}
                onToggleReviewReactions={() => undefined}
                onToggleReplies={() => undefined}
                onToggleInlineReactions={() => undefined}
                onLoadMoreComments={() => undefined}
                onLoadMoreReplies={() => undefined}
                onCloseComments={() => undefined}
                onCreateComment={() => undefined}
                onCreateReaction={() => undefined}
                onToggleCommentReaction={() => undefined}
                onCreateReply={() => undefined}
                onEditComment={() => undefined}
                onDeleteComment={() => undefined}
                onEditReply={() => undefined}
                onDeleteReply={() => undefined}
                onCommentsUnavailable={() => setIsCommentsModalOpen(true)}
              />
            ) : null}
          </>
        ) : null}
        {!isLoading && !message && !detail ? <div className="product-detail-empty"><Link to={listPath}>현황 목록으로 이동</Link></div> : null}
      </section>
      {isCommentsModalOpen ? <NotImplementedModal title="댓글" onClose={() => setIsCommentsModalOpen(false)} /> : null}
    </SiteLayout>
  );
}

function toStatusClassName(status?: string | null) {
  return (status || "pending").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function formatStatus(status?: string | null) {
  return { DRAFT: "초안", REVIEW_PENDING: "심사 대기", PENDING: "처리 중", APPROVED: "승인", ACTIVE: "활성", PUBLISHED: "공개", REJECTED: "반려", DELETED: "삭제" }[status || ""] ?? status ?? "처리 중";
}

function formatDate(value?: string | null) {
  const date = value ? new Date(value) : null;
  return !date || Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("ko-KR");
}

function toProductDetail(
  detail: EntitlementDetail,
  type: EntitlementType,
  images: NonNullable<EntitlementDetail["emojiImageRefs"]>,
): ProductDetail {
  const typeLabel = type === "emoji" ? "EMOJI" : "MEME_EMOJI";
  const coverImageKey = images[0]?.fileKey || detail.name;

  return {
    id: detail.id,
    title: detail.name,
    tag: `#${typeLabel}`,
    imageLabel: detail.name,
    kind: type === "emoji" ? "emoji" : "mememoji",
    price: 0,
    detail: detail.description || "등록된 설명이 없습니다.",
    status: detail.status || "PENDING",
    category: typeLabel,
    color: "-",
    ownerNickname: "나",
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
    seller: { name: "나", rating: 0, responseRate: 0, shippedFrom: "-" },
    tags: [`#${typeLabel}`],
    reviews: [],
  };
}
