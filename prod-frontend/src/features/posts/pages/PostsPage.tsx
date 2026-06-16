import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import commentIcon from "../../../asset/icon/comments/comment.svg";
import postCardViewIcon from "../../../asset/icon/posts/post-card-view.svg";
import postTableViewIcon from "../../../asset/icon/posts/post-table-view.svg";
import reactionIcon from "../../../asset/icon/reactions/reaction.svg";

export type PostCardItem = {
  id: string;
  title: string;
  imageKey: string;
  commentCount: number;
  reactionCount: number;
  author?: string;
  viewCount?: number;
};

type PostDisplayMode = "card" | "table";

const CARD_POSTS_PER_PAGE = 5;
const TABLE_POSTS_PER_PAGE = 20;

export const allPosts: PostCardItem[] = [
  { id: "create-test-v1", title: "게시글 생성 테스트 v1", imageKey: "IDEAS", commentCount: 12, reactionCount: 38, author: "meme_admin", viewCount: 184 },
  { id: "all-post-v1", title: "전체 게시글 생성 v1", imageKey: "NOTICE", commentCount: 7, reactionCount: 24, author: "notice_bot", viewCount: 132 },
  { id: "launch-guide", title: "MemeCommerce 사용 가이드", imageKey: "GUIDE", commentCount: 18, reactionCount: 55, author: "guide_master", viewCount: 419 },
  { id: "new-product-line", title: "신규 상품 라인업 안내", imageKey: "SHOP", commentCount: 9, reactionCount: 31, author: "product_team", viewCount: 208 },
  { id: "emoji-open", title: "커스텀 이모지 오픈 소식", imageKey: "EMOJI", commentCount: 15, reactionCount: 44, author: "emoji_lab", viewCount: 276 },
  { id: "event-week", title: "이번 주 이벤트 안내", imageKey: "EVENT", commentCount: 6, reactionCount: 20, author: "event_manager", viewCount: 97 },
  { id: "shipping-notice", title: "배송 일정 공지", imageKey: "DELIV", commentCount: 4, reactionCount: 13, author: "delivery_team", viewCount: 88 },
  { id: "creator-story", title: "크리에이터 스토리", imageKey: "STORY", commentCount: 11, reactionCount: 42, author: "creator", viewCount: 241 },
  { id: "review-pick", title: "리뷰 픽 모음", imageKey: "REVIEW", commentCount: 8, reactionCount: 27, author: "reviewer", viewCount: 156 },
  { id: "office-meme", title: "오피스 밈 컬렉션", imageKey: "OFFICE", commentCount: 14, reactionCount: 48, author: "office_user", viewCount: 302 },
  { id: "season-note", title: "시즌 노트", imageKey: "SEASON", commentCount: 5, reactionCount: 19, author: "seasonal", viewCount: 76 },
  { id: "community-update", title: "커뮤니티 업데이트", imageKey: "COMM", commentCount: 10, reactionCount: 36, author: "community", viewCount: 211 },
];

type PostsPageViewProps = {
  title: string;
  posts: PostCardItem[];
  activeView: "all" | "mine";
};

function getPostAuthor(post: PostCardItem, index: number) {
  return post.author ?? `user_${String(index + 1).padStart(2, "0")}`;
}

function getPostViewCount(post: PostCardItem, index: number) {
  return post.viewCount ?? 80 + index * 17;
}

export function PostsPageView({ title, posts, activeView }: PostsPageViewProps) {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [displayMode, setDisplayMode] = useState<PostDisplayMode>("card");
  const postsPerPage = displayMode === "card" ? CARD_POSTS_PER_PAGE : TABLE_POSTS_PER_PAGE;
  const totalPages = Math.max(1, Math.ceil(posts.length / postsPerPage));

  useEffect(() => {
    setCurrentPage(1);
  }, [activeView, displayMode]);

  const visiblePosts = useMemo(() => {
    const startIndex = (currentPage - 1) * postsPerPage;
    return posts.slice(startIndex, startIndex + postsPerPage);
  }, [currentPage, posts, postsPerPage]);

  const firstPostNumber = (currentPage - 1) * postsPerPage + 1;
  const isTableMode = displayMode === "table";

  return (
    <SiteLayout>
      <section className="posts-page" aria-labelledby="posts-page-title">
        <div className="posts-title-row">
          <h1 id="posts-page-title">{title}</h1>
          <div className="posts-toolbar">
            <nav className="posts-view-tabs" aria-label="게시글 보기 범위">
              <Link className={activeView === "all" ? "is-active" : undefined} to="/posts/all">
                전체 게시글
              </Link>
              <Link className={activeView === "mine" ? "is-active" : undefined} to="/posts/my">
                내 게시글
              </Link>
            </nav>
            <button
              className="posts-display-toggle"
              type="button"
              aria-label={isTableMode ? "카드형 보기로 전환" : "목록형 보기로 전환"}
              aria-pressed={isTableMode}
              onClick={() => setDisplayMode(isTableMode ? "card" : "table")}
              title={isTableMode ? "카드형 보기" : "목록형 보기"}
            >
              <img src={isTableMode ? postCardViewIcon : postTableViewIcon} alt="" aria-hidden="true" />
            </button>
          </div>
          <Link className="post-create-link" to="/posts/new">
            게시글 작성
          </Link>
        </div>

        {isTableMode ? (
          <div className="posts-table-wrap">
            <table className="posts-table">
              <thead>
                <tr>
                  <th scope="col">번호</th>
                  <th scope="col">제목</th>
                  <th scope="col">작성자</th>
                  <th scope="col">조회수</th>
                  <th scope="col">댓글</th>
                  <th scope="col">반응</th>
                </tr>
              </thead>
              <tbody>
                {visiblePosts.map((post, index) => {
                  const postIndex = firstPostNumber + index - 1;

                  return (
                    <tr
                      key={post.id}
                      tabIndex={0}
                      onClick={() => navigate(`/posts/${post.id}`)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          navigate(`/posts/${post.id}`);
                        }
                      }}
                    >
                      <td>{firstPostNumber + index}</td>
                      <td>{post.title}</td>
                      <td>{getPostAuthor(post, postIndex)}</td>
                      <td>{getPostViewCount(post, postIndex).toLocaleString("ko-KR")}</td>
                      <td>{post.commentCount}</td>
                      <td>{post.reactionCount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="posts-list">
            {visiblePosts.map((post) => (
              <article className="post-card" key={post.id}>
                <Link className="post-image-link" to={`/posts/${post.id}`}>
                  <div className="post-image">
                    <strong>{post.imageKey}</strong>
                  </div>
                </Link>
                <div className="post-body">
                  <h2>
                    <Link className="post-title-link" to={`/posts/${post.id}`}>
                      {post.title}
                    </Link>
                  </h2>
                  <dl className="post-meta" aria-label={`${post.title} 반응 정보`}>
                    <div>
                      <dt>댓글</dt>
                      <img src={commentIcon} alt="" aria-hidden="true" />
                      <dd>{post.commentCount}</dd>
                    </div>
                    <div>
                      <dt>반응</dt>
                      <img src={reactionIcon} alt="" aria-hidden="true" />
                      <dd>{post.reactionCount}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        )}

        <Pagination ariaLabel={`${title} 페이지 이동`} currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </section>
    </SiteLayout>
  );
}

export default function PostsPage() {
  return <PostsPageView title="전체 게시글" posts={allPosts} activeView="all" />;
}
