import { useMemo, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import productBoxIcon from "../../../asset/icon/products/product-box.svg";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { checkProductNameAvailability } from "../api/checkProductNameAvailability";
import { createProductDraft, type CreateProductDraftRequest } from "../api/createProductDraft";
import ProductNameCheckModal from "../components/ProductNameCheckModal";
import {
  type PresignUploadItem,
  presignUploads,
  uploadPresignedFile,
} from "../../files/api/presignUploads";
import {
  categoryLabels,
  categoryOptions,
  colorOptions,
  CommerceSelect,
  ProductFileUploadFields,
  ProductTagSelector,
  searchableOptions,
  sizeOptions,
  splitCsv,
  type CertVisibilityOption,
  type ProductTypeEditableCode,
  type SearchableOption,
  typeOptions,
  visibilityOptions,
} from "../components/ProductFormShared";
import type { ProductCategoryCode, ProductColorCode, ProductSizeCode, ProductTagCode } from "../constants/types";

type DraftForm = {
  category: ProductCategoryCode;
  certVisibility: CertVisibilityOption;
  certificateKeys: string;
  color: ProductColorCode;
  description: string;
  imageKeys: string;
  name: string;
  price: string;
  quantity: string;
  saleEndAt: string;
  saleStartAt: string;
  searchable: SearchableOption;
  size: ProductSizeCode;
  tags: ProductTagCode[];
  type: ProductTypeEditableCode;
};

const initialForm: DraftForm = {
  category: "GOODS",
  certVisibility: "PRIVATE",
  certificateKeys: "",
  color: "BLACK",
  description: "",
  imageKeys: "",
  name: "",
  price: "",
  quantity: "10",
  saleEndAt: todayAsDateInputValue(),
  saleStartAt: todayAsDateInputValue(),
  searchable: "TRUE",
  size: "M",
  tags: ["DAILY", "GIFT"],
  type: "GENERAL",
};

export default function ProductDraftCreatePage() {
  const location = useLocation();
  const { authStatus, authorize, claims, user } = useAuth();
  const [form, setForm] = useState<DraftForm>(initialForm);
  const [certificateFiles, setCertificateFiles] = useState<File[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameCheckState, setNameCheckState] = useState<"idle" | "checking" | "available" | "error">("idle");
  const [nameCheckModalMessage, setNameCheckModalMessage] = useState<string | null>(null);

  const imageList = useMemo(() => splitCsv(form.imageKeys), [form.imageKeys]);
  const certList = useMemo(() => splitCsv(form.certificateKeys), [form.certificateKeys]);
  const previewName = form.name.trim() || "상품명을 입력해 주세요";
  const previewDescription = form.description.trim() || "상품 설명을 입력하면 미리보기에 반영됩니다.";
  const previewPrice = Number(form.price.replaceAll(",", "")) || 0;
  const role = String(user?.role ?? claims[ACCESS_TOKEN_ROLE_CLAIM] ?? claims.role ?? "").replace(/^ROLE_/, "");
  const canCreateDraft = ["SELLER", "ILLUSTRATOR"].includes(role);

  const updateForm = <K extends keyof DraftForm>(key: K, value: DraftForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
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

  const handleCheckProductName = async () => {
    const productName = form.name.trim();

    if (!productName) {
      setNameCheckState("error");
      setNameCheckModalMessage("상품명을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }

    if (productName.length > 30) {
      setNameCheckState("error");
      setNameCheckModalMessage("사용하시려는 상품명의 길이의 제한은 30글자입니다.");
      return;
    }

    setNameCheckState("checking");

    try {
      await authorize((accessToken) => checkProductNameAvailability(accessToken, productName));
      setNameCheckState("available");
      setNameCheckModalMessage("해당 상품명은 사용할 수 있습니다.");
    } catch {
      setNameCheckState("error");
      setNameCheckModalMessage("해당 상품명은 중복된 상품명입니다.");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    if (nameCheckState !== "available") {
      setNameCheckState("error");
      setNameCheckModalMessage("상품명 중복 체크를 먼저 완료해 주세요.");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await authorize(async (accessToken) => {
        const uploadedFiles = await uploadProductFiles(accessToken, form.name.trim(), imageFiles, certificateFiles);
        const request = toCreateProductDraftRequest(form, uploadedFiles.imageKeys, uploadedFiles.certificateKeys);
        return createProductDraft(accessToken, request);
      });
      setMessage(response.message || "상품 초안이 저장되었습니다. 나의 상품에서 계속 수정할 수 있습니다.");
    } catch {
      setMessage("상품 초안 저장에 실패했습니다. 입력값과 로그인 상태를 확인해 주세요.");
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
            </div>
          </div>
        </header>

        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="기본 정보">
              <label className="promotion-create-field">
                <span>
                  상품명 <b>*</b>
                </span>
                <div className="promotion-create-input-count">
                  <div className="product-name-check-row">
                    <input
                      required
                      placeholder="상품명을 입력하세요"
                      value={form.name}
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
                  <small>{form.name.length} / 30</small>
                </div>
              </label>
              <label className="promotion-create-field">
                <span>상품 설명</span>
                <div className="promotion-create-input-count">
                  <textarea
                    maxLength={1000}
                    rows={4}
                    placeholder="상품 특징, 구성, 사용감을 입력하세요"
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                  />
                  <small>{form.description.length} / 1000</small>
                </div>
              </label>
              <div className="product-form-two-column">
                <label>
                  <span>카테고리</span>
                  <CommerceSelect ariaLabel="상품 카테고리" options={categoryOptions} value={form.category} onChange={(value) => updateForm("category", value)} />
                </label>
                <label>
                  <span>상품 유형</span>
                  <CommerceSelect ariaLabel="상품 유형" options={typeOptions} value={form.type} onChange={(value) => updateForm("type", value)} />
                </label>
              </div>
            </FormSection>

            <FormSection number={2} title="상품 태그">
              <div className="promotion-create-product-toolbar">
                <span>
                  상품 태그 <b>*</b>
                </span>
                <strong>{form.tags.length} / 3개 선택</strong>
              </div>
              <ProductTagSelector selectedTags={form.tags} onChange={(tags) => updateForm("tags", tags)} />
              <p className="promotion-create-help">최소 1개, 최대 3개까지 선택할 수 있습니다.</p>
            </FormSection>

            <FormSection number={3} title="판매 정보">
              <div className="product-form-two-column">
                <label>
                  <span>
                    판매가 <b>*</b>
                  </span>
                  <input required inputMode="numeric" placeholder="12900" value={form.price} onChange={(event) => updateForm("price", event.target.value)} />
                </label>
                <label>
                  <span>
                    초기 수량 <b>*</b>
                  </span>
                  <input required inputMode="numeric" placeholder="10" value={form.quantity} onChange={(event) => updateForm("quantity", event.target.value)} />
                </label>
                <label>
                  <span>색상</span>
                  <CommerceSelect ariaLabel="상품 색상" options={colorOptions} value={form.color} onChange={(value) => updateForm("color", value)} />
                </label>
                <label>
                  <span>사이즈</span>
                  <CommerceSelect ariaLabel="상품 사이즈" options={sizeOptions} value={form.size} onChange={(value) => updateForm("size", value)} />
                </label>
              </div>
            </FormSection>

            <FormSection number={4} title="이미지 및 인증 자료">
              <ProductFileUploadFields
                certificateKeys={form.certificateKeys}
                imageKeys={form.imageKeys}
                onCertificateKeysChange={(value) => updateForm("certificateKeys", value)}
                onCertificateFilesChange={setCertificateFiles}
                onImageKeysChange={(value) => updateForm("imageKeys", value)}
                onImageFilesChange={setImageFiles}
              />
              <label className="product-form-single-field">
                <span>인증 자료 공개 설정</span>
                <CommerceSelect
                  ariaLabel="인증 자료 공개 설정"
                  options={visibilityOptions}
                  value={form.certVisibility}
                  onChange={(value) => updateForm("certVisibility", value)}
                />
              </label>
            </FormSection>

            <FormSection number={5} title="판매 기간 설정">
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

            <FormSection number={6} title="검색 설정">
              <label className="product-form-single-field">
                <span>검색 노출</span>
                <CommerceSelect ariaLabel="검색 노출" options={searchableOptions} value={form.searchable} onChange={(value) => updateForm("searchable", value)} />
              </label>
            </FormSection>
          </div>

          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview">
              <h2>상품 요약</h2>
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
                  <dd>{form.quantity || "입력 전"}</dd>
                </div>
                <div>
                  <dt>색상 / 사이즈</dt>
                  <dd>
                    {form.color} / {form.size}
                  </dd>
                </div>
                <div>
                  <dt>이미지</dt>
                  <dd>{imageList.length ? `${imageList.length}개` : "입력 전"}</dd>
                </div>
                <div>
                  <dt>인증 자료</dt>
                  <dd>{certList.length ? `${certList.length}개` : "입력 전"}</dd>
                </div>
                <div>
                  <dt>판매 기간</dt>
                  <dd>{formatSalePeriod(form.saleStartAt, form.saleEndAt)}</dd>
                </div>
              </dl>
              <div className="product-form-selected-tags">
                {form.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
              <p className="promotion-create-notice">초안은 저장 후 나의 상품에서 이어서 수정할 수 있습니다.</p>
            </section>
            <button type="submit" className="promotion-create-submit" disabled={isSubmitting}>
              {isSubmitting ? "저장 중" : "초안 저장"}
            </button>
            {message ? (
              <p className="promotion-form-message" role="status">
                {message}
              </p>
            ) : null}
            {message ? (
              <Link className="product-form-secondary-action" to="/products/my">
                나의 상품으로 이동
              </Link>
            ) : null}
          </aside>
        </form>
        {nameCheckModalMessage ? (
          <ProductNameCheckModal message={nameCheckModalMessage} onClose={() => setNameCheckModalMessage(null)} />
        ) : null}
      </section>
    </SiteLayout>
  );
}

function toCreateProductDraftRequest(
  form: DraftForm,
  imageList: string[],
  certList: string[],
): CreateProductDraftRequest {
  const price = form.price.replaceAll(",", "").trim();
  const quantity = Number(form.quantity.replaceAll(",", ""));

  return {
    category: form.category,
    certificateKeyList: certList,
    color: form.color,
    coverImageKey: imageList[0],
    description: form.description.trim() || undefined,
    imageKeyList: imageList,
    isCertificateVisible: form.certVisibility === "PUBLIC",
    name: form.name.trim() || undefined,
    price: price || undefined,
    productTags: form.tags,
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : undefined,
    saleEndAt: form.saleEndAt,
    saleStartAt: form.saleStartAt,
    searchable: form.searchable === "TRUE",
    size: form.size,
  };
}

async function uploadProductFiles(
  accessToken: string,
  productName: string,
  imageFiles: File[],
  certificateFiles: File[],
): Promise<{ imageKeys: string[]; certificateKeys: string[] }> {
  const files = [
    ...imageFiles.map((file) => ({ file, type: "product-image" as const })),
    ...certificateFiles.map((file) => ({ file, type: "product-cert" as const })),
  ];

  if (!files.length) {
    return { imageKeys: [], certificateKeys: [] };
  }

  const presignedItems = await presignUploads(accessToken, {
    files: files.map(({ file, type }) => ({
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      productName,
      size: file.size,
      type,
    })),
  });

  if (presignedItems.length !== files.length) {
    throw new Error("Presign upload failed: file count mismatch");
  }

  await uploadProductFilesToS3(files.map(({ file }) => file), presignedItems);

  return {
    imageKeys: presignedItems.slice(0, imageFiles.length).map(({ key }) => key),
    certificateKeys: presignedItems.slice(imageFiles.length).map(({ key }) => key),
  };
}

function uploadProductFilesToS3(files: File[], presignedItems: PresignUploadItem[]): Promise<void[]> {
  return Promise.all(files.map((file, index) => uploadPresignedFile(file, presignedItems[index])));
}

function todayAsDateInputValue() {
  const today = new Date();
  const timezoneOffset = today.getTimezoneOffset() * 60_000;
  return new Date(today.getTime() - timezoneOffset).toISOString().slice(0, 10);
}

function formatSalePeriod(startDate: string, endDate: string) {
  return `${startDate.replaceAll("-", ".")} ~ ${endDate.replaceAll("-", ".")}`;
}
