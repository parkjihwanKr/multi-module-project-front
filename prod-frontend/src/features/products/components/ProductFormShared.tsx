import FileUploadBox, { splitCsv } from "../../../components/FileUploadBox";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import {
  PRODUCT_CLOTHING_SIZE_CODES,
  PRODUCT_SHOE_SIZE_CODES,
  type ProductCategoryCode,
  type ProductColorCode,
  type ProductSizeCode,
  type ProductTagCode,
  type ProductTypeCode,
} from "../constants/types";

import { categoryLabels, productTagLabels, PRODUCT_DETAIL_CATEGORY_CODES, PRODUCT_MOOD_TAG_CODES } from "../constants/catalogClassification";

export { categoryLabels } from "../constants/catalogClassification";

export type ProductTypeEditableCode = Exclude<ProductTypeCode, "ALL">;
export type CertVisibilityOption = "PUBLIC" | "PRIVATE";
export type SearchableOption = "TRUE" | "FALSE";

export const categoryOptions: CommerceSelectOption<ProductCategoryCode>[] = PRODUCT_DETAIL_CATEGORY_CODES.map((category) => ({
  label: categoryLabels[category],
  value: category,
}));

// 기존 상품의 대분류나 DIGITAL 값은 수정 화면에서도 그대로 유지할 수 있다.
export function categoryOptionsFor(currentCategory: ProductCategoryCode): CommerceSelectOption<ProductCategoryCode>[] {
  return categoryOptions.some((option) => option.value === currentCategory)
    ? categoryOptions
    : [{ label: categoryLabels[currentCategory], value: currentCategory }, ...categoryOptions];
}

export const typeOptions: CommerceSelectOption<ProductTypeEditableCode>[] = [
  { label: "일반 상품", value: "GENERAL" },
  { label: "이모지 상품", value: "EMOJI" },
];

export const colorOptions: CommerceSelectOption<ProductColorCode>[] = [
  "BLACK",
  "WHITE",
  "GRAY",
  "BEIGE",
  "BROWN",
  "NAVY",
  "BLUE",
  "RED",
  "PINK",
  "GREEN",
  "YELLOW",
  "ORANGE",
  "PURPLE",
].map((color) => ({ label: color, value: color as ProductColorCode }));

export const sizeOptions: CommerceSelectOption<ProductSizeCode>[] = PRODUCT_CLOTHING_SIZE_CODES.map((size) => ({
  label: size,
  value: size,
}));

export const shoeSizeOptions: CommerceSelectOption<ProductSizeCode>[] = PRODUCT_SHOE_SIZE_CODES.map((size) => ({
  label: size,
  value: size,
}));

export const visibilityOptions: CommerceSelectOption<CertVisibilityOption>[] = [
  { label: "인증 자료 공개", value: "PUBLIC" },
  { label: "인증 자료 비공개", value: "PRIVATE" },
];

export const searchableOptions: CommerceSelectOption<SearchableOption>[] = [
  { label: "검색 노출", value: "TRUE" },
  { label: "검색 제외", value: "FALSE" },
];

export function ProductFileUploadFields({
  certificateKeys,
  imageKeys,
  thumbnailProductImageKey = "",
  onCertificateKeysChange,
  onCertificateFilesChange,
  onImageKeysChange,
  onImageFilesChange,
  onThumbnailProductImageKeyChange,
  onThumbnailProductImageFilesChange,
  showCertificate = true,
  showThumbnail = true,
  showCertificates = true,
  showCoverImage = true,
  imageLabel = "상품 이미지",
  coverImageLabel = "상품 썸네일 이미지",
  imageArchive = false,
}: {
  certificateKeys: string;
  imageKeys: string;
  thumbnailProductImageKey?: string;
  onCertificateKeysChange: (value: string) => void;
  onCertificateFilesChange?: (files: File[]) => void;
  onImageKeysChange: (value: string) => void;
  onImageFilesChange?: (files: File[]) => void;
  onThumbnailProductImageKeyChange?: (value: string) => void;
  onThumbnailProductImageFilesChange?: (files: File[]) => void;
  showCertificate?: boolean;
  showThumbnail?: boolean;
  showCertificates?: boolean;
  showCoverImage?: boolean;
  imageLabel?: string;
  coverImageLabel?: string;
  imageArchive?: boolean;
}) {
  return (
    <div className="product-form-upload-grid">
      {showThumbnail ? <FileUploadBox
        accept={imageArchive ? ".zip,application/zip,application/x-zip-compressed" : "image/png,image/jpeg,image/webp"}
        emptyText={imageArchive ? "이미지 10장이 담긴 ZIP 파일 1개를 선택하세요. 최대 10 MiB" : "PNG, JPG, WEBP 파일을 선택하세요."}
        multiple={!imageArchive}
        files={imageKeys}
        label={imageLabel}
        onFilesChange={onImageKeysChange}
        onSelectedFilesChange={onImageFilesChange}
      /> : null}
      {showCoverImage ? <FileUploadBox
        accept="image/png,image/jpeg,image/webp"
        emptyText="상품 목록에 표시할 작은 썸네일 이미지를 선택하세요."
        files={thumbnailProductImageKey}
        label={coverImageLabel}
        multiple={false}
        onFilesChange={onThumbnailProductImageKeyChange ?? (() => undefined)}
        onSelectedFilesChange={onThumbnailProductImageFilesChange}
      /> : null}
      {showCertificates ? <FileUploadBox
        accept="application/pdf,image/png,image/jpeg,image/webp"
        emptyText="PDF 또는 이미지 인증 자료를 선택하세요."
        files={certificateKeys}
        label="인증 자료"
        onFilesChange={onCertificateKeysChange}
        onSelectedFilesChange={onCertificateFilesChange}
      /> : null}
    </div>
  );
}

export function ProductTagSelector({
  selectedTags,
  onChange,
  includeDigital = false,
}: {
  selectedTags: ProductTagCode[];
  onChange: (tags: ProductTagCode[]) => void;
  includeDigital?: boolean;
}) {
  const toggleTag = (tag: ProductTagCode) => {
    if (selectedTags.includes(tag)) {
      if (selectedTags.length === 1) return;
      onChange(selectedTags.filter((selectedTag) => selectedTag !== tag));
      return;
    }

    if (selectedTags.length >= 3) return;
    onChange([...selectedTags, tag]);
  };

  const visibleTags: ProductTagCode[] = [...new Set<ProductTagCode>([
    ...selectedTags,
    ...(includeDigital ? ["DIGITAL" as const] : []),
    ...PRODUCT_MOOD_TAG_CODES,
  ])];

  return (
    <div className={`product-form-tag-options${selectedTags.length ? " is-selected" : ""}`} role="group" aria-label="상품 태그 선택">
      {visibleTags.map((tag) => {
        const isSelected = selectedTags.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            className={isSelected ? "is-selected" : undefined}
            aria-pressed={isSelected}
            onClick={() => toggleTag(tag)}
          >
            #{productTagLabels[tag]}
          </button>
        );
      })}
    </div>
  );
}

export function productTagLabel(tag: ProductTagCode): string {
  return productTagLabels[tag];
}

export { CommerceSelect };

export { splitCsv };
