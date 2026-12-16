import { allPosts, PostsPageView, type PostCardItem } from "./PostsPage";

export const userPosts: PostCardItem[] = [
  { id: "my-first-post", title: "첫 번째 밈모지 기록", imageKey: "MY-01", commentCount: 3, reactionCount: 16, author: "me", viewCount: 64 },
  { id: "my-office-post", title: "오피스 밈모지 사용기", imageKey: "MY-02", commentCount: 5, reactionCount: 22, author: "me", viewCount: 91 },
  { id: "my-review-post", title: "구매 후기 모음", imageKey: "MY-03", commentCount: 2, reactionCount: 11, author: "me", viewCount: 47 },
  { id: "my-emoji-post", title: "자주 쓰는 이모지 팁", imageKey: "MY-04", commentCount: 7, reactionCount: 29, author: "me", viewCount: 118 },
  { id: "my-favorite-post", title: "즐겨찾는 상품 세트", imageKey: "MY-05", commentCount: 4, reactionCount: 18, author: "me", viewCount: 72 },
  { id: "my-event-post", title: "이벤트 참여 기록", imageKey: "MY-06", commentCount: 1, reactionCount: 9, author: "me", viewCount: 33 },
  { id: "my-guide-post", title: "나만의 사용 가이드", imageKey: "MY-07", commentCount: 6, reactionCount: 25, author: "me", viewCount: 105 },
  { id: "my-collection-post", title: "커스텀 컬렉션", imageKey: "MY-08", commentCount: 8, reactionCount: 33, author: "me", viewCount: 129 },
  { id: "my-daily-post", title: "데일리 밈 정리", imageKey: "MY-09", commentCount: 3, reactionCount: 14, author: "me", viewCount: 52 },
  { id: "my-shopping-post", title: "쇼핑 리스트 메모", imageKey: "MY-10", commentCount: 2, reactionCount: 12, author: "me", viewCount: 41 },
];

export default function PostUserListPage() {
  return <PostsPageView title="내 게시글" posts={userPosts.length ? userPosts : allPosts} activeView="mine" />;
}
