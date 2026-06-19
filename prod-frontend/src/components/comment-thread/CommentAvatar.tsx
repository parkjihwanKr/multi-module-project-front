import { avatarIcons } from "./constants";

export default function CommentAvatar({ author, index }: { author: string; index: number }) {
  return (
    <span className="comment-avatar" aria-hidden="true" title={author}>
      <img src={avatarIcons[index % avatarIcons.length]} alt="" />
    </span>
  );
}
