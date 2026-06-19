import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import cartCat from "../../../asset/logo/cart-cat.png";
import notificationCat from "../../../asset/logo/notification-cat.png";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";

type ResourceType = "emoji" | "mememoji";
type FilterType = "all" | ResourceType;
type EmojiPackResource = {
  date: string;
  emojiId?: string;
  id: number;
  image: string;
  ownerSub: string;
  title: string;
  type: ResourceType;
};

const MOCK_LOGIN_SUB = "user-sub-001";
const emojiIds = ["sunglasses", "money", "fire", "cry", "cat", "laugh", "thinking", "heart-eyes", "angry"];

const resources: EmojiPackResource[] = Array.from({ length: 28 }, (_, index) => ({
  date: `2024.05.${String(22 - (index % 9)).padStart(2, "0")}`,
  emojiId: index % 3 === 1 ? undefined : emojiIds[index % emojiIds.length],
  id: index + 1,
  image: [notificationCat, shoppingCat, cartCat][index % 3],
  ownerSub: index % 4 === 0 ? "seller-sub-002" : MOCK_LOGIN_SUB,
  title: ["멋짐냥", "빵터짐", "굿굿", "눈물바다", "사랑냥", "시크토끼", "응원냥", "파티타임", "반짝반짝"][index % 9],
  type: (index % 3 === 1 ? "mememoji" : "emoji") as ResourceType,
}));
const sortOptions: CommerceSelectOption[] = [
  { label: "최근 수정", value: "recent" },
  { label: "오래된 순", value: "oldest" },
];
const PAGE_SIZE = 9;

export default function MyMemeEmojisPage() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("recent");
  const loginSub = window.localStorage.getItem("mockUserSub") || MOCK_LOGIN_SUB;
  const filteredResources = useMemo(() => {
    const items = resources.filter((resource) => filter === "all" || resource.type === filter);
    return sortOrder === "oldest" ? [...items].reverse() : items;
  }, [filter, sortOrder]);
  const totalPages = Math.max(1, Math.ceil(filteredResources.length / PAGE_SIZE));
  const visibleResources = filteredResources.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const selectFilter = (nextFilter: FilterType) => {
    setFilter(nextFilter);
    setPage(1);
  };

  return (
    <SiteLayout>
      <section className="my-meme-page" aria-labelledby="my-meme-title">
        <header className="my-meme-header">
          <span aria-hidden="true" />
          <h1 id="my-meme-title">나의 이모지/밈모지</h1>
        </header>

        <section className="my-meme-summary" aria-label="보유 현황">
          <div><span>보유 개수</span><strong>28<small>개</small></strong><p>이모지 17개<i />밈모지 11개</p></div>
          <img src={shoppingCat} alt="" aria-hidden="true" />
        </section>

        <div className="my-meme-controls">
          <div className="my-meme-filters" aria-label="리소스 종류">
            {([["all", "전체"], ["emoji", "이모지"], ["mememoji", "밈모지"]] as const).map(([value, label]) => (
              <button className={filter === value ? "is-active" : ""} type="button" key={value} onClick={() => selectFilter(value)}>
                {label}
              </button>
            ))}
          </div>
          <CommerceSelect className="my-meme-sort" ariaLabel="정렬 방식" options={sortOptions} value={sortOrder} onChange={setSortOrder} />
        </div>

        <ul className="my-meme-grid">
          {visibleResources.map((resource) => (
              <li key={resource.id}>
                <button className="my-meme-select" type="button" aria-label={`${resource.title} 선택`} />
                <button className="my-meme-more" type="button" aria-label="더보기" onClick={() => setOpenMenuId(openMenuId === resource.id ? null : resource.id)}>•••</button>
                {openMenuId === resource.id ? (
                    <div className="my-meme-dropdown is-card-menu">
                      {resource.type === "emoji" && resource.emojiId ? <Link to={`/meme-emojis/new?emojiId=${resource.emojiId}`}>밈모지 요청</Link> : null}
                      {resource.ownerSub === loginSub ? (
                        <>
                          <button type="button">수정</button>
                          <button type="button">삭제</button>
                        </>
                      ) : null}
                      <Link to={`/custom-emojis/my/${resource.id}/refund?name=${encodeURIComponent(resource.title)}`}>환불 하기</Link>
                    </div>
                ) : null}
                <Link to={`/custom-emojis/my/${resource.id}`}><img src={resource.image} alt="" /></Link>
                <strong>{resource.title}</strong>
                <time dateTime={resource.date.replaceAll(".", "-")}>{resource.date}</time>
              </li>
          ))}
        </ul>

        <Pagination ariaLabel="나의 이모지/밈모지 페이지" currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </section>
    </SiteLayout>
  );
}
