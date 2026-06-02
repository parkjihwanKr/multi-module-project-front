import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";

const customEmojiLinks = [
  {
    title: "커스텀 밈모지 등록하러 가기",
    description: "밈과 이모지를 조합해 새 밈모지를 요청합니다.",
    path: "/meme-emojis/new",
  },
  {
    title: "나의 이모지/밈모지",
    description: "등록한 이모지와 밈모지 목록을 확인합니다.",
    path: "/custom-emojis/my",
  },
  {
    title: "추가 예정",
    description: "새로운 커스텀 기능을 준비 중입니다.",
    path: "/custom-emojis",
  },
  {
    title: "추가 예정",
    description: "다음 업데이트에서 공개됩니다.",
    path: "/custom-emojis",
  },
];

export default function CustomEmojisPage() {
  return (
    <SiteLayout>
      <section className="custom-emojis-page" aria-labelledby="custom-emojis-title">
        <header>
          <h1 id="custom-emojis-title">커스텀 이모지</h1>
          <p>이모지와 밈모지를 관리하고 새 커스텀 리소스를 등록할 수 있습니다.</p>
        </header>
        <div className="custom-emojis-grid">
          {customEmojiLinks.map((item) => (
            <Link className="custom-emoji-card" key={`${item.title}-${item.description}`} to={item.path}>
              <span aria-hidden="true">{item.title === "추가 예정" ? "SOON" : "MEME"}</span>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
