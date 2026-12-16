import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import menuVerticalDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import StatusBadge from "../../../components/StatusBadge";
import { getMemeManagementPage, type MemeListItem } from "../api/getMemeList";

const MEME_PAGE_SIZE = 20;

type OpenMenu = {
  memeId: string;
  top: number;
  left: number;
};

export default function MemeManagementPage() {
  const navigate = useNavigate();
  const [memes, setMemes] = useState<MemeListItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [openMenu, setOpenMenu] = useState<OpenMenu | null>(null);
  const currentCursor = cursorByPage[currentPage] ?? null;
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");

    void getMemeManagementPage({
      cursor: currentCursor,
      size: MEME_PAGE_SIZE,
      status: "ACTIVE",
    })
      .then((page) => {
        if (!isActive) return;
        setMemes(page.items);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        if (!isActive) return;
        setMemes([]);
        setHasMore(false);
        setErrorMessage("밈 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => { isActive = false; };
  }, [currentCursor, currentPage]);

  return (
    <SiteLayout>
      <section className="products-page product-review-page" aria-labelledby="meme-management-title">
        <header className="product-review-header">
          <h1 id="meme-management-title">밈 관리</h1>
          <p>등록된 밈의 설명, 대표 노출 여부 및 상태를 확인합니다.</p>
        </header>
        {isLoading ? <p role="status">밈 목록을 불러오고 있습니다.</p> : null}
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
        {!isLoading && !errorMessage ? (
          <div className="product-review-table-wrap">
            <table className="product-review-table">
              <thead>
                <tr>
                  <th scope="col">번호</th>
                  <th scope="col">밈 이름</th>
                  <th scope="col">설명</th>
                  <th scope="col">대표 노출</th>
                  <th scope="col">상태</th>
                  <th scope="col">등록일</th>
                  <th scope="col"><span className="sr-only">관리</span></th>
                </tr>
              </thead>
              <tbody>
                {memes.length ? memes.map((meme, index) => (
                  <tr
                    key={meme.id}
                    className="meme-management-row"
                    tabIndex={0}
                    onClick={() => navigate(`/memes/${meme.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        navigate(`/memes/${meme.id}`);
                      }
                    }}
                  >
                    <td>{(currentPage - 1) * MEME_PAGE_SIZE + index + 1}</td>
                    <td>{meme.name}</td>
                    <td>{meme.description?.trim() || "-"}</td>
                    <td>{meme.highlight ? "노출" : "미노출"}</td>
                    <td><StatusBadge status={meme.status} /></td>
                    <td>{formatDate(meme.createdAt)}</td>
                    <td className="meme-management-actions">
                      <button
                        className="meme-management-menu-toggle"
                        type="button"
                        aria-label={`${meme.name} 관리 메뉴`}
                        aria-expanded={openMenu?.memeId === meme.id}
                        onClick={(event) => {
                          event.stopPropagation();
                          const { bottom, right } = event.currentTarget.getBoundingClientRect();
                          setOpenMenu((current) => current?.memeId === meme.id
                            ? null
                            : { memeId: meme.id, top: bottom + 6, left: right });
                        }}
                        onKeyDown={(event) => event.stopPropagation()}
                      >
                        <img src={menuVerticalDotsIcon} alt="" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={7}>등록된 밈이 없습니다.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : null}
        <Pagination ariaLabel="밈 관리 목록 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </section>
      {openMenu ? createPortal(
        <div
          className="meme-management-menu"
          role="menu"
          style={{ top: openMenu.top, left: openMenu.left }}
          onClick={(event) => event.stopPropagation()}
        >
          <button type="button" role="menuitem" onClick={() => navigate(`/memes/${openMenu.memeId}/edit`)}>밈 수정</button>
          <button type="button" role="menuitem" onClick={() => navigate(`/memes/${openMenu.memeId}/delete`)}>밈 삭제</button>
        </div>,
        document.body,
      ) : null}
    </SiteLayout>
  );
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("ko-KR");
}
