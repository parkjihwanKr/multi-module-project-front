import { Link, useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { allPosts } from "./PostsPage";

export default function PostImagePage() {
  const { postId } = useParams();
  const post = allPosts.find((item) => item.id === postId);

  return (
    <SiteLayout>
      <article className="post-image-page" aria-labelledby="post-image-page-title">
        <header>
          <h1 id="post-image-page-title">{post ? `${post.title} 이미지` : "게시글 이미지"}</h1>
          <Link to={post ? `/posts/${post.id}` : "/posts"}>{post ? "게시글로 이동" : "게시글 목록으로"}</Link>
        </header>
        <div className="post-image-preview" aria-hidden="true">
          <strong>{post?.imageKey ?? "IMAGE"}</strong>
        </div>
      </article>
    </SiteLayout>
  );
}
