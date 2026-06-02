import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import PostCommentsSection from "../components/PostCommentsSection";
import PostMainSection from "../components/PostMainSection";
import { usePostDetailPage } from "../hooks/usePostDetailPage";

export default function PostDetailPage() {
  const {
    comments,
    imagePage,
    isCommentPanelOpen,
    openInlineReactionId,
    openReplyCommentId,
    post,
    reactionsByTarget,
    repliesByComment,
    handleAddPostReaction,
    handleToggleComments,
    handleToggleInlineReactions,
    handleToggleReplies,
    loadComments,
    loadReplies,
    setImagePage,
    setIsCommentPanelOpen,
  } = usePostDetailPage();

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
      <article className="post-detail-page" aria-labelledby="post-detail-title">
        <PostMainSection
          post={post}
          imagePage={imagePage}
          onAddReaction={() => void handleAddPostReaction()}
          onImagePageChange={setImagePage}
        />
        <PostCommentsSection
          commentCount={post.commentCount}
          comments={comments}
          isOpen={isCommentPanelOpen}
          openInlineReactionId={openInlineReactionId}
          openReplyCommentId={openReplyCommentId}
          reactionsByTarget={reactionsByTarget}
          repliesByComment={repliesByComment}
          onCloseComments={() => setIsCommentPanelOpen(false)}
          onLoadMoreComments={(page) => void loadComments(page)}
          onLoadMoreReplies={(commentId, page) => void loadReplies(commentId, page)}
          onToggleComments={() => void handleToggleComments()}
          onToggleInlineReactions={(targetId) => void handleToggleInlineReactions(targetId)}
          onToggleReplies={(commentId) => void handleToggleReplies(commentId)}
        />
      </article>
    </SiteLayout>
  );
}
