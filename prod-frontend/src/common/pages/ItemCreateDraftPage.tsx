import SettlementPolicyNotice, { useSettlementPolicy } from "../../features/settlements/components/SettlementPolicyNotice";
import { useEffect, useMemo, useState } from "react";
import { validateContentText } from "../../utils/contentTextPolicy";
import { CONTENT_TEXT_GUIDELINES, RESTRICTED_CHARACTER_MESSAGE } from "../../constants/contentTextPolicy";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import productBoxIcon from "../../asset/icon/products/product-box.svg";
import guidelineIcon from "../../asset/icon/common/guideline.svg";
import FormSection from "../../components/FormSection";
import SummaryPanel from "../../components/SummaryPanel";
import CautionModal from "../CautionModal";
import SiteLayout from "../../components/SiteLayout";
import { showStandardResponseError } from "../../components/StandardResponseErrorModal";
import { showStandardResponseSuccess } from "../../components/StandardResponseSuccessModal";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../features/auth/api/jwtClaims";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { checkCommerceCatalogNameAvailability } from "../api/checkCommerceCatalogNameAvailability";
import {
  type CreateProductDraftRequest,
} from "../api/createProductDraft";
import { ProductColorSelector, ProductSizeSelector } from "../../features/products/components/ProductVariantSelectors";
import ProductVariantStockFields from "../../features/products/components/ProductVariantStockFields";
import ProductOptionFields from "../../features/products/components/ProductOptionFields";
import { defaultProductOptions, PRODUCT_OPTION_CAUTIONS, productSizeLabel, validateProductOptions } from "../../features/products/constants/productOptionPolicies";
import { selectedVariantStocks, validateVariantStocks, variantStockTotal } from "../../features/products/utils/productVariantStock";
import { productColors } from "../../features/products/constants/productColors";
import ProductNameCheckModal from "../../features/products/components/ProductNameCheckModal";
import {
  categoryLabels,
  categoryOptionsFor,
  CommerceSelect,
  ProductFileUploadFields,
  productTagLabel,
  ProductTagSelector,
  searchableOptions,
  splitCsv,
  type CertVisibilityOption,
  type ProductTypeEditableCode,
  type SearchableOption,
  typeOptions,
  visibilityOptions,
} from "../../features/products/components/ProductFormShared";
import type {
  ProductCategoryCode,
  ProductColorCode,
  ProductSizeCode,
  ProductTagCode,
} from "../../features/products/constants/types";
import { hasProductManagementRole } from "../../features/products/utils/productAccess";
import { formatSalePeriod, todayAsDateInputValue, toUtcEndOfDay, toUtcStartOfDay } from "../../features/products/utils/salePeriod";
import { uploadEmojiDraftFiles, uploadProductDraftFiles } from "../api/uploadProductDraftFiles";

type DraftForm = {
  category: ProductCategoryCode;
  certVisibility: CertVisibilityOption;
  certificateKeys: string;
  color: ProductColorCode[];
  description: string;
  imageKeys: string;
  isDerivative: "TRUE" | "FALSE";
  name: string;
  price: string;
  quantity: string;
  variantQuantities: Record<string, string>;
  saleEndAt: string;
  saleStartAt: string;
  searchable: SearchableOption;
  size: ProductSizeCode[];
  tags: ProductTagCode[];
  thumbnailProductImageKey: string;
  type: ProductTypeEditableCode;
};

const initialForm: DraftForm = {
  category: "ACCESSORY",
  certVisibility: "PRIVATE",
  certificateKeys: "",
  color: ["DEFAULT"],
  description: "",
  imageKeys: "",
  isDerivative: "FALSE",
  name: "",
  price: "",
  quantity: "10",
  variantQuantities: { "DEFAULT#ONE_SIZE": "10" },
  saleEndAt: todayAsDateInputValue(),
  saleStartAt: todayAsDateInputValue(),
  searchable: "TRUE",
  size: ["ONE_SIZE"],
  tags: ["CUTE"],
  thumbnailProductImageKey: "",
  type: "GENERAL",
};

