import SiteLayout from "../../../components/SiteLayout";
import MemeEmojiCreateHeader from "../components/MemeEmojiCreateHeader";
import MemeEmojiGuidelineModal from "../components/MemeEmojiGuidelineModal";
import MemeEmojiRequestSection from "../components/MemeEmojiRequestSection";
import { EmojiListSection, MemeListSection } from "../components/MemeEmojiResourcePanel";
import MemeRequestModal from "../components/MemeRequestModal";
import { useMemeEmojiCreatePage } from "../hooks/useMemeEmojiCreatePage";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";

export default function MemeEmojiCreatePage() {
  const { canCreateEmoji } = useMemeEmojiPermissions();
  const {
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
            requestStatus={memeRequestStatus}
            canCreateEmoji={canCreateEmoji}
            onPageChange={setMemePage}
            onRequestMeme={openMemeRequestModal}
            onSearchTextChange={setMemeSearchText}
            onSelect={setSelectedMemeId}
          />

          <MemeEmojiRequestSection
            draftPrompt={draftPrompt}
            message={message}
            requestButtonLabel={selectedEmoji ? `${selectedEmoji.symbol} 밈모지 요청` : "이모지 요청"}
            requestStatus={requestStatus}
            onDraftPromptChange={setDraftPrompt}
            onGenerateDraft={generateDraft}
            onMessageChange={setMessage}
            onOpenGuide={setActiveGuide}
            onSubmit={() => void submitMemeEmojiRequest()}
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

      {activeGuide ? <MemeEmojiGuidelineModal guide={activeGuide} onClose={() => setActiveGuide(null)} /> : null}
      {isMemeRequestOpen ? (
        <MemeRequestModal
          title={memeRequestTitle}
          reason={memeRequestReason}
          status={memeRequestStatus}
          onClose={() => setIsMemeRequestOpen(false)}
          onReasonChange={setMemeRequestReason}
          onSubmit={() => void requestMeme()}
          onTitleChange={setMemeRequestTitle}
        />
      ) : null}
    </SiteLayout>
  );
}
