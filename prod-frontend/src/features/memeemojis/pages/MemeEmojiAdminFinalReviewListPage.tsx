import MemeEmojiReviewListPage from "./MemeEmojiReviewListPage";

/** 관리자가 밈모지 최종안을 승인하기 위한 전용 목록 페이지다. */
export default function MemeEmojiAdminFinalReviewListPage() {
  return <MemeEmojiReviewListPage stage="final" reviewer="admin" />;
}
