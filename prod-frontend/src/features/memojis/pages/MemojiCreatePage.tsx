import { useEffect, useState } from "react";
import BrandLogo from "../../../components/BrandLogo";
import HeaderModal from "../../../components/header/HeaderModal";
import SiteLayout from "../../../components/SiteLayout";
import { getEmojiList } from "../api/getEmojiList";
import { getMemeList } from "../api/getMemeList";
import { requestMememoji } from "../api/requestMememoji";
import type { EmojiItem, MemeItem } from "../types";

const guidelines = [
  "원하는 밈 문구와 이모지를 각각 선택하세요.",
  "요청 사항에는 상황, 말투, 사용 맥락을 적어주세요.",
  "비속어, 혐오 표현, 개인정보는 제외해주세요.",
];

export default function MemojiCreatePage() {
  const [memeItems, setMemeItems] = useState<MemeItem[]>([]);
  const [emojiItems, setEmojiItems] = useState<EmojiItem[]>([]);
  const [selectedMemeId, setSelectedMemeId] = useState("");
  const [selectedEmojiId, setSelectedEmojiId] = useState("");
  const [message, setMessage] = useState("해당 이모티콘 밈에 신덕한 밈 추가 요청 합니다!");
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [requestStatus, setRequestStatus] = useState("");

  useEffect(() => {
    const loadMememojiResources = async () => {
      const [memeList, emojiList] = await Promise.all([getMemeList(), getEmojiList()]);
      setMemeItems(memeList);
      setEmojiItems(emojiList);
      setSelectedMemeId((current) => current || memeList[0]?.id || "");
      setSelectedEmojiId((current) => current || emojiList[0]?.id || "");
    };

    void loadMememojiResources();
  }, []);

  const selectedEmoji = emojiItems.find((emoji) => emoji.id === selectedEmojiId);

  const submitMememojiRequest = async () => {
    if (!selectedMemeId || !selectedEmojiId || !message.trim()) {
      setRequestStatus("밈, 이모지, 요청 사항을 모두 입력해주세요.");
      return;
    }

    await requestMememoji({
      memeId: selectedMemeId,
      emojiId: selectedEmojiId,
      message: message.trim(),
    });
    setRequestStatus("밈모지 요청이 접수되었습니다.");
  };

  return (
    <SiteLayout>
      <section className="mememoji-maker" aria-labelledby="mememoji-maker-title">
        <div className="mememoji-title-row">
          <h1 id="mememoji-maker-title">커스텀 밈모지 생성</h1>
          <button
            className="mememoji-guideline-button"
            type="button"
            aria-label="주의사항 보기"
            onClick={() => setIsGuidelineOpen(true)}
          >
            !
          </button>
        </div>

        <div className="mememoji-layout">
          <aside className="mememoji-panel mememoji-list-panel" aria-labelledby="meme-list-title">
            <h2 id="meme-list-title">밈 리스트</h2>
            <ul className="mememoji-list">
              {memeItems.map((item) => (
                <li className={item.id === selectedMemeId ? "is-selected" : ""} key={item.id}>
                  <button type="button" onClick={() => setSelectedMemeId(item.id)}>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <section className="mememoji-center" aria-label="밈모지 요청">
            <BrandLogo />
            <strong>요청 사항</strong>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              aria-label="밈모지 요청 사항"
              rows={6}
            />
          </section>

          <aside className="mememoji-panel mememoji-emoji-panel" aria-labelledby="emoji-list-title">
            <h2 id="emoji-list-title">이모지 리스트</h2>
            <ul className="mememoji-emoji-list">
              {emojiItems.map((emoji) => (
                <li className={emoji.id === selectedEmojiId ? "is-selected" : ""} key={emoji.id}>
                  <button type="button" onClick={() => setSelectedEmojiId(emoji.id)}>
                    <span>{emoji.symbol}</span>
                    {emoji.label}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <button className="mememoji-request-button" type="button" onClick={() => void submitMememojiRequest()}>
          {selectedEmoji ? `${selectedEmoji.symbol} 이모지 요청` : "이모지 요청"}
        </button>
        {requestStatus ? (
          <p className="mememoji-request-status" role="status">
            {requestStatus}
          </p>
        ) : null}
      </section>

      {isGuidelineOpen ? (
        <HeaderModal labelledBy="mememoji-guideline-title" onClose={() => setIsGuidelineOpen(false)}>
          <header className="header-modal-header">
            <h2 id="mememoji-guideline-title">주의사항</h2>
            <button type="button" aria-label="주의사항 닫기" onClick={() => setIsGuidelineOpen(false)}>
              ×
            </button>
          </header>
          <ul className="alarm-list">
            {guidelines.map((guideline) => (
              <li key={guideline}>
                <strong>{guideline}</strong>
              </li>
            ))}
          </ul>
        </HeaderModal>
      ) : null}
    </SiteLayout>
  );
}
