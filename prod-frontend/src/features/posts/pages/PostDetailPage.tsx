import { Link, useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { allPosts } from "./PostsPage";

export default function PostDetailPage() {
  const { postId } = useParams();
  const post = allPosts.find((item) => item.id === postId);

  if (!post) {
    return (
      <SiteLayout>
        <article className="guide-post" aria-labelledby="post-detail-title">
          <header>
            <span>Post</span>
            <h1 id="post-detail-title">게시글을 찾을 수 없습니다.</h1>
            <p>목록에서 다시 게시글을 선택해 주세요.</p>
          </header>
          <Link className="cart-shop-link" to="/posts">
            게시글 목록으로
          </Link>
        </article>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <article className="guide-post" aria-labelledby="post-detail-title">
        <header>
          <span>{post.author ?? "community"}</span>
          <h1 id="post-detail-title">{post.title}</h1>
          <p>
            조회수 {(post.viewCount ?? 0).toLocaleString("ko-KR")} · 댓글 {post.commentCount} · 리액션 {post.reactionCount}
          </p>
        </header>

        <div className="guide-post-content">
          <section>
            <h2>{post.imageKey}</h2>
            <p>선택한 게시글의 상세 내용을 보여주는 페이지입니다. 실제 게시글 본문 연동 전까지는 요약 정보가 표시됩니다.</p>
          </section>
        </div>
      </article>
    </SiteLayout>
  );
}
