import Pagination from "../../../components/Pagination";
import type { PostDetail } from "../types";
import PostReactionList from "./PostReactionList";

type PostMainSectionProps = {
  post: PostDetail;
  imagePage: number;
  onAddReaction: () => void;
  onImagePageChange: (page: number) => void;
};

export default function PostMainSection({
  post,
  imagePage,
  onAddReaction,
  onImagePageChange,
}: PostMainSectionProps) {
  const totalImagePages = Math.max(1, Math.min(10, post.images.length));
  const currentImage = post.images[imagePage - 1];

  return (
    <section className="post-main-section" aria-labelledby="post-detail-title">
      <div className="post-main-hero">
        <div className="product-detail-image-gallery post-image-gallery" aria-label="게시글 이미지">
          {currentImage ? (
            <>
              <div className="product-detail-image post-detail-image" aria-hidden="true">
                <span>{currentImage.label}</span>
              </div>
              <p className="post-image-caption">{currentImage.caption}</p>
              {totalImagePages > 1 ? (
                <div className="product-image-pagination">
                  <Pagination
                    ariaLabel="게시글 이미지 페이지 이동"
                    currentPage={imagePage}
                    totalPages={totalImagePages}
                    onPageChange={onImagePageChange}
                  />
                </div>
              ) : null}
            </>
          ) : (
            <div className="post-detail-no-image">첨부 이미지가 없는 게시글입니다.</div>
          )}
        </div>

        <div className="post-main-panel">
          <header className="post-detail-header">
            <span>{post.author ?? "community"}</span>
            <h1 id="post-detail-title">{post.title}</h1>
            <p>
              조회수 {(post.viewCount ?? 0).toLocaleString("ko-KR")} · 댓글 {post.commentCount} · 반응 {post.reactionCount}
            </p>
          </header>

          <section className="post-detail-section">
            <h2>본문</h2>
            <p>{post.body}</p>
          </section>

          <section className="post-detail-section post-main-reaction-section" aria-labelledby="post-reaction-title">
            <div className="post-section-title-row">
              <h2 id="post-reaction-title">게시글 반응</h2>
              <button className="post-add-reaction-button" type="button" onClick={onAddReaction}>
                + 반응
              </button>
            </div>
            <PostReactionList className="post-reaction-list post-slack-reactions" items={post.reactions.slice(0, 10)} />
          </section>
        </div>
      </div>
    </section>
  );
}
