import { useEffect, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import FinalImageSubmitLayout from "../../../components/FinalImageSubmitLayout";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import { ProductFileUploadFields } from "../../products/components/ProductFormShared";
import { presignUploads, uploadPresignedFile } from "../../files/api/presignUploads";
import { useAuth } from "../../auth/hooks/useAuth";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { normalizePromotionStatus } from "../../../constants/status";
import { getPromotion, type PromotionDetail } from "../api/getPromotion";

const PROMOTION_IMAGE_MAX_WIDTH = 1180;
const PROMOTION_IMAGE_MAX_HEIGHT = 430;

export default function PromotionFinalImageSubmitPage() {
  const { id = "" } = useParams();
  const { authStatus, authorize, claims, user } = useAuth();
  const [promotions, setPromotions] = useState<PromotionDetail[]>([]);
  const [selectedId, setSelectedId] = useState(id);
  const [imageNames, setImageNames] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [mobileImageFiles, setMobileImageFiles] = useState<File[]>([]);
  const [mobileImageNames, setMobileImageNames] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const promotion = useMemo(() => promotions.find((item) => item.id === selectedId) ?? null, [promotions, selectedId]);
  const hasIllustratorPermission = hasIllustratorRole(user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role);

  useEffect(() => {
    let active = true;
    void authorize(async () => id ? [await getPromotion(id)] : [])
      .then((items) => {
        if (!active) return;
        const finalPendingPromotions = items.filter((item) => normalizePromotionStatus(item.status) === "FINALS_PENDING");
        setPromotions(finalPendingPromotions);
        setSelectedId((current) => finalPendingPromotions.some((item) => item.id === current)
          ? current : finalPendingPromotions[0]?.id ?? "");
      })
      .catch(() => { if (active) { setPromotions([]); setSelectedId(""); } })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [authorize, id]);

  const targetName = useMemo(() => promotion?.targetName ?? promotion?.targetId ?? "선택 전", [promotion]);
  if (authStatus !== "checking" && !hasIllustratorPermission) return <Navigate to="/403" replace />;

  const handleImageFilesChange = (files: File[], mobile = false) => {
    const updateFiles = mobile ? setMobileImageFiles : setImageFiles;
    const updateNames = mobile ? setMobileImageNames : setImageNames;
    void validatePromotionImages(files, mobile)
      .then(() => {
        updateFiles(files);
        updateNames(files.map((file) => file.name).join(", "));
      })
      .catch((error: unknown) => {
        updateFiles([]);
        updateNames("");
        showStandardResponseError({ code: "VALID-ERROR", message: error instanceof Error ? error.message : "이미지 크기를 확인할 수 없습니다.", status: 400 });
      });
  };

  const submit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!promotion || imageFiles.length !== 1 || mobileImageFiles.length !== 1) {
      showStandardResponseError({ code: "VALID-ERROR", message: "페이지용·모바일용 최종안 이미지를 각각 1개 선택해 주세요.", status: 400 });
      return;
    }
    setIsSubmitting(true);
    try {
      await authorize(async (accessToken) => {
        const files = [imageFiles[0], mobileImageFiles[0]];
        const clientFileId = crypto.randomUUID();
        const mobileClientFileId = crypto.randomUUID();
        const uploads = await presignUploads(accessToken, {
          workflowType: "PROMOTION_SUBMIT_FINAL_IMAGE",
          workflowPayload: JSON.stringify({ promotionId: promotion.id, promotionImageClientFileId: clientFileId, mobilePromotionImageClientFileId: mobileClientFileId }),
          files: files.map((file, index) => ({ clientFileId: index === 0 ? clientFileId : mobileClientFileId, filename: file.name, mimeType: file.type || "image/png", size: file.size, type: "promotion-image" })),
        });
        if (uploads.length !== 2) throw new Error("최종 이미지 업로드 URL을 생성하지 못했습니다.");
        await Promise.all(files.map((file, index) => uploadPresignedFile(file, uploads[index])));
      });
      showStandardResponseSuccess("최종 이미지가 제출되었습니다. 요청자 최종 승인을 기다립니다.");
      setImageFiles([]);
      setImageNames("");
      setMobileImageFiles([]);
      setMobileImageNames("");
    } catch (error) {
      showStandardResponseError({ code: null, message: error instanceof Error ? error.message : "최종 이미지 제출에 실패했습니다.", status: 500 });
    } finally {
      setIsSubmitting(false);
    }
  };

  return <FinalImageSubmitLayout
    breadcrumb="프로모션 > 최종 이미지 제출"
    title="프로모션 최종 이미지 제출"
    isLoading={isLoading}
    isSubmitting={isSubmitting}
    hasTarget={Boolean(promotion)}
    imageCount={imageFiles.length + mobileImageFiles.length}
    targetSummary={targetName}
    descriptionSummary={promotion?.description ?? "-"}
    onSubmit={submit}
    targetSelection={isLoading ? <p className="promotion-form-message" role="status">제출 대상을 불러오는 중입니다.</p> : promotions.length ? <label className="promotion-create-field"><span>최종 이미지 제출 대상 <b>*</b></span><select required value={selectedId} onChange={(event) => setSelectedId(event.target.value)}><option value="">프로모션을 선택하세요</option>{promotions.map((item) => <option key={item.id} value={item.id}>{item.targetName ?? item.targetId} · {item.title}</option>)}</select></label> : <p className="promotion-create-help">현재 최종 이미지를 제출할 수 있는 프로모션이 없습니다.</p>}
    imageSelection={<>
      {[
        { mobile: false, names: imageNames, label: "페이지용 최종 이미지 (1개)", width: PROMOTION_IMAGE_MAX_WIDTH, height: PROMOTION_IMAGE_MAX_HEIGHT },
        { mobile: true, names: mobileImageNames, label: "모바일용 최종 이미지 (1개)", width: 520, height: 520 },
      ].map((image) => <div key={image.label}>
        <ProductFileUploadFields
          certificateKeys="" imageKeys={image.names} thumbnailProductImageKey=""
          onCertificateKeysChange={() => undefined} onImageKeysChange={() => undefined}
          onImageFilesChange={(files) => handleImageFilesChange(files, image.mobile)}
          onThumbnailProductImageKeyChange={() => undefined}
          showCoverImage={false} showCertificates={false} imageLabel={image.label}
        />
        <p className="promotion-create-help">
          PNG, JPG, WEBP 파일 1개 · 최대 {image.width} × {image.height}px
          {image.mobile ? " · 화면 너비 520px 이하에서 표시됩니다." : ""}
        </p>
      </div>)}
    </>}

  />;
}

function hasIllustratorRole(...roles: unknown[]) {
  const illustratorRoles = new Set(["ILLUSTRATOR", "ROLE_ILLUSTRATOR"]);
  return roles.some((role) => illustratorRoles.has(String(role ?? "").trim().toUpperCase()));
}

async function validatePromotionImages(files: File[], mobile = false): Promise<void> {
  if (files.length !== 1) throw new Error("프로모션 최종 이미지는 1개만 제출할 수 있습니다.");
  const file = files[0];
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error("PNG, JPG, WEBP 이미지만 제출할 수 있습니다.");
  const dimensions = await readImageDimensions(file);
  const maxWidth = mobile ? 520 : PROMOTION_IMAGE_MAX_WIDTH;
  const maxHeight = mobile ? 520 : PROMOTION_IMAGE_MAX_HEIGHT;
  if (dimensions.width > maxWidth || dimensions.height > maxHeight) {
    throw new Error(`이미지는 ${maxWidth} × ${maxHeight}px 이하여야 합니다.`);
  }
}

function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => { URL.revokeObjectURL(url); resolve({ width: image.naturalWidth, height: image.naturalHeight }); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("이미지 파일을 읽을 수 없습니다.")); };
    image.src = url;
  });
}
