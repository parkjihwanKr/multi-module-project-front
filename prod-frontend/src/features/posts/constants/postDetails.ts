import type { PostCardItem } from "../pages/PostsPage";
import { ownedReactionResources } from "../../../components/comment-thread/constants";
import { allPosts } from "../pages/PostsPage";
import { userPosts } from "../pages/PostUserListPage";
import type { CommentPage, PostComment, PostDetail, PostReaction, PostReply } from "../types";

const POST_IMAGE_COUNT = 10;
const CREATE_TEST_BODY =
  "게시글 목록 최상단에 고정된 테스트 글입니다. 이미지, 본문, 게시글 반응, 댓글과 대댓글을 함께 확인할 수 있습니다. ".repeat(8);

function createPostImages(key: string, count = POST_IMAGE_COUNT) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${key.toLowerCase()}-${index + 1}`,
    label: `${key}-${index + 1}`,
    caption: `게시글 이미지 ${index + 1}번째 샘플입니다.`,
  }));
}

const topPostDetails: Record<string, Omit<PostDetail, keyof PostCardItem>> = {
  "create-test-v1": {
    body: CREATE_TEST_BODY,
    images: createPostImages("IDEAS"),
    reactions: [
      ...ownedReactionResources.map((resource, index) => ({
        label: resource.label,
        emoji: resource.symbol,
        image: resource.image,
        resourceId: resource.id,
        resourceType: resource.type,
        count: index + 1,
      })),
      { label: "좋아요", emoji: "👍", count: 18 },
      { label: "웃겨요", emoji: "😄", count: 11 },
      { label: "유용해요", emoji: "💡", count: 9 },
      { label: "축하", emoji: "🎉", count: 7 },
      { label: "불", emoji: "🔥", count: 6 },
      { label: "별", emoji: "⭐", count: 5 },
      { label: "박수", emoji: "👏", count: 4 },
      { label: "체크", emoji: "✅", count: 4 },
      { label: "하트", emoji: "❤️", count: 3 },
      { label: "눈", emoji: "👀", count: 3 },
      { label: "아이디어", emoji: "💡", count: 2 },
    ],
    comments: [
      {
        id: "comment-1",
        author: "meme_user",
        body: "댓글과 반응이 한 화면에 보여서 목록에서 들어온 뒤 흐름을 보기 좋아요.",
        reactionCount: 6,
        replyCount: 2,
        replies: [
          { id: "reply-1", author: "meme_admin", body: "대댓글 영역도 함께 확인할 수 있도록 샘플을 넣어두었습니다.", reactionCount: 3 },
          { id: "reply-2", author: "creator_jin", body: "이미지 페이지네이션도 같이 확인하기 좋습니다.", reactionCount: 2 },
        ],
      },
      {
        id: "comment-2",
        author: "shopper_22",
        body: "게시글 리액션과 댓글 리액션을 분리해서 보기 좋습니다.",
        reactionCount: 4,
        replyCount: 1,
        replies: [{ id: "reply-3", author: "notice_bot", body: "추후 실제 API 데이터와 연결할 수 있는 형태입니다.", reactionCount: 1 }],
      },
      {
        id: "create-test-v1-mock-comment",
        author: "mock_reviewer",
        body: "게시글 생성 테스트 v1 흐름을 확인하기 위한 mock 댓글입니다.",
        reactionCount: 1,
        replyCount: 1,
        replies: [{ id: "create-test-v1-mock-reply", author: "mock_reply_user", body: "mock 답글도 한 단계만 노출되도록 넣었습니다.", reactionCount: 1 }],
      },
    ],
  },
  "my-first-post": {
    body: "내 게시글 목록 최상단에 있는 밈모지 기록입니다. 이 글은 이미지가 없는 게시글 상황을 확인할 수 있도록 구성했습니다.",
    images: [],
    reactions: [
      { label: "좋아요", emoji: "👍", count: 8 },
      { label: "공감해요", emoji: "🥹", count: 5 },
      { label: "저장", emoji: "⭐", count: 3 },
    ],
    comments: [
      {
        id: "my-comment-1",
        author: "friend_meme",
        body: "이 밈모지 조합은 상품 후기에도 잘 어울릴 것 같아요.",
        reactionCount: 4,
        replyCount: 1,
        replies: [{ id: "my-reply-1", author: "me", body: "다음 요청 때 후기 톤으로도 만들어보려고요.", reactionCount: 1 }],
      },
      {
        id: "my-comment-2",
        author: "emoji_lab",
        body: "요청 문구가 구체적이라 초안 생성 결과가 꽤 안정적일 것 같습니다.",
        reactionCount: 2,
        replyCount: 0,
        replies: [],
      },
      {
        id: "my-first-post-mock-comment",
        author: "mock_friend",
        body: "첫 번째 밈모지 기록 화면 확인용 mock 댓글입니다.",
        reactionCount: 1,
        replyCount: 1,
        replies: [{ id: "my-first-post-mock-reply", author: "me", body: "mock 답글도 같이 확인할 수 있게 추가했습니다.", reactionCount: 1 }],
      },
    ],
  },
};

function buildFallbackDetail(post: PostCardItem): PostDetail {
  return {
    ...post,
    body: "선택한 게시글의 상세 내용을 보여주는 임시 화면입니다. 실제 게시글 API가 연결되면 본문, 이미지, 댓글, 대댓글, 반응 데이터가 이 영역에 표시됩니다.",
    images: createPostImages(post.imageKey, Math.min(POST_IMAGE_COUNT, Math.max(1, post.commentCount))),
    reactions: [
      { label: "좋아요", emoji: "👍", count: Math.max(1, Math.floor(post.reactionCount * 0.5)) },
      { label: "웃겨요", emoji: "😄", count: Math.max(1, Math.floor(post.reactionCount * 0.3)) },
      { label: "유용해요", emoji: "💡", count: Math.max(1, Math.floor(post.reactionCount * 0.2)) },
    ],
    comments: [
      {
        id: `${post.id}-comment-1`,
        author: "community_user",
        body: "이 게시글에 대한 첫 번째 댓글입니다.",
        reactionCount: 2,
        replyCount: 1,
        replies: [{ id: `${post.id}-reply-1`, author: post.author ?? "author", body: "댓글에 대한 대댓글 샘플입니다.", reactionCount: 1 }],
      },
    ],
  };
}

export function getPostDetail(postId?: string): PostDetail | null {
  const post = [...allPosts, ...userPosts].find((item) => item.id === postId);

  if (!post) {
    return null;
  }

  const detail = topPostDetails[post.id];
  return detail ? { ...post, ...detail } : buildFallbackDetail(post);
}

export async function getPostCommentPage(postId: string, page = 0, pageSize = 20): Promise<CommentPage<PostComment>> {
  const detail = getPostDetail(postId);
  const comments = detail?.comments ?? [];
  const startIndex = page * pageSize;

  return {
    items: comments.slice(startIndex, startIndex + pageSize),
    page,
    hasNext: startIndex + pageSize < comments.length,
  };
}

export async function getPostReplyPage(commentId: string, page = 0, pageSize = 20): Promise<CommentPage<PostReply>> {
  const detail = [...allPosts, ...userPosts]
    .map((post) => getPostDetail(post.id))
    .find((item): item is PostDetail => Boolean(item?.comments.some((comment) => comment.id === commentId)));
  const comment = detail?.comments.find((item) => item.id === commentId);
  const replies = comment?.replies ?? [];
  const startIndex = page * pageSize;

  return {
    items: replies.slice(startIndex, startIndex + pageSize),
    page,
    hasNext: startIndex + pageSize < replies.length,
  };
}

export async function getPostTargetReactions(targetId: string): Promise<PostReaction[]> {
  const detail = [...allPosts, ...userPosts]
    .map((post) => getPostDetail(post.id))
    .find((item): item is PostDetail =>
      Boolean(
        item?.comments.some(
          (comment) => comment.id === targetId || comment.replies.some((reply) => reply.id === targetId),
        ),
      ),
    );
  const comment = detail?.comments.find((item) => item.id === targetId);
  const reply = detail?.comments.flatMap((item) => item.replies).find((item) => item.id === targetId);
  const count = comment?.reactionCount ?? reply?.reactionCount ?? 1;

  return [
    { label: "좋아요", emoji: "👍", count },
    { label: "공감", emoji: "🥹", count: Math.max(1, Math.floor(count / 2)) },
  ];
}
