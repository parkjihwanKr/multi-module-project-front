import React from "react";
import {useNavigate, useParams} from "react-router-dom";

import {useProductDetails} from "./hooks/useProductDetails";
import {useMeStore} from "../../../../features/devPanel/store/meStore";
import {useImagePager} from "./hooks/useImagePager";

import EditTitle from "./EditTitle";
import EditWarning from "./EditWarning";
import EditForm from "./EditForm";
import ConfirmReplaceModal from "./ComfirmReplaceModal";
import ImageUploadInput from "./ImageUploadInput";

import {useEditForm} from "./hooks/useEditForm";
import {useImageUpload} from "./hooks/useImageUpload";
import {useSubmitEdit} from "./hooks/useSubmitEdit";

import MediaPanel from "./MediaPanel";
import CertificateSection from "./CertificateSection";

export default function ProductEdit() {
  const params = useParams();
  const navigate = useNavigate();

  const finalId = params.id;
  const { data, loading, error } = useProductDetails(finalId);
  const { me, refreshMe } = useMeStore();

  const {
    form, handleChange, initializeForm,
    isOwner, statusText, canSeeCertificates,
  } = useEditForm(data);

  const {
    fileInputRef, previewUrl, onSelectImage,
    confirmOpen, closeConfirm, applyPreview,
    newImageFile,
  } = useImageUpload();

  const {
    handleSubmit, saving, saveError,
  } = useSubmitEdit({
    form, finalId, isOwner, data,
    newImageFile, navigate,
  });

  const { allImages, index, prev, next, indicator } = useImagePager(
      previewUrl ?? data?.coverImageUrl ?? data?.coverImageKey,
      previewUrl ? [] : data?.imageUrls ?? data?.imageKeyList
  );

  React.useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
    if (data) initializeForm();
  }, [me, data]);

  return (
      <section className="relative min-h-screen overflow-y-auto">
        <ImageUploadInput ref={fileInputRef} onSelect={onSelectImage} />

        <EditTitle data={data} loading={loading} />

        <div className="mx-auto max-w-[1920px] px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 이미지 영역 */}
            <div className="lg:col-span-8">
              <MediaPanel
                  height={520}
                  images={allImages}
                  index={index}
                  onPrev={prev}
                  onNext={next}
                  indicator={indicator}
                  loading={loading}
                  alt={data?.name ?? "상품 이미지"}
                  onClick={() => {
                    if (isOwner) fileInputRef.current?.click();
                  }}
              />
            </div>

            {/* 우측 폼 */}
            <div className="lg:col-span-4">
              <EditWarning isOwner={isOwner} loading={loading} saveError={saveError} />
              <EditForm
                  form={form}
                  handleChange={handleChange}
                  handleSubmit={handleSubmit}
                  saving={saving}
                  isOwner={isOwner}
                  statusText={statusText}
              />
            </div>
          </div>

          <CertificateSection
              visible={canSeeCertificates}
              isOwner={isOwner}
              certVisibility={data?.certVisibility}
              urls={data?.certificateUrls ?? []}
          />

          {error && !loading && (
              <div className="mt-8 border bg-red-50 border-red-300 text-red-700 rounded-xl p-4 text-sm">
                상세 정보를 불러오지 못했습니다.
              </div>
          )}
        </div>

        <ConfirmReplaceModal
            open={confirmOpen}
            onCancel={closeConfirm}
            onConfirm={applyPreview}
        />
      </section>
  );
}