export default function ItemCreateDraftPage() {
  const policyAgreement = useSettlementPolicy();
  const location = useLocation();
  const navigate = useNavigate();
  const { authStatus, authorize, claims, user } = useAuth();
  const [form, setForm] = useState<DraftForm>(initialForm);
  const [certificateFiles, setCertificateFiles] = useState<File[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [thumbnailImageFiles, setThumbnailImageFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameCheckState, setNameCheckState] = useState<"idle" | "checking" | "available" | "error">("idle");
  const [nameCheckModalMessage, setNameCheckModalMessage] = useState<string | null>(null);

  const imageList = useMemo(() => splitCsv(form.imageKeys), [form.imageKeys]);
  const certList = useMemo(() => splitCsv(form.certificateKeys), [form.certificateKeys]);
  const previewName = form.name.trim() || "상품명을 입력해 주세요";
  const previewDescription = form.description.trim() || "상품 설명을 입력하면 미리보기에 반영됩니다.";
  const previewPrice = Number(form.price.replaceAll(",", "")) || 0;
  const variants = selectedVariantStocks(form.color, form.size, form.variantQuantities);
  const totalQuantity = form.type === "EMOJI" ? Number(form.quantity) : variantStockTotal(variants);
  const canCreateDraft = [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role].some(hasProductManagementRole);

  const updateForm = <K extends keyof DraftForm>(key: K, value: DraftForm[K]) => {
    setForm((current) => ({ ...current, [key]: value,
      ...(key === "color" || key === "size" ? { variantQuantities: {} } : {}),
    }));
    if (key === "color" || key === "size") {
      setMessage("");
    }
    if (key === "name") {
      setNameCheckState("idle");
    }
  };

  const updateSaleStartAt = (saleStartAt: string) => {
    setForm((current) => ({
      ...current,
      saleStartAt,
      saleEndAt: current.saleEndAt < saleStartAt ? saleStartAt : current.saleEndAt,
    }));
  };

  const updateCategory = (category: ProductCategoryCode) => {
    setForm((current) => current.category === category ? current : ({
      ...current, category, ...defaultProductOptions(category), variantQuantities: {},
    }));
    setMessage("");
  };

  const updateProductType = (type: ProductTypeEditableCode) => {
    setImageFiles([]);
    setThumbnailImageFiles([]);
    setForm((current) => ({
      ...current,
      type,
      imageKeys: "",
      thumbnailProductImageKey: "",
      ...(type === "GENERAL"
        ? { category: "ACCESSORY", ...defaultProductOptions("ACCESSORY"), variantQuantities: {} }
        : { category: "DIGITAL", color: ["BLACK"], quantity: "10000", size: ["M"], variantQuantities: {} }),
    }));
    setMessage("");
  };

  const isEmojiProduct = form.type === "EMOJI";
  const nameLabel = isEmojiProduct ? "이모지명" : "상품명";
  const nameMaxLength = isEmojiProduct ? 20 : 30;
  const descriptionMaxLength = isEmojiProduct ? 100 : 1000;
  const nameContentError = validateContentText(form.name, nameLabel)
    || (form.name.length > nameMaxLength ? `${nameLabel}은 ${nameMaxLength}자 이하여야 합니다.` : null);
  const descriptionContentError = validateContentText(form.description, "상품 설명", true)
    || (form.description.length > descriptionMaxLength ? `상품 설명은 ${descriptionMaxLength}자 이하여야 합니다.` : null)
    || (isEmojiProduct && form.description.length > 0 && !form.description.trim() ? "상품 설명을 입력해 주세요." : null);
  const nameHasRestrictedCharacter = nameContentError === `${nameLabel}: ${RESTRICTED_CHARACTER_MESSAGE}`;
  const descriptionHasRestrictedCharacter = descriptionContentError === `상품 설명: ${RESTRICTED_CHARACTER_MESSAGE}`;

  const handleImageFilesChange = (files: File[], slot: "image" | "cover") => {
    if (slot === "image") {
      setImageFiles(files);
    } else {
      setThumbnailImageFiles(files);
    }
    setMessage("");
  };

  const handleCheckProductName = async () => {
    const productName = form.name.trim();
    if (nameContentError) return;

    if (!productName) {
      setNameCheckState("error");
      setNameCheckModalMessage("상품명을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }

    setNameCheckState("checking");

    try {
      await authorize((accessToken) => checkCommerceCatalogNameAvailability(accessToken, productName));
      setNameCheckState("available");
      setNameCheckModalMessage("해당 상품명은 사용할 수 있습니다.");
    } catch (error) {
      setNameCheckState("error");
      showStandardResponseError({
        code: "VALID-ERROR",
        message: error instanceof Error ? error.message : "상품명 중복 확인에 실패했습니다.",
        status: 400,
      });
      return;
      setNameCheckModalMessage("해당 상품명은 중복된 상품명입니다.");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    if (nameContentError || descriptionContentError) {
      setMessage("");
      return;
    }

    if (!isEmojiProduct) {
      const optionError = validateProductOptions(form.category, form.color, form.size);
      if (optionError) { setMessage(optionError); return; }
      const validationMessage = validateVariantStocks(variants);
      if (validationMessage) {
        setMessage(validationMessage);
        return;
      }
    }

    if (nameCheckState !== "available") {
      setNameCheckState("error");
      setNameCheckModalMessage("상품명 중복 체크를 먼저 완료해 주세요.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (!await policyAgreement.save()) return;
      const nextSuccessDestination = getSuccessDestination(form.type);
      await authorize(async (accessToken) => {
        const productId = crypto.randomUUID();
        if (imageFiles.length === 0 || (isEmojiProduct && (imageFiles.length !== 1 || thumbnailImageFiles.length !== 1))) {
          throw new Error(isEmojiProduct ? "대표 이미지 1장과 ZIP 파일 1개를 선택해 주세요." : "상품 이미지를 선택해 주세요.");
        }
        if (form.type === "EMOJI") {
          await uploadEmojiDraftFiles(
            accessToken,
            {
              name: form.name.trim(),
              description: form.description.trim(),
              isDerivative: form.isDerivative === "TRUE",
              price: form.price.replaceAll(",", "").trim(),
              saleStartAt: toUtcStartOfDay(form.saleStartAt),
              saleEndAt: toUtcEndOfDay(form.saleEndAt),
              searchable: form.searchable === "TRUE",
              tags: form.tags,
            },
            thumbnailImageFiles[0],
            imageFiles[0],
          );
          return;
        }

        return uploadProductDraftFiles(
          accessToken,
          toCreateProductDraftRequest(form, productId),
          imageFiles,
          thumbnailImageFiles,
          certificateFiles,
        );
      });
      setMessage("");
      showStandardResponseSuccess("파일 업로드가 완료되었습니다. 상품 초안은 비동기로 등록됩니다.");
      navigate(nextSuccessDestination.path);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "상품 초안 저장에 실패했습니다. 입력값과 로그인 상태를 확인해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authStatus === "checking") {
    return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  }

  if (authStatus === "guest") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!canCreateDraft) {
    return <Navigate to="/403" replace />;
  }

  return (
    <SiteLayout>
      <section className="promotion-create-page" aria-labelledby="product-draft-title">
        <header className="promotion-create-header">
          <div>
            <p>상품 &gt; 나의 상품 초안 등록</p>
            <div className="promotion-create-title-row">
              <h1 id="product-draft-title">나의 상품 초안 등록</h1>
              <button className="promotion-create-title-guide" type="button" aria-label="상품 초안 등록 주의사항 보기" onClick={() => setIsGuidelineOpen(true)}>
                <img src={guidelineIcon} alt="" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="기본 정보">
              <label className="promotion-create-field">
                <span>
                  상품명 <b aria-hidden="true">*</b>
                </span>
                <div className="product-draft-text-control">
                  <div className="promotion-create-input-count">
                    <div className="product-name-check-row">
                      <input
                        required
                        placeholder="상품명을 입력하세요"
                        value={form.name}
                        aria-invalid={Boolean(nameContentError)}
                        aria-describedby={nameHasRestrictedCharacter ? "draft-restricted-character-error" : nameContentError ? "draft-name-error" : undefined}
                        onChange={(event) => updateForm("name", event.target.value)}
                        disabled={nameCheckState === "checking" || isSubmitting}
                      />
                      <button
                        className="product-name-check-button"
                        type="button"
                        disabled={nameCheckState === "checking" || isSubmitting}
                        onClick={() => void handleCheckProductName()}
                      >
                        {nameCheckState === "checking" ? "확인 중" : "중복 체크"}
                      </button>
                    </div>
                    <small>{form.name.length} / {nameMaxLength}</small>
                  </div>
                  {nameContentError && !nameHasRestrictedCharacter ? <span id="draft-name-error" className="promotion-create-help product-form-warning" role="alert">{nameContentError}</span> : null}
                </div>
              </label>
              <label className="promotion-create-field">
                <span>상품 설명{isEmojiProduct ? <b aria-hidden="true"> *</b> : null}</span>
                <div className="product-draft-text-control">
                  <div className="promotion-create-input-count">
                    <textarea
                      required={isEmojiProduct}
                      rows={4}
                      placeholder="상품 특징, 구성, 사용감을 입력하세요"
                      value={form.description}
                      aria-invalid={Boolean(descriptionContentError)}
                      aria-describedby={`draft-description-help${descriptionHasRestrictedCharacter ? " draft-restricted-character-error" : descriptionContentError ? " draft-description-error" : ""}`}
                      onChange={(event) => updateForm("description", event.target.value)}
                    />
                    <small>{form.description.length} / {descriptionMaxLength}</small>
                  </div>
                  {descriptionContentError && !descriptionHasRestrictedCharacter ? <span id="draft-description-error" className="promotion-create-help product-form-warning" role="alert">{descriptionContentError}</span> : null}
                  <span id="draft-description-help" className="promotion-create-help product-form-warning">설명에는 ( ), 쉼표(,), 마침표(.), 느낌표(!), 줄바꿈, %, °, ℃, ℉를 사용할 수 있습니다.</span>
                </div>
              </label>
              <label className="promotion-create-field">
                <span>상품 유형</span>
                <CommerceSelect ariaLabel="상품 유형" options={typeOptions} value={form.type} onChange={updateProductType} />
              </label>
              {false && form.type === "EMOJI" ? (
                <label className="promotion-create-field">
                  <span>2차 가공 여부 <b>*</b></span>
                  <select
                    value={form.isDerivative}
                    onChange={(event) => updateForm("isDerivative", event.target.value as DraftForm["isDerivative"])}
                  >
                    <option value="FALSE">2차 가공 아님</option>
                    <option value="TRUE">2차 가공 상품</option>
                  </select>
                </label>
              ) : null}
            </FormSection>

            <FormSection number={2} title="상품 태그">
              <div className="promotion-create-product-toolbar">
                <span>
                  상품 태그 <b>*</b>
                </span>
                <strong>{form.tags.length} / 3개 선택</strong>
              </div>
              <ProductTagSelector selectedTags={form.tags} onChange={(tags) => updateForm("tags", tags)} includeDigital={isEmojiProduct} />
              <p className="promotion-create-help">최소 1개, 최대 3개까지 선택할 수 있습니다.</p>
            </FormSection>

            <FormSection number={3} title="상품 카테고리">
              <label className="product-form-single-field product-form-inline-field">
                <span>상품 카테고리{isEmojiProduct ? null : <b> *</b>}</span>
                <CommerceSelect ariaLabel="상품 카테고리" options={categoryOptionsFor(form.category)} value={form.category} onChange={updateCategory} disabled={isEmojiProduct} />
              </label>
              <p className="promotion-create-help product-form-warning">카테고리를 변경하면 색상·사이즈와 옵션별 수량이 초기화됩니다. 맨 상단에 있는 주의사항 아이콘에서 옵션 정책을 확인해 주세요.</p>
            </FormSection>

            <FormSection number={4} title="판매 정보">
              <div className={`product-form-two-column${isEmojiProduct ? "" : " product-sale-information"}`}>
                <label>
                  <span>
                    판매가 <b>*</b>
                  </span>
                  <input required inputMode="numeric" placeholder="12900" value={form.price} onChange={(event) => updateForm("price", event.target.value)} />
                </label>
                <label>
                  <span>
                    총 초기 수량
                  </span>
                  <input aria-label="총 초기 수량" readOnly value={totalQuantity} />
                </label>
                {isEmojiProduct ? <>
                  <ProductColorSelector values={form.color} onChange={(value) => updateForm("color", value)} disabled />
                  <ProductSizeSelector values={form.size} onChange={(value) => updateForm("size", value)} disabled />
                  <p className="promotion-create-help">이모지의 BLACK/M은 화면 기본 표시이며 업로드 요청과 카탈로그에는 구매 옵션으로 저장하지 않습니다.</p>
                </> : <div className={`product-sale-options product-form-full-width${!form.color.includes("DEFAULT") || !form.size.includes("ONE_SIZE") ? " is-expanded" : ""}`}>
                  <ProductOptionFields key={form.category} category={form.category} colors={form.color} sizes={form.size}
                    hideLengthHeading hideOptionHeadings onColorsChange={value => updateForm("color", value)} onSizesChange={value => updateForm("size", value)} />
                </div>}
                {!isEmojiProduct ? <ProductVariantStockFields colors={form.color} sizes={form.size}
                  quantities={form.variantQuantities} onChange={(key, value) => {
                    setForm((current) => ({ ...current, variantQuantities: { ...current.variantQuantities, [key]: value } }));
                    setMessage("");
                  }} /> : null}
              </div>
            </FormSection>

            <FormSection number={5} title="이미지 및 인증 자료">
              <p className="promotion-create-help product-form-warning">
                {isEmojiProduct
                  ? "ZIP의 최상위에 이모지 이미지 10장을 넣어 주세요. 이모지 128×128, 대표 이미지 400×400을 권장합니다."
                  : "이미지 크기는 자동으로 조정됩니다. 권장 규격보다 작은 이미지는 확대되면서 흐릿하거나 깨져 보일 수 있으니, 규격에 맞는 이미지를 업로드해 주세요."}
              </p>
              <ProductFileUploadFields
                certificateKeys={form.certificateKeys}
                imageKeys={form.imageKeys}
                thumbnailProductImageKey={form.thumbnailProductImageKey}
                onCertificateKeysChange={(value) => updateForm("certificateKeys", value)}
                onCertificateFilesChange={setCertificateFiles}
                onImageKeysChange={(value) => updateForm("imageKeys", value)}
                onImageFilesChange={(files) => handleImageFilesChange(files, "image")}
                onThumbnailProductImageKeyChange={(value) => updateForm("thumbnailProductImageKey", value)}
                onThumbnailProductImageFilesChange={(files) => handleImageFilesChange(files, "cover")}
                showCoverImage
                showCertificates={!isEmojiProduct}
                showThumbnail
                imageArchive={isEmojiProduct}
                imageLabel={isEmojiProduct ? "이모지 이미지 ZIP *" : "상품 이미지 * (520×520 자동 변환)"}
                coverImageLabel={isEmojiProduct ? "커버 이미지 * (400×400)" : "상품 썸네일 이미지 (240×240 자동 변환)"}
              />
              {!isEmojiProduct ? <label className="product-form-single-field">
                <span>인증 자료 공개 설정</span>
                <CommerceSelect
                  ariaLabel="인증 자료 공개 설정"
                  options={visibilityOptions}
                  value={form.certVisibility}
                  onChange={(value) => updateForm("certVisibility", value)}
                />
              </label> : null}
            </FormSection>

            <FormSection number={6} title="판매 기간 설정">
              <div className="promotion-create-period">
                <label>
                  <span>시작일 <b>*</b></span>
                  <input
                    required
                    min={todayAsDateInputValue()}
                    type="date"
                    value={form.saleStartAt}
                    onChange={(event) => updateSaleStartAt(event.target.value)}
                  />
                </label>
                <span>~</span>
                <label>
                  <span>종료일 <b>*</b></span>
                  <input
                    required
                    min={form.saleStartAt || todayAsDateInputValue()}
                    type="date"
                    value={form.saleEndAt}
                    onChange={(event) => updateForm("saleEndAt", event.target.value)}
                  />
                </label>
              </div>
              <p className="promotion-create-help">판매 시작일과 종료일을 설정해 주세요.</p>
            </FormSection>

            <FormSection number={7} title="검색 설정">
              <label className="product-form-single-field">
                <span>검색 노출{isEmojiProduct ? <b> *</b> : null}</span>
                <CommerceSelect ariaLabel="검색 노출" options={searchableOptions} value={form.searchable} onChange={(value) => updateForm("searchable", value)} />
              </label>
            </FormSection>
            {isEmojiProduct ? (
              <FormSection number={8} title="추가 정보 입력">
                {form.type === "EMOJI" ? (
                  <label className="promotion-create-field">
                    <span>2차 가공 여부 <b>*</b></span>
                    <select required value={form.isDerivative} onChange={(event) => updateForm("isDerivative", event.target.value as DraftForm["isDerivative"])}>
                      <option value="TRUE">허용</option>
                      <option value="FALSE">거부</option>
                    </select>
                  </label>
                ) : null}
              </FormSection>
            ) : null}
          </div>

          <aside className="promotion-create-sidebar">
            <SummaryPanel title="상품 요약" className="promotion-create-preview">
              <div className="product-form-preview-visual">
                <img src={productBoxIcon} alt="" aria-hidden="true" />
                <strong>{previewName}</strong>
                <span>{categoryLabels[form.category]}</span>
              </div>
              <dl>
                <div>
                  <dt>설명</dt>
                  <dd>{previewDescription}</dd>
                </div>
                <div>
                  <dt>판매가</dt>
                  <dd>{previewPrice ? `${previewPrice.toLocaleString("ko-KR")}원` : "입력 전"}</dd>
                </div>
                <div>
                  <dt>초기 수량</dt>
                  <dd>{totalQuantity.toLocaleString("ko-KR")}개</dd>
                </div>
                {!isEmojiProduct ? (
                  <>
                    <div>
                      <dt>색상</dt>
                      <dd>{form.color.map((color) => productColors[color].label).join(", ") || "색상 선택 전"}</dd>
                    </div>
                    <div>
                      <dt>사이즈</dt>
                      <dd>{form.size.map(productSizeLabel).join(", ") || "사이즈 선택 전"}</dd>
                    </div>
                  </>
                ) : null}
                <div>
                  <dt>{isEmojiProduct ? "이모지 ZIP" : "이미지"}</dt>
                  <dd>{isEmojiProduct ? (imageFiles.length ? "1개" : "선택 전")
                    : (imageList.length ? `${imageList.length}개` : "입력 전")}</dd>
                </div>
                <div>
                  <dt>인증 자료</dt>
                  <dd>{certList.length ? `${certList.length}개` : "입력 전"}</dd>
                </div>
                <div>
                  <dt>판매 기간</dt>
                  <dd>{formatSalePeriod(form.saleStartAt, form.saleEndAt)}</dd>
                </div>
                {form.type === "EMOJI" ? (
                  <div><dt>2차 가공</dt><dd>{form.isDerivative === "TRUE" ? "예" : "아니오"}</dd></div>
                ) : null}
              </dl>
              <div className="product-form-selected-tags">
                {form.tags.map((tag) => (
                  <span key={tag}>#{productTagLabel(tag)}</span>
                ))}
              </div>
              {nameHasRestrictedCharacter || descriptionHasRestrictedCharacter ? (
                <p id="draft-restricted-character-error" className="promotion-create-help product-form-warning" role="alert">
                  상품명 | 상품 설명에 사용할 수 없는 특수 문자를 입력하였습니다.
                </p>
              ) : null}
              <p className="promotion-create-notice">초안은 저장 후 나의 상품에서 이어서 수정할 수 있습니다.</p>
            </SummaryPanel>
            <SettlementPolicyNotice agreement={policyAgreement} />
            <button type="submit" className="promotion-create-submit" disabled={isSubmitting}>
              {isSubmitting ? "저장 중" : "초안 저장"}
            </button>
            {message ? (
              <p className="promotion-form-message" role="status">
                {message}
              </p>
            ) : null}
          </aside>
        </form>
        {nameCheckModalMessage ? (
          <ProductNameCheckModal message={nameCheckModalMessage} onClose={() => setNameCheckModalMessage(null)} />
        ) : null}
        {isGuidelineOpen ? (
          <CautionModal
            title="상품 초안 등록 주의사항"
            items={[
              ...PRODUCT_OPTION_CAUTIONS,
              ...CONTENT_TEXT_GUIDELINES,
                "상품 초안 등록은 필수 입력란과 중복 확인 후 사용 가능합니다.",
              "상품명과 설명은 실제 판매 정보와 일치하도록 작성해 주세요.",
              "저작권을 침해하거나 허위·과장된 내용은 등록할 수 없습니다.",
              "상품 이미지는 상품의 상태와 특징을 확인할 수 있도록 등록해 주세요.",
              "개인정보, 비속어, 혐오 표현은 포함하지 말아주세요.",
              "상품 초안 생성 후, 상품 재고량은 수정할 수 없습니다. 삭제 후, 다시 만들어주세요.",
            ]}
            onClose={() => setIsGuidelineOpen(false)}
          />
        ) : null}
      </section>
    </SiteLayout>
  );
}

function getSuccessDestination(type: ProductTypeEditableCode): { label: string; path: string } {
  if (type === "EMOJI") {
    return { path: "/entitlements/emojis", label: "나의 이모지 권한으로 이동" };
  }
  return { path: "/products/my", label: "내 상품으로 이동" };
}

function toCreateProductDraftRequest(
  form: DraftForm,
  productId: string,
): CreateProductDraftRequest {
  const price = form.price.replaceAll(",", "").trim();
  const variants = selectedVariantStocks(form.color, form.size, form.variantQuantities);
  const quantity = variantStockTotal(variants);

  return {
    productId,
    category: form.category,
    color: form.color,
    description: form.description.trim() || undefined,
    isCertificateVisible: form.certVisibility === "PUBLIC",
    name: form.name.trim() || undefined,
    price: price || undefined,
    productTags: form.tags,
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : undefined,
    variants,
    saleEndAt: toUtcEndOfDay(form.saleEndAt),
    saleStartAt: toUtcStartOfDay(form.saleStartAt),
    searchable: form.searchable === "TRUE",
    size: form.size,
  };
}

