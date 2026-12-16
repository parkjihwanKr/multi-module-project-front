import { useState } from "react";
import productBoxIcon from "../../../asset/icon/products/product-box.svg";
import certShieldIcon from "../../../asset/icon/products/cert-shield.svg";
import registeredCalendarIcon from "../../../asset/icon/products/registered-calendar.svg";
import sellerUserIcon from "../../../asset/icon/products/seller-user.svg";
import statusBagIcon from "../../../asset/icon/products/status-bag.svg";
import typeTagIcon from "../../../asset/icon/products/type-tag.svg";
import updatedCalendarIcon from "../../../asset/icon/products/updated-calendar.svg";
import type { CommentPage, ProductComment, ProductReply } from "../api/comments";
import type { ProductDetail } from "../api/productDetails";
import type { ProductReactionSummary } from "../api/reactions";
import { formatProductStatus } from "../constants/productStatus";
import ProductReviews, { type ReviewPanel } from "./ProductReviews";
import CatalogCommentsPanel from "./CatalogCommentsPanel";
import type { OwnedReactionResource } from "../../../components/CommentReactionThread";

type ProductDetailTab = "info" | "comments";

type ProductDetailsProps = {
  product: ProductDetail;
  catalogType?: "product" | "emoji" | "meme-emoji";
  openReviewPanel: ReviewPanel | null;
  commentsByReview: Record<string, CommentPage<ProductComment>>;
  repliesByComment: Record<string, CommentPage<ProductReply>>;
  reactionsByReview: Record<string, ProductReactionSummary[]>;
  myReactionIdsByTarget: Record<string, string | undefined>;
  openReplyCommentId: string | null;
  openInlineReactionId: string | null;
  onToggleComments: (reviewId: string) => void;
  onToggleReviewReactions: (reviewId: string) => void;
  onToggleReplies: (commentId: string) => void;
  onToggleInlineReactions: (targetId: string) => void;
  onLoadMoreComments: (reviewId: string, page: number) => void;
  onLoadMoreReplies: (commentId: string, page: number) => void;
  onCloseComments: () => void;
  onCreateComment: (reviewId: string, content: string) => void;
  onCreateReaction: (targetId: string, targetType: "COMMENT" | "REVIEW") => void;
  onToggleCommentReaction: (targetId: string, resource: OwnedReactionResource) => void;
  onCreateReply: (commentId: string, content: string) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  onEditReply: (commentId: string, replyId: string, content: string) => void;
  onDeleteReply: (commentId: string, replyId: string) => void;
  onCommentsUnavailable?: () => void;
};

const tabs: Array<{ id: ProductDetailTab; label: string }> = [
  { id: "info", label: "상품 정보" },
  { id: "comments", label: "후기" },
];

export default function ProductDetails({
  product,
  catalogType = "product",
  openReviewPanel,
  commentsByReview,
  repliesByComment,
  reactionsByReview,
  myReactionIdsByTarget,
  openReplyCommentId,
  openInlineReactionId,
  onToggleComments,
  onToggleReviewReactions,
  onToggleReplies,
  onToggleInlineReactions,
  onLoadMoreComments,
  onLoadMoreReplies,
  onCloseComments,
  onCreateComment,
  onCreateReaction,
  onToggleCommentReaction,
  onCreateReply,
  onEditComment,
  onDeleteComment,
  onEditReply,
  onDeleteReply,
  onCommentsUnavailable,
}: ProductDetailsProps) {
  const [selectedTab, setSelectedTab] = useState<ProductDetailTab>("info");
  const catalogPrefix = { product: "PRODUCT", emoji: "EMOJI", "meme-emoji": "MEME_EMOJI" }[catalogType];
  const catalogId = product.id.includes("#") ? product.id : `${catalogPrefix}#${product.id}`;

  return (
    <section className="product-details-panel" aria-label="상품 상세 정보">
      <div className="product-detail-tabs" role="tablist" aria-label="상품 상세 메뉴">
        {tabs.map((tab) => (
          <button
            className={selectedTab === tab.id ? "is-active" : ""}
            type="button"
            role="tab"
            aria-selected={selectedTab === tab.id}
            key={tab.id}
            onClick={() => {
              if (tab.id === "comments" && onCommentsUnavailable) {
                onCommentsUnavailable();
                return;
              }
              setSelectedTab(tab.id);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {selectedTab === "info" ? <ProductInfoPanel product={product} /> : null}

      {selectedTab === "comments" && !onCommentsUnavailable ? (
        <CatalogCommentsPanel key={catalogId} catalogId={catalogId} />
      ) : null}

      {selectedTab === "comments" && onCommentsUnavailable ? (
        <ProductReviews
          product={product}
          openReviewPanel={openReviewPanel}
          commentsByReview={commentsByReview}
          repliesByComment={repliesByComment}
          reactionsByReview={reactionsByReview}
          myReactionIdsByTarget={myReactionIdsByTarget}
          openReplyCommentId={openReplyCommentId}
          openInlineReactionId={openInlineReactionId}
          onToggleComments={onToggleComments}
          onToggleReviewReactions={onToggleReviewReactions}
          onToggleReplies={onToggleReplies}
          onToggleInlineReactions={onToggleInlineReactions}
          onLoadMoreComments={onLoadMoreComments}
          onLoadMoreReplies={onLoadMoreReplies}
          onCloseComments={onCloseComments}
          onCreateComment={onCreateComment}
          onCreateReaction={onCreateReaction}
          onToggleCommentReaction={onToggleCommentReaction}
          onCreateReply={onCreateReply}
          onEditComment={onEditComment}
          onDeleteComment={onDeleteComment}
          onEditReply={onEditReply}
          onDeleteReply={onDeleteReply}
        />
      ) : null}

    </section>
  );
}

function ProductInfoPanel({ product }: { product: ProductDetail }) {
  const certText = product.certVisibility ? "공개" : "비공개";
  const productCards = [
    { label: "판매자 닉네임", value: product.ownerNickname, icon: sellerUserIcon },
    { label: "등록일", value: formatDate(product.createdAt), icon: registeredCalendarIcon },
    { label: "수정일", value: formatDate(product.updatedAt), icon: updatedCalendarIcon },
    { label: "판매 상태", value: formatProductStatus(product.status), icon: statusBagIcon },
    { label: "카테고리", value: product.category, icon: typeTagIcon },
    { label: "인증 자료", value: certText, icon: certShieldIcon },
    { label: "조회수", value: `${product.viewCount.toLocaleString("ko-KR")}회`, icon: statusBagIcon },
  ];

  return (
    <div className="product-info-showcase" role="tabpanel">
      <section className="product-info-summary-card">
        <div className="product-info-summary-copy">
          <span>PRODUCT</span>
          <h2>{product.title}</h2>
          <p>{product.detail}</p>
        </div>
        <img src={productBoxIcon} alt="" aria-hidden="true" />
      </section>

      <dl className="product-info-card-grid" aria-label="상품 기본 정보">
        {productCards.map((card) => (
          <div key={card.label} className="product-info-card">
            <span className="product-info-card-icon" aria-hidden="true">
              <img src={card.icon} alt="" />
            </span>
            <div>
              <dt>{card.label}</dt>
              <dd>{card.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

function formatDate(value: string) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return `${year}. ${month}. ${day}.`;
}
