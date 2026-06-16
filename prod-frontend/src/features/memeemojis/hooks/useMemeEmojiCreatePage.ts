import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getEmojiList } from "../../emojis/api/getEmojiList";
import { getMemeList } from "../../memes/api/getMemeList";
import { requestMeme as submitMemeRequest } from "../api/requestMeme";
import { requestMemeEmoji } from "../api/requestMemeEmoji";
import { MEME_EMOJI_ITEMS_PER_PAGE } from "../constants/memeEmojiPage";
import type { EmojiItem, MemeEmojiGuideType, MemeItem } from "../types";

const DEFAULT_MESSAGE = "해당 이모지 표정 안에 원하는 밈 문구와 요청 사항을 입력합니다.";
const DEFAULT_DRAFT_PROMPT = "상품 후기에서 재치 있게 사용할 수 있는 밈모지";

function matchesQuery(label: string, query: string) {
  return label.toLowerCase().includes(query.trim().toLowerCase());
}

export function useMemeEmojiCreatePage() {
  const [searchParams] = useSearchParams();
  const requestedEmojiId = searchParams.get("emojiId") ?? "";
  const [memeItems, setMemeItems] = useState<MemeItem[]>([]);
  const [emojiItems, setEmojiItems] = useState<EmojiItem[]>([]);
  const [selectedMemeId, setSelectedMemeId] = useState("");
  const [selectedEmojiId, setSelectedEmojiId] = useState("");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [draftPrompt, setDraftPrompt] = useState("");
  const [activeGuide, setActiveGuide] = useState<MemeEmojiGuideType | null>(null);
  const [requestStatus, setRequestStatus] = useState("");
  const [memeRequestStatus, setMemeRequestStatus] = useState("");
  const [isMemeRequestOpen, setIsMemeRequestOpen] = useState(false);
  const [memeRequestTitle, setMemeRequestTitle] = useState("");
  const [memeRequestReason, setMemeRequestReason] = useState("");
  const [memePage, setMemePage] = useState(1);
  const [emojiPage, setEmojiPage] = useState(1);
  const [memeSearchText, setMemeSearchText] = useState("");
  const [emojiSearchText, setEmojiSearchText] = useState("");

  useEffect(() => {
    const loadMemeEmojiResources = async () => {
      const [memeList, emojiList] = await Promise.all([getMemeList(), getEmojiList()]);

      setMemeItems(memeList);
      setEmojiItems(emojiList);
      setSelectedMemeId((current) => current || memeList[0]?.id || "");
      setSelectedEmojiId((current) => emojiList.find((emoji) => emoji.id === requestedEmojiId)?.id || current || emojiList[0]?.id || "");
    };

    void loadMemeEmojiResources();
  }, [requestedEmojiId]);

  const filteredMemeItems = useMemo(
    () => memeItems.filter((item) => matchesQuery(item.label, memeSearchText)),
    [memeItems, memeSearchText],
  );
  const filteredEmojiItems = useMemo(
    () => emojiItems.filter((item) => matchesQuery(`${item.symbol} ${item.label}`, emojiSearchText)),
    [emojiItems, emojiSearchText],
  );

  const memeTotalPages = Math.max(1, Math.ceil(filteredMemeItems.length / MEME_EMOJI_ITEMS_PER_PAGE));
  const emojiTotalPages = Math.max(1, Math.ceil(filteredEmojiItems.length / MEME_EMOJI_ITEMS_PER_PAGE));

  const visibleMemeItems = filteredMemeItems.slice(
    (memePage - 1) * MEME_EMOJI_ITEMS_PER_PAGE,
    memePage * MEME_EMOJI_ITEMS_PER_PAGE,
  );

  const visibleEmojiItems = filteredEmojiItems.slice(
    (emojiPage - 1) * MEME_EMOJI_ITEMS_PER_PAGE,
    emojiPage * MEME_EMOJI_ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setMemePage(1);
  }, [memeSearchText]);

  useEffect(() => {
    setEmojiPage(1);
  }, [emojiSearchText]);

  useEffect(() => {
    setMemePage((current) => Math.min(current, memeTotalPages));
  }, [memeTotalPages]);

  useEffect(() => {
    setEmojiPage((current) => Math.min(current, emojiTotalPages));
  }, [emojiTotalPages]);

  useEffect(() => {
    if (!selectedEmojiId) return;

    const selectedIndex = filteredEmojiItems.findIndex((emoji) => emoji.id === selectedEmojiId);
    if (selectedIndex >= 0) {
      setEmojiPage(Math.floor(selectedIndex / MEME_EMOJI_ITEMS_PER_PAGE) + 1);
    }
  }, [filteredEmojiItems, selectedEmojiId]);

  const selectedEmoji = emojiItems.find((emoji) => emoji.id === selectedEmojiId);
  const selectedMeme = memeItems.find((meme) => meme.id === selectedMemeId);

  const generateDraft = () => {
    const basePrompt = draftPrompt.trim() || DEFAULT_DRAFT_PROMPT;
    const draft = `${selectedMeme?.label ?? "선택한 밈"} 분위기에 ${selectedEmoji?.label ?? "선택한 이모지"} 감정을 섞어, "${basePrompt}" 느낌으로 짧고 선명한 밈모지 초안을 만들어 주세요.`;

    setDraftPrompt(draft);
    setMessage(draft);
  };

  const openMemeRequestModal = () => {
    setMemeRequestTitle((current) => current || memeSearchText.trim());
    setMemeRequestStatus("");
    setIsMemeRequestOpen(true);
  };

  const requestMeme = async () => {
    const title = memeRequestTitle.trim();

    if (!title) {
      setMemeRequestStatus("요청할 밈 이름을 입력해 주세요.");
      return;
    }

    await submitMemeRequest({
      title,
      reason: memeRequestReason.trim(),
    });

    setMemeRequestStatus(`"${title}" 밈 요청이 접수되었습니다.`);
  };

  const submitMemeEmojiRequest = async () => {
    if (!selectedMemeId || !selectedEmojiId || !message.trim()) {
      setRequestStatus("밈, 이모지, 요청 사항을 모두 입력해 주세요.");
      return;
    }

    await requestMemeEmoji({
      memeId: selectedMemeId,
      emojiId: selectedEmojiId,
      message: message.trim(),
    });

    setRequestStatus("밈모지 요청이 접수되었습니다.");
  };

  return {
    activeGuide,
    draftPrompt,
    emojiItems,
    emojiPage,
    emojiSearchText,
    emojiTotalPages,
    filteredEmojiItems,
    filteredMemeItems,
    generateDraft,
    isMemeRequestOpen,
    memeItems,
    memePage,
    memeRequestReason,
    memeRequestStatus,
    memeRequestTitle,
    memeSearchText,
    memeTotalPages,
    message,
    openMemeRequestModal,
    requestMeme,
    requestStatus,
    selectedEmoji,
    selectedEmojiId,
    selectedMemeId,
    setActiveGuide,
    setDraftPrompt,
    setEmojiPage,
    setEmojiSearchText,
    setIsMemeRequestOpen,
    setMemePage,
    setMemeRequestReason,
    setMemeRequestTitle,
    setMemeSearchText,
    setMessage,
    setSelectedEmojiId,
    setSelectedMemeId,
    submitMemeEmojiRequest,
    visibleEmojiItems,
    visibleMemeItems,
  };
}
