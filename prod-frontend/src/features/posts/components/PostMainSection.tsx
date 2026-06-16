import { useState } from "react";
import Pagination from "../../../components/Pagination";
import type { OwnedReactionResource } from "../../../components/CommentReactionThread";
import ReactionPickerButton from "../../../components/comment-thread/ReactionPickerButton";
import type { PostDetail, PostReaction } from "../types";
import PostReactionList from "./PostReactionList";

type PostMainSectionProps = {
  post: PostDetail;
  imagePage: number;
  myReactionIdsByEmoji: Record<string, string | undefined>;
  onAddReaction: (resource: OwnedReactionResource) => void;
  onImagePageChange: (page: number) => void;
  onToggleReaction: (reaction: PostReaction) => void;
};

export default function PostMainSection({
  post,
  imagePage,
  myReactionIdsByEmoji,
  onAddReaction,
  onImagePageChange,
  onToggleReaction,
}: PostMainSectionProps) {
  const [isReactionPickerOpen, setIsReactionPickerOpen] = useState(false);
  const [reactionPickerPage, setReactionPickerPage] = useState(1);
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

        <section className="post-main-panel" aria-label="게시글 요약과 반응">
          <header className="post-detail-header">
            <h1 id="post-detail-title">{post.title}</h1>
            <span>작성자 : {post.author ?? "community"}</span>
            <p>
              조회수 {(post.viewCount ?? 0).toLocaleString("ko-KR")} · 댓글 {post.commentCount} ·
              반응 {post.reactionCount}
            </p>
          </header>

          <section className="post-detail-section">
            <h2>AI 요약 본문</h2>
            <p>아직 미구현된 기능입니다.</p>
          </section>

          <section className="post-detail-section post-main-reaction-section" aria-labelledby="post-reaction-title">
            <div className="post-section-title-row">
              <h2 id="post-reaction-title">게시글 반응</h2>
              <ReactionPickerButton
                count={post.reactionCount}
                isActive={false}
                isOpen={isReactionPickerOpen}
                page={reactionPickerPage}
                targetId={post.id}
                triggerClassName="post-add-reaction-button"
                triggerLabel="+ 반응"
                onPageChange={setReactionPickerPage}
                onSelect={(_, resource) => {
                  onAddReaction(resource);
                  setIsReactionPickerOpen(false);
                }}
                onToggle={() => setIsReactionPickerOpen((current) => !current)}
              />
            </div>
            <PostReactionList
              className="post-reaction-list post-slack-reactions"
              items={post.reactions}
              myReactionIdsByEmoji={myReactionIdsByEmoji}
              onToggleReaction={onToggleReaction}
            />
          </section>
        </section>
      </div>
    </section>
  );
}
