import DomainHubPage from "../../../components/DomainHubPage";
import postHubIcon from "../../../asset/icon/hub/post.svg";
import { domainGuides } from "../../../constants/domainGuides";

const postLinks = [
  { badge: "ALL", title: "전체 게시글", description: "커뮤니티의 모든 게시글을 확인합니다.", path: "/posts/all" },
  { badge: "MY", title: "나의 게시글", description: "내가 작성한 게시글을 모아 확인합니다.", path: "/posts/my" },
  { badge: "NEW", title: "게시글 작성", description: "새로운 게시글을 작성합니다.", path: "/posts/new" },
  { badge: "GUIDE", title: "밈커머스 가이드", description: "게시글과 커뮤니티 이용 방법을 확인합니다.", path: "/posts/memeowhub-guide" },
];

export default function PostHubPage() {
  return <DomainHubPage title="게시글" description="게시글 보기와 작성 메뉴를 선택해 주세요." icon={postHubIcon} guide={{ title: domainGuides.post.title, description: domainGuides.post.description, path: "/posts/guide" }} items={postLinks} />;
}
