import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import FinalImageSubmitLayout from "../../../components/FinalImageSubmitLayout";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import { ProductFileUploadFields } from "../../products/components/ProductFormShared";
import { uploadEmojiArchive } from "../../files/api/uploadEmojiArchive";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMemeEmojiSummaryPage, type MemeEmojiSummary } from "../api/getMemeEmojiSummaryPage";
import { useMemeEmojiPermissions } from "../hooks/useMemeEmojiPermissions";

export default function MemeEmojiFinalSubmitPage() {
  const { authorize } = useAuth();
  const { canSubmitMemeEmojiFinal } = useMemeEmojiPermissions();
  const [drafts, setDrafts] = useState<MemeEmojiSummary[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [archiveNames, setArchiveNames] = useState("");
  const [archive, setArchive] = useState<File | null>(null);
  const [coverNames, setCoverNames] = useState("");
  const [cover, setCover] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedDraft = useMemo(() => drafts.find((draft) => draft.id === selectedId), [drafts, selectedId]);

  useEffect(() => {
    let active = true;
    void authorize(() => getMemeEmojiSummaryPage({ size: 10, status: "FINAL_PENDING" }))
      .then((page) => {
        if (!active) return;
        setDrafts(page.items);
        setSelectedId((current) => current || page.items[0]?.id || "");
      })
      .catch(() => { if (active) setDrafts([]); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [authorize]);

  if (!canSubmitMemeEmojiFinal) return <Navigate to="/403" replace />;

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedId || !cover || !archive) {
      showStandardResponseError({ code: "VALID-ERROR", message: "제출할 밈모지, 대표 이미지 1장, ZIP 파일 1개를 선택해 주세요.", status: 400 });
      return;
    }
    setIsSubmitting(true);
    try {
      await authorize((accessToken) => uploadEmojiArchive(
        accessToken, "SUBMIT_MEME_EMOJI_PACK", { memeEmojiId: selectedId }, cover, archive,
      ));
      showStandardResponseSuccess("최종안 업로드가 완료되었습니다. 밈모지 최종 제출이 처리됩니다.");
      setArchive(null);
      setArchiveNames("");
      setCover(null);
      setCoverNames("");
    } catch (error) {
      showStandardResponseError({ code: null, message: error instanceof Error ? error.message : "최종안 제출에 실패했습니다.", status: 500 });
    } finally {
      setIsSubmitting(false);
    }
  };

  return <FinalImageSubmitLayout
    breadcrumb="커스텀 이모지 > 밈모지 최종안 제출"
    title="밈모지 최종안 제출"
    isLoading={isLoading}
    isSubmitting={isSubmitting}
    hasTarget={Boolean(selectedId) && drafts.length > 0}
    imageCount={Number(Boolean(cover)) + Number(Boolean(archive))}
    imageCountLabel="업로드 파일"
    targetSummary={selectedDraft?.name || "선택 전"}
    descriptionSummary={selectedDraft?.description || "-"}
    onSubmit={submit}
    targetSelection={<>{isLoading ? <p className="promotion-form-message" role="status">초안 승인 목록을 불러오는 중입니다.</p> : null}{!isLoading ? <label className="promotion-create-field"><span>초안 승인된 밈모지 <b>*</b></span><select required value={selectedId} onChange={(event) => setSelectedId(event.target.value)}><option value="">밈모지를 선택하세요</option>{drafts.map((draft) => <option key={draft.id} value={draft.id}>{draft.name} · {draft.id}</option>)}</select></label> : null}{!isLoading && !drafts.length ? <p className="promotion-create-help">현재 최종안을 제출할 수 있는 초안 승인 밈모지가 없습니다.</p> : null}</>}
    imageSelection={<><ProductFileUploadFields certificateKeys="" imageKeys={archiveNames}
      thumbnailProductImageKey={coverNames} onCertificateKeysChange={() => undefined}
      onImageKeysChange={setArchiveNames} onImageFilesChange={([file]) => setArchive(file ?? null)}
      onThumbnailProductImageKeyChange={setCoverNames}
      onThumbnailProductImageFilesChange={([file]) => setCover(file ?? null)}
      showCertificates={false} imageArchive imageLabel="밈모지 이미지 ZIP *" coverImageLabel="대표 이미지 *" />
      <p className="promotion-create-help">대표 이미지 1장과 밈모지 이미지 10장이 담긴 ZIP 1개를 제출해 주세요. 이미지 파일은 ZIP의 최상위에 넣어 주세요.</p></>}
  />;
}
