import { useState } from "react";
import { Link } from "react-router-dom";
import DisclosureToggleButton from "../../../components/DisclosureToggleButton";
import SiteLayout from "../../../components/SiteLayout";
import PostCommentsSection from "../components/PostCommentsSection";
import PostMainSection from "../components/PostMainSection";
import { usePostDetailPage } from "../hooks/usePostDetailPage";

const BODY_MORE_TRIGGER_LENGTH = 250;
const BODY_PREVIEW_LENGTH = 700;

export default function PostDetailPage() {
  const [isBodyExpanded, setIsBodyExpanded] = useState(false);
  const {
    comments,
    imagePage,
    isCommentPanelOpen,
    myReactionIdsByTarget,
    myPostReactionIdsByEmoji,
    openInlineReactionId,
    openReplyCommentId,
    post,
    reactionsByTarget,
    repliesByComment,
    handleAddPostReaction,
    handleTogglePostReaction,
    handleCreateComment,
    handleToggleInlineReaction,
    handleCreateReply,
    handleDeleteComment,
    handleDeleteReply,
    handleEditComment,
    handleEditReply,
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

  const shouldShowBodyMore = post.body.length > BODY_MORE_TRIGGER_LENGTH;
  const bodyContent = shouldShowBodyMore && !isBodyExpanded ? post.body.slice(0, BODY_PREVIEW_LENGTH) : post.body;

  return (
    <SiteLayout>
      <article className="post-detail-page" aria-labelledby="post-detail-title">
        <PostMainSection
          post={post}
          imagePage={imagePage}
          myReactionIdsByEmoji={myPostReactionIdsByEmoji}
          onAddReaction={(resource) => void handleAddPostReaction(resource)}
          onImagePageChange={setImagePage}
          onToggleReaction={(reaction) => void handleTogglePostReaction(reaction)}
        />
        <section className="post-body-section" aria-labelledby="post-body-title">
          <h2 id="post-body-title">본문</h2>
          <p>{bodyContent}</p>
          {shouldShowBodyMore ? (
            <DisclosureToggleButton isExpanded={isBodyExpanded} onToggle={() => setIsBodyExpanded((current) => !current)} />
          ) : null}
        </section>
        <PostCommentsSection
          commentCount={post.commentCount}
          comments={comments}
          isOpen={isCommentPanelOpen}
          myReactionIdsByTarget={myReactionIdsByTarget}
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
          onCreateComment={(content) => void handleCreateComment(content)}
          onToggleReaction={(targetId, targetType, resource) => void handleToggleInlineReaction(targetId, targetType, resource)}
          onCreateReply={(commentId, content) => void handleCreateReply(commentId, content)}
          onEditComment={(commentId, content) => void handleEditComment(commentId, content)}
          onDeleteComment={(commentId) => void handleDeleteComment(commentId)}
          onEditReply={(commentId, replyId, content) => void handleEditReply(commentId, replyId, content)}
          onDeleteReply={(commentId, replyId) => void handleDeleteReply(commentId, replyId)}
        />
      </article>
    </SiteLayout>
  );
}
