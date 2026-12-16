import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  getMyEmojiPackSummaryPage,
  type CustomEmojiResource,
  type EmojiItemEntitlementType,
} from "../api/getMyEmojiPacks";

const PAGE_SIZE = 10;
type ResourceFilter = "all" | "emoji" | "meme-emoji";

export default function MyMemeEmojisPage() {
  const location = useLocation();
  const { authStatus, authorize } = useAuth();
  const [items, setItems] = useState<CustomEmojiResource[]>([]);
  const [filter, setFilter] = useState<ResourceFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    setIsLoading(true);
    setMessage("");
    const type: EmojiItemEntitlementType = filter === "all"
      ? "EMOJI_ITEM"
      : filter === "emoji"
        ? "EMOJI"
        : "MEME_EMOJI";
    void authorize((accessToken) => getMyEmojiPackSummaryPage(accessToken, type))
      .then((nextItems) => {
        const typedItems = nextItems.map((item) => ({
          ...item,
          type: item.itemType === "MEME_EMOJI" ? "meme-emoji" as const : "emoji" as const,
        }));
        setItems(typedItems);
        setPage(1);
      })
      .catch(() => setMessage("내 이모지 목록을 불러오지 못했습니다."))
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, filter]);

  if (authStatus === "checking") return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  if (authStatus === "guest") return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const visibleItems = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <SiteLayout>
      <section className="my-meme-page" aria-labelledby="my-meme-title">
        <header className="my-meme-header">
          <span aria-hidden="true" />
          <h1 id="my-meme-title">나의 이모지/밈모지</h1>
        </header>

        <section className="my-meme-summary" aria-label="보유 현황">
          <div>
            <span>구매하거나 등록한 이모지/밈모지</span>
            <strong>{items.length}<small>개</small></strong>
            <p>내가 구매했거나 등록한 이모지와 밈모지를 확인합니다.</p>
          </div>
          <img src={shoppingCat} alt="" aria-hidden="true" />
        </section>

        <div className="my-meme-controls">
          <div className="my-meme-filters" aria-label="리소스 종류">
            {([
              ["all", "통합"],
              ["emoji", "이모지"],
              ["meme-emoji", "밈모지"],
            ] as const).map(([value, label]) => (
              <button
                className={filter === value ? "is-active" : ""}
                type="button"
                key={value}
                onClick={() => setFilter(value)}
              >{label}</button>
            ))}
          </div>
        </div>

        {isLoading ? <p className="products-status" role="status">이모지/밈모지 목록을 불러오는 중입니다.</p> : null}
        {message ? <p className="promotion-form-message" role="alert">{filter === "emoji" ? "이모지" : "밈모지"} 목록을 불러오지 못했습니다.</p> : null}
        {!isLoading && !message ? (
          <>
            <ul className="my-meme-grid">
              {visibleItems.map((item) => (
                <li key={item.id}>
                  <Link to={`/custom-emojis/my/${item.id}?type=${item.type}`} aria-label={`${item.name} 상세 보기`}>
                    {item.primaryImageUrl ? <img src={item.primaryImageUrl} alt="" /> : <span className="my-meme-image-placeholder">이미지 없음</span>}
                    <strong>{item.name}</strong>
                    <small>{item.type === "emoji" ? "이모지" : "밈모지"}</small>
                    <time dateTime={item.createdAt ?? undefined}>{formatDate(item.createdAt)}</time>
                  </Link>
                </li>
              ))}
              {!items.length ? <li className="my-meme-empty">구매하거나 등록한 이모지/밈모지가 없습니다.</li> : null}
            </ul>
            <Pagination ariaLabel="나의 이모지/밈모지 페이지" currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        ) : null}
      </section>
    </SiteLayout>
  );
}

function formatDate(value: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("ko-KR");
}
