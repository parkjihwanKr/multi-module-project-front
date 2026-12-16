import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import urgentSaleIcon from "../../../asset/icon/products/urgent-sale.svg";
import Pagination from "../../../components/Pagination";
import ReviewHeaderMenu from "../../../components/review/ReviewHeaderMenu";
import ReviewListPageFrame from "../../../components/review/ReviewListPageFrame";
import ReviewListTable from "../../../components/review/ReviewListTable";
import { useAuth } from "../../auth/hooks/useAuth";
import { getEmojiList } from "../../emojis/api/getEmojiList";
import { getMemeEmojiSummaryPage } from "../../memeemojis/api/getMemeEmojiSummaryPage";
import { getProductSummaryPage } from "../api/getProductSummaryPage";
import { getMyCommerceCatalogSummaryPage } from "../api/getCommerceCatalogSummaryPage";
import { isSaleStartingToday } from "../utils/isSaleStartingToday";

const REVIEW_PAGE_SIZE = 20;
type ReviewTarget = "product" | "emoji" | "meme-emoji";
type ReviewItem = {
  id: string;
  name: string;
  description: string;
  status: string;
  type: string;
  detailPath: string;
  numberMarker?: { src: string; label: string };
};

const reviewTargetCopy: Record<ReviewTarget, { label: string; description: string }> = {
  product: { label: "상품", description: "검수 대기 상태의 상품만 조회합니다." },
  emoji: { label: "이모지", description: "등록한 이모지 목록을 조회합니다." },
  "meme-emoji": { label: "밈모지", description: "등록한 밈모지 목록을 조회합니다." },
};

export default function ProductReviewPage() {
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget>("product");
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<ReviewItem[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");

    void authorize(async (accessToken) => {
      const type = reviewTarget === "product"
        ? "PRODUCT"
        : reviewTarget === "emoji"
          ? "EMOJI"
          : "MEME_EMOJI";
      const catalogPage = await getMyCommerceCatalogSummaryPage(accessToken, {
        cursor: currentCursor,
        size: REVIEW_PAGE_SIZE,
        status: "REVIEW_PENDING",
        type,
      });
      return {
        items: catalogPage.items.map((product) => ({
          id: product.id,
          name: product.title,
          description: `${product.category} / ${product.color} / ${product.size}`,
          status: "REVIEW_PENDING",
          type: reviewTargetCopy[reviewTarget].label,
          numberMarker: isSaleStartingToday(product.targetSaleStartAt || product.saleStartAt)
            ? { src: urgentSaleIcon, label: "당일 판매 요청" }
            : undefined,
          detailPath: reviewTarget === "emoji"
            ? `/products/reviews/emojis/${product.id}`
            : `/products/reviews/${product.id}`,
        })),
        hasMore: catalogPage.hasMore,
        nextCursor: catalogPage.nextCursor,
      };

      /* Legacy source-domain requests are intentionally unreachable. */
      if (reviewTarget === "emoji") {
        const emojis = await getEmojiList();
        return {
          items: emojis.map((emoji) => ({
            id: emoji.id,
            name: emoji.label,
            description: "이모지 팩",
            status: "REVIEW_PENDING",
            type: "이모지",
            detailPath: `/products/reviews/emojis/${emoji.id}`,
          })),
          hasMore: false,
          nextCursor: null,
        };
      }
      if (reviewTarget === "meme-emoji") {
        const page = await getMemeEmojiSummaryPage({ cursor: currentCursor, size: REVIEW_PAGE_SIZE });
        return {
          items: page.items.map((memeEmoji) => ({
            id: memeEmoji.id,
            name: memeEmoji.name,
            description: memeEmoji.description || "-",
            status: memeEmoji.status,
            type: "밈모지",
            detailPath: `/meme-emojis/${memeEmoji.id}`,
          })),
          hasMore: page.hasMore,
          nextCursor: page.nextCursor,
        };
      }

      const page = await getProductSummaryPage(accessToken, {
        cursor: currentCursor,
        mine: false,
        size: REVIEW_PAGE_SIZE,
        status: "REVIEW_PENDING",
      });
      return {
        items: page.items.map((product) => ({
          id: product.id,
          name: product.title,
          description: `${product.category} · ${product.color} · ${product.size}`,
          status: "REVIEW_PENDING",
          type: "상품",
          detailPath: `/products/reviews/${product.id}`,
        })),
        hasMore: page.hasMore,
        nextCursor: page.nextCursor,
      };
    })
      .then((page) => {
        if (!isActive) return;
        setProducts(page.items);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        if (!isActive) return;
        setProducts([]);
        setHasMore(false);
        setErrorMessage("상품 검수 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => { isActive = false; };
  }, [authorize, currentCursor, currentPage, reviewTarget]);

  const selectReviewTarget = (target: ReviewTarget) => {
    setReviewTarget(target);
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  };

  const copy = reviewTargetCopy[reviewTarget];

  return (
    <ReviewListPageFrame
      title="상품 검수"
      description={copy.description}
      headerAccessory={
        <ReviewHeaderMenu
          ariaLabel="검수 대상 선택"
          items={(Object.keys(reviewTargetCopy) as ReviewTarget[]).map((target) => ({
            value: target,
            label: reviewTargetCopy[target].label,
          }))}
          onSelect={selectReviewTarget}
        />
      }
    >
        {isLoading ? <p role="status">상품 검수 목록을 불러오고 있습니다.</p> : null}
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
        {!isLoading && !errorMessage ? (
          <ReviewListTable items={products} currentPage={currentPage} pageSize={REVIEW_PAGE_SIZE} emptyMessage={`${copy.label} 목록이 없습니다.`} onSelect={(product) => navigate(product.detailPath)} />
        ) : null}
        <Pagination ariaLabel="상품 검수 목록 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </ReviewListPageFrame>
  );
}
