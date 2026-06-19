export default function CommentOwnerMenu({
  isOpen,
  onToggle,
  targetId,
}: {
  isOpen: boolean;
  onToggle: (targetId: string | null) => void;
  targetId: string;
}) {
  return (
    <div className="comment-owner-menu">
      <button className="comment-more-button" type="button" aria-label="댓글 메뉴" onClick={() => onToggle(isOpen ? null : targetId)}>
        ⋮
      </button>
      {isOpen ? (
        <div className="comment-owner-dropdown" role="menu">
          <button type="button" role="menuitem">댓글 수정</button>
          <button type="button" role="menuitem">댓글 삭제</button>
        </div>
      ) : null}
    </div>
  );
}
