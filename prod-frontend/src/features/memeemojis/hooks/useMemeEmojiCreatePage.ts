import { useEffect, useMemo, useState } from "react";
import { validateContentText } from "../../../utils/contentTextPolicy";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { getEmojiList } from "../../emojis/api/getEmojiList";
import { getMemeList } from "../../memes/api/getMemeList";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import { createMemeEmojiDraft } from "../api/requestMemeEmoji";
import { MEME_EMOJI_ITEMS_PER_PAGE } from "../constants/memeEmojiPage";
import type { EmojiItem, MemeEmojiGuideType, MemeItem } from "../types";

function matchesQuery(label: string, query: string) {
  return label.toLowerCase().includes(query.trim().toLowerCase());
}

export function useMemeEmojiCreatePage() {
  const { authStatus, authorize } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedEmojiId = searchParams.get("emojiId") ?? "";
  const [memeItems, setMemeItems] = useState<MemeItem[]>([]);
  const [emojiItems, setEmojiItems] = useState<EmojiItem[]>([]);
  const [selectedMemeId, setSelectedMemeId] = useState("");
  const [selectedEmojiId, setSelectedEmojiId] = useState("");
  const [message, setMessage] = useState("");
  const [activeGuide, setActiveGuide] = useState<MemeEmojiGuideType | null>(null);
  const [isMemeEmojiSubmitting, setIsMemeEmojiSubmitting] = useState(false);
  const [memePage, setMemePage] = useState(1);
  const [emojiPage, setEmojiPage] = useState(1);
  const [memeSearchText, setMemeSearchText] = useState("");
  const [emojiSearchText, setEmojiSearchText] = useState("");

  useEffect(() => {
    let isActive = true;

    void getMemeList({ allowDerivative: true, allowCommercialUse: true })
      .then((memeList) => {
        if (!isActive) return;
        setMemeItems(memeList);
        setSelectedMemeId((current) => current || memeList[0]?.id || "");
      })
      .catch(() => {
        if (isActive) setMemeItems([]);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      if (authStatus === "guest") {
        setEmojiItems([]);
        setSelectedEmojiId("");
      }
      return;
    }

    let isActive = true;
    void authorize(() => getEmojiList({ isDerivative: true }))
      .then((emojiList) => {
        if (!isActive) return;
        setEmojiItems(emojiList);
        setSelectedEmojiId(
          (current) => emojiList.find((emoji) => emoji.id === requestedEmojiId)?.id
            || current
            || emojiList[0]?.id
            || "",
        );
      })
      .catch(() => {
        if (isActive) setEmojiItems([]);
      });

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, requestedEmojiId]);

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

  const requestMemeEmoji = async (confirmPolicy: () => Promise<boolean>) => {
    const details = message.trim();
    const contentError = validateContentText(message, "밈모지 요청 사항", true);
    if (contentError) {
      showStandardResponseError({ code: "VALID-ERROR", message: contentError, status: 400 });
      return;
    }
    if (!selectedMemeId || !selectedEmojiId) {
      showStandardResponseError({ code: "VALID-ERROR", message: "밈과 이모지를 각각 선택해 주세요.", status: 400 });
      return;
    }
    if (!details) {
      showStandardResponseError({ code: "VALID-ERROR", message: "밈모지 요청 사항을 입력해 주세요.", status: 400 });
      return;
    }

    setIsMemeEmojiSubmitting(true);
    try {
      if (!await confirmPolicy()) return;
      await authorize(() => createMemeEmojiDraft({
        emojiPackId: selectedEmojiId,
        memeId: selectedMemeId,
        description: details,
      }));
      showStandardResponseSuccess("밈모지 요청이 접수되었습니다.");
    } catch {
      showStandardResponseError({
        code: null,
        message: "밈모지 요청을 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        status: 500,
      });
    } finally {
      setIsMemeEmojiSubmitting(false);
    }
  };

  return {
    activeGuide,
    emojiItems,
    emojiPage,
    emojiSearchText,
    emojiTotalPages,
    filteredEmojiItems,
    filteredMemeItems,
    isMemeEmojiSubmitting,
    memeItems,
    memePage,
    memeSearchText,
    memeTotalPages,
    message,
    requestMemeEmoji,
    selectedEmoji,
    selectedMeme,
    selectedEmojiId,
    selectedMemeId,
    setActiveGuide,
    setEmojiPage,
    setEmojiSearchText,
    setMemePage,
    setMemeSearchText,
    setMessage,
    setSelectedEmojiId,
    setSelectedMemeId,
    visibleEmojiItems,
    visibleMemeItems,
  };
}
