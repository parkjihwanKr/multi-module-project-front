import SettlementPolicyNotice, { useSettlementPolicy } from "../../settlements/components/SettlementPolicyNotice";
import { CONTENT_TEXT_GUIDELINES } from "../../../constants/contentTextPolicy";
import SiteLayout from "../../../components/SiteLayout";
import CautionModal from "../../../common/CautionModal";
import MemeEmojiCreateHeader from "../components/MemeEmojiCreateHeader";
import MemeEmojiRequestSection from "../components/MemeEmojiRequestSection";
import EmojiListSection from "../components/EmojiListSection";
import MemeListSection from "../components/MemeListSection";
import { useMemeEmojiCreatePage } from "../hooks/useMemeEmojiCreatePage";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";
import type { MemeEmojiGuideType } from "../types";

const guideContent: Record<MemeEmojiGuideType, { title: string; items: string[] }> = {
  main: { title: "주의사항", items: [...CONTENT_TEXT_GUIDELINES, "원하는 밈과 이모지를 각각 선택해 주세요.", "밈모지 요청에서는 하나의 밈과 하나의 이모지만 선택할 수 있습니다.", "요청 사항에는 상황, 말투, 사용 맥락을 적어주세요.", "비속어, 혐오 표현, 개인정보는 제외해 주세요."] },
  message: { title: "요청 사항 주의사항", items: [...CONTENT_TEXT_GUIDELINES, "최종 제작자가 이해할 수 있도록 문구, 감정, 사용 맥락을 구체적으로 적어주세요.", "개인정보나 타인 비방 표현은 포함하지 말아주세요.", "선택한 밈과 이모지를 바탕으로 원하는 표현을 직접 작성해 주세요."] },
};

export default function MemeEmojiCreatePage() {
  const policyAgreement = useSettlementPolicy();
  const { canCreateEmoji } = useMemeEmojiPermissions();
  const {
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
  } = useMemeEmojiCreatePage();

  return (
    <SiteLayout>
      <section className="meme-emoji-maker" aria-labelledby="meme-emoji-maker-title">
        <MemeEmojiCreateHeader canCreateEmoji={canCreateEmoji} onOpenGuideline={() => setActiveGuide("main")} />

        <div className="meme-emoji-layout">
          <MemeListSection
            items={visibleMemeItems}
            selectedId={selectedMemeId}
            totalItemCount={memeItems.length}
            filteredItemCount={filteredMemeItems.length}
            currentPage={memePage}
            searchText={memeSearchText}
            totalPages={memeTotalPages}
            canCreateEmoji={canCreateEmoji}
            onPageChange={setMemePage}
            onSearchTextChange={setMemeSearchText}
            onSelect={setSelectedMemeId}
          />

          <MemeEmojiRequestSection
            message={message}
            selectedEmojiLabel={selectedEmoji?.label ?? ""}
            selectedMemeLabel={selectedMeme?.label ?? ""}
            onMessageChange={setMessage}
            onOpenGuide={setActiveGuide}
            policyNotice={<SettlementPolicyNotice agreement={policyAgreement} />}
            onSubmit={() => { void requestMemeEmoji(policyAgreement.save); }}
            submitting={isMemeEmojiSubmitting}
          />

          <EmojiListSection
            items={visibleEmojiItems}
            selectedId={selectedEmojiId}
            totalItemCount={emojiItems.length}
            filteredItemCount={filteredEmojiItems.length}
            currentPage={emojiPage}
            searchText={emojiSearchText}
            totalPages={emojiTotalPages}
            onPageChange={setEmojiPage}
            onSearchTextChange={setEmojiSearchText}
            onSelect={setSelectedEmojiId}
          />
        </div>
      </section>

      {activeGuide ? <CautionModal title={guideContent[activeGuide].title} items={guideContent[activeGuide].items} onClose={() => setActiveGuide(null)} /> : null}
    </SiteLayout>
  );
}
