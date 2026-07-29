import FileUploadBox, { splitCsv } from "../../../components/FileUploadBox";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import {
  PRODUCT_CATEGORY_CODES,
  PRODUCT_TAG_CODES,
  type ProductCategoryCode,
  type ProductColorCode,
  type ProductSizeCode,
  type ProductTagCode,
  type ProductTypeCode,
} from "../constants/types";

export type ProductTypeEditableCode = Exclude<ProductTypeCode, "ALL">;
export type CertVisibilityOption = "PUBLIC" | "PRIVATE";
export type SearchableOption = "TRUE" | "FALSE";

export const categoryLabels: Record<ProductCategoryCode, string> = {
  DIGITAL: "디지털",
  INTERIOR: "인테리어",
  FOOD: "푸드",
  OFFICE: "오피스",
  GOODS: "굿즈",
  LIFE: "라이프",
  FASHION: "패션",
  BEAUTY: "뷰티",
  ACCESSORY: "액세서리",
  ELECTRONICS: "전자기기",
  KITCHEN: "키친",
  FURNITURE: "가구",
  PET: "반려동물",
  SPORTS: "스포츠",
  HOBBY: "취미",
  STATIONERY: "문구",
  BOOK: "도서",
  TOY: "토이",
  BABY: "유아",
  TRAVEL: "여행",
  HEALTH: "건강",
  AUTOMOTIVE: "자동차",
  GIFT: "선물",
  CUSTOM: "커스텀",
  ETC: "기타",
};

export const categoryOptions: CommerceSelectOption<ProductCategoryCode>[] = PRODUCT_CATEGORY_CODES.map((category) => ({
  label: categoryLabels[category],
  value: category,
}));

export const typeOptions: CommerceSelectOption<ProductTypeEditableCode>[] = [
  { label: "일반 상품", value: "GENERAL" },
  { label: "이모지 상품", value: "EMOJI" },
  { label: "밈 이모지 상품", value: "MEME_EMOJI" },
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

export const sizeOptions: CommerceSelectOption<ProductSizeCode>[] = ["S", "M", "L", "XL", "XXL"].map((size) => ({
  label: size,
  value: size as ProductSizeCode,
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
}) {
  return (
    <div className="product-form-upload-grid">
      <FileUploadBox
        accept="image/png,image/jpeg,image/webp"
        emptyText="PNG, JPG, WEBP 파일을 선택하세요."
        files={imageKeys}
        label="상품 이미지"
        onFilesChange={onImageKeysChange}
        onSelectedFilesChange={onImageFilesChange}
      />
      <FileUploadBox
        accept="image/png,image/jpeg,image/webp"
        emptyText="상품 목록에 표시할 작은 썸네일 이미지를 선택하세요."
        files={thumbnailProductImageKey}
        label="상품 썸네일 이미지"
        multiple={false}
        onFilesChange={onThumbnailProductImageKeyChange ?? (() => undefined)}
        onSelectedFilesChange={onThumbnailProductImageFilesChange}
      />
      <FileUploadBox
        accept="application/pdf,image/png,image/jpeg,image/webp"
        emptyText="PDF 또는 이미지 인증 자료를 선택하세요."
        files={certificateKeys}
        label="인증 자료"
        onFilesChange={onCertificateKeysChange}
        onSelectedFilesChange={onCertificateFilesChange}
      />
    </div>
  );
}

export function ProductTagSelector({
  selectedTags,
  onChange,
}: {
  selectedTags: ProductTagCode[];
  onChange: (tags: ProductTagCode[]) => void;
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

  return (
    <div className={`product-form-tag-options${selectedTags.length ? " is-selected" : ""}`} role="group" aria-label="상품 태그 선택">
      {PRODUCT_TAG_CODES.map((tag) => {
        const isSelected = selectedTags.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            className={isSelected ? "is-selected" : undefined}
            aria-pressed={isSelected}
            onClick={() => toggleTag(tag)}
          >
            #{tag}
          </button>
        );
      })}
    </div>
  );
}

export { CommerceSelect };

export { splitCsv };
