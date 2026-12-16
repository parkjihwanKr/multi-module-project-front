import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import productBoxIcon from "../../../asset/icon/products/product-box.svg";
import ConfirmActionButtons from "../../../components/ConfirmActionButtons";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import HeaderModal from "../../../components/header/HeaderModal";
import { useAuth } from "../../auth/hooks/useAuth";
import { checkProductNameAvailability } from "../api/checkProductNameAvailability";
import { patchProduct } from "../api/patchProduct";
import ProductNameCheckModal from "../components/ProductNameCheckModal";
import ProductOptionFields from "../components/ProductOptionFields";
import { defaultProductOptions, productSizeLabel, validateProductOptions } from "../constants/productOptionPolicies";
import {
  categoryLabels,
  categoryOptionsFor,
  CommerceSelect,
  ProductFileUploadFields,
  ProductTagSelector,
  searchableOptions,
  splitCsv,
  type CertVisibilityOption,
  type ProductTypeEditableCode,
  type SearchableOption,
  typeOptions,
  visibilityOptions,
} from "../components/ProductFormShared";
import { products } from "../constants/mockProducts";
import { formatSalePeriod, todayAsDateInputValue, toUtcEndOfDay, toUtcStartOfDay } from "../utils/salePeriod";
import type {
  ProductCategoryCode,
  ProductColorCode,
  ProductSizeCode,
  ProductSummary,
  ProductTagCode,
} from "../constants/types";

type ProductEditForm = {
  category: ProductCategoryCode;
  certVisibility: CertVisibilityOption;
  certificateKeys: string;
  color: ProductColorCode | undefined;
  coverImageKey: string;
  description: string;
  imageKeys: string;
  name: string;
  price: string;
  quantity: string;
  saleEndAt: string;
  saleStartAt: string;
  searchable: SearchableOption;
  size: ProductSizeCode | undefined;
  tags: ProductTagCode[];
  type: ProductTypeEditableCode;
};

export default function ProductEditPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const { productId } = useParams();
  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [form, setForm] = useState<ProductEditForm | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [nameCheckState, setNameCheckState] = useState<"idle" | "checking" | "available" | "error">("idle");
  const [nameCheckModalMessage, setNameCheckModalMessage] = useState<string | null>(null);
  const [isUnchangedNameConfirmOpen, setIsUnchangedNameConfirmOpen] = useState(false);
  const [isUnchangedNameConfirmed, setIsUnchangedNameConfirmed] = useState(false);
  const [unchangedNameConfirmationAction, setUnchangedNameConfirmationAction] = useState<"check" | "submit">("check");
  const navigationProduct = (location.state as { product?: ProductSummary } | null)?.product;

  useEffect(() => {
    const foundProduct =
      navigationProduct?.id === productId
        ? navigationProduct
        : products.find((item) => item.id === productId) ?? null;
    const resolvedProduct = foundProduct ?? null;
    setProduct(resolvedProduct);
    setForm(resolvedProduct ? toEditForm(resolvedProduct) : null);
  }, [navigationProduct, productId]);

  const imageList = useMemo(() => splitCsv(form?.imageKeys ?? ""), [form?.imageKeys]);
  const certList = useMemo(() => splitCsv(form?.certificateKeys ?? ""), [form?.certificateKeys]);
  const previewPrice = Number(form?.price.replaceAll(",", "") ?? 0) || 0;

  const updateForm = <K extends keyof ProductEditForm>(key: K, value: ProductEditForm[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
    if (key === "name") {
      setNameCheckState("idle");
      setIsUnchangedNameConfirmed(false);
    }
  };

  const updateCategory = (category: ProductCategoryCode) => {
    if (category === form?.category) return;
    const options = defaultProductOptions(category);
    setForm(current => current ? { ...current, category, color: options.color[0], size: options.size[0] } : current);
  };

  const updateSaleStartAt = (saleStartAt: string) => {
    setForm((current) => current ? {
      ...current,
      saleStartAt,
      saleEndAt: current.saleEndAt < saleStartAt ? saleStartAt : current.saleEndAt,
    } : current);
  };

  const updateImageKeys = (value: string) => {
    const nextImageList = splitCsv(value);
    setForm((current) =>
      current
        ? {
            ...current,
            coverImageKey: nextImageList[0] ?? current.coverImageKey,
            imageKeys: value,
          }
        : current,
    );
  };

  const handleCheckProductName = async () => {
    if (!form) return;
    const productName = form.name.trim();

    if (!productName) {
      setNameCheckState("error");
      setNameCheckModalMessage("상품명을 입력한 뒤 중복 체크를 진행해 주세요.");
      return;
    }

    if (product && productName === product.title) {
      setUnchangedNameConfirmationAction("check");
      setIsUnchangedNameConfirmOpen(true);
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

  const submitPatch = async (includeName: boolean) => {
    if (!productId || !form) {
      return;
    }

    const imageKeyList = splitCsv(form.imageKeys);
    const certificateKeyList = splitCsv(form.certificateKeys);
    const coverImageKey = imageKeyList[0] ?? form.coverImageKey.trim();
    const optionsChanged = form.category !== product?.category || form.color !== product?.color || form.size !== product?.size;
    if (form.type === "GENERAL" && optionsChanged) {
      const optionError = validateProductOptions(form.category, form.color ? [form.color] : [], form.size ? [form.size] : []);
      if (optionError) { setMessage(optionError); return; }
    }

    if (form.tags.length < 1 || form.tags.length > 3) {
      setMessage("태그는 최소 1개, 최대 3개까지 선택할 수 있습니다.");
      return;
    }

    if (coverImageKey && !imageKeyList.includes(coverImageKey)) {
      setMessage("대표 이미지 키는 이미지 키 목록에 포함되어야 합니다.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      await authorize((accessToken) => patchProduct(accessToken, productId, {
        category: form.category,
        certificateKeyList,
        ...(form.type === "GENERAL" ? { color: form.color ? [form.color] : [], size: form.size ? [form.size] : [] } : {}),
        coverImageKey,
        description: form.description.trim(),
        imageKeyList,
        isCertVisibility: form.certVisibility === "PUBLIC",
        ...(includeName ? { name: form.name.trim() } : {}),
        price: form.price.trim(),
        productTags: form.tags,
        quantity: Number(form.quantity) || undefined,
        saleEndAt: toUtcEndOfDay(form.saleEndAt),
        saleStartAt: toUtcStartOfDay(form.saleStartAt),
        searchable: form.searchable === "TRUE",
        type: form.type,
      }));
      navigate("/products/my");
    } catch {
      setMessage("상품 수정에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!product || !form) return;

    const nameChanged = form.name.trim() !== product.title;
    if (nameChanged && nameCheckState !== "available") {
      setNameCheckState("error");
      setNameCheckModalMessage("변경한 상품명은 중복 체크를 먼저 완료해 주세요.");
      return;
    }

    if (!nameChanged && !isUnchangedNameConfirmed) {
      setUnchangedNameConfirmationAction("submit");
      setIsUnchangedNameConfirmOpen(true);
      return;
    }

    await submitPatch(nameChanged);
  };

  if (!product || !form) {
    return (
      <SiteLayout>
        <section className="promotion-create-page">
          <p className="promotion-form-message">수정할 상품을 찾을 수 없습니다.</p>
          <Link className="product-form-secondary-action" to="/products/my">
            나의 상품으로 이동
          </Link>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="promotion-create-page" aria-labelledby="product-edit-title">
        <header className="promotion-create-header">
          <div>
            <p>상품 &gt; 나의 상품 &gt; 수정</p>
            <div className="promotion-create-title-row">
              <h1 id="product-edit-title">상품 수정</h1>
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
                <div className="product-name-check-row">
                  <div className="promotion-create-input-count">
                    <input required maxLength={80} value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
                    <small>{form.name.length} / 80</small>
                  </div>
                  <button className="product-name-check-button" type="button" disabled={nameCheckState === "checking"} onClick={() => void handleCheckProductName()}>
                    {nameCheckState === "checking" ? "확인 중" : "중복 체크"}
                  </button>
                </div>
                {nameCheckState === "available" ? <small className="product-name-check-status">사용 가능한 상품명입니다.</small> : null}
              </label>
              <label className="promotion-create-field">
                <span>상품 설명</span>
                <div className="promotion-create-input-count">
                  <textarea maxLength={1000} rows={4} value={form.description} onChange={(event) => updateForm("description", event.target.value)} />
                  <small>{form.description.length} / 1000</small>
                </div>
              </label>
              <div className="product-form-two-column">
                <label>
                  <span>카테고리</span>
                  <CommerceSelect ariaLabel="상품 카테고리" options={categoryOptionsFor(form.category)} value={form.category} onChange={updateCategory} />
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
              <ProductTagSelector selectedTags={form.tags} onChange={(tags) => updateForm("tags", tags)} includeDigital={form.type !== "GENERAL"} />
              <p className="promotion-create-help">최소 1개, 최대 3개까지 선택할 수 있습니다.</p>
            </FormSection>

            <FormSection number={3} title="판매 정보">
              <div className="product-form-two-column">
                <label>
                  <span>
                    판매가 <b>*</b>
                  </span>
                  <input required inputMode="numeric" value={form.price} onChange={(event) => updateForm("price", event.target.value)} />
                </label>
                <label>
                  <span>
                    수량 <b>*</b>
                  </span>
                  <input required inputMode="numeric" value={form.quantity} onChange={(event) => updateForm("quantity", event.target.value)} />
                </label>
                {form.type === "GENERAL" ? <ProductOptionFields key={form.category} category={form.category}
                  colors={form.color ? [form.color] : []} sizes={form.size ? [form.size] : []} singleSelection
                  onColorsChange={values => updateForm("color", values[0])}
                  onSizesChange={values => updateForm("size", values[0])} />
                  : <p className="promotion-create-help">디지털 상품은 색상·사이즈 구매 옵션을 저장하지 않습니다.</p>}
                <label>
                  <span>판매 시작일 <b>*</b></span>
                  <input required type="date" value={form.saleStartAt} onChange={(event) => updateSaleStartAt(event.target.value)} />
                </label>
                <label>
                  <span>판매 종료일 <b>*</b></span>
                  <input required min={form.saleStartAt} type="date" value={form.saleEndAt} onChange={(event) => updateForm("saleEndAt", event.target.value)} />
                </label>
              </div>
            </FormSection>

            <FormSection number={4} title="이미지 및 인증 자료">
              <ProductFileUploadFields
                certificateKeys={form.certificateKeys}
                imageKeys={form.imageKeys}
                onCertificateKeysChange={(value) => updateForm("certificateKeys", value)}
                onImageKeysChange={updateImageKeys}
              />
              <div className="product-form-two-column">
                <label>
                  <span>대표 이미지 키</span>
                  <input value={form.coverImageKey} onChange={(event) => updateForm("coverImageKey", event.target.value)} />
                </label>
                <label>
                  <span>인증 자료 공개</span>
                  <CommerceSelect
                    ariaLabel="인증 자료 공개"
                    options={visibilityOptions}
                    value={form.certVisibility}
                    onChange={(value) => updateForm("certVisibility", value)}
                  />
                </label>
              </div>
              <p className="promotion-create-help">이미지를 업로드하면 첫 번째 파일명이 대표 이미지 키로 자동 설정됩니다.</p>
            </FormSection>

            <FormSection number={5} title="검색 설정">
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
                <strong>{form.name.trim() || product.title}</strong>
                <span>{categoryLabels[form.category]}</span>
              </div>
              <dl>
                <div>
                  <dt>설명</dt>
                  <dd>{form.description.trim() || "입력 전"}</dd>
                </div>
                <div>
                  <dt>판매가</dt>
                  <dd>{previewPrice ? `${previewPrice.toLocaleString("ko-KR")}원` : "입력 전"}</dd>
                </div>
                <div>
                  <dt>수량</dt>
                  <dd>{form.quantity || "입력 전"}</dd>
                </div>
                <div>
                  <dt>색상 / 사이즈</dt>
                  <dd>
                    {form.color ?? "선택 전"} / {form.size ? productSizeLabel(form.size) : "선택 전"}
                  </dd>
                </div>
                <div>
                  <dt>대표 이미지</dt>
                  <dd>{form.coverImageKey || "입력 전"}</dd>
                </div>
                <div>
                  <dt>이미지</dt>
                  <dd>{imageList.length ? `${imageList.length}개` : "입력 전"}</dd>
                </div>
                <div>
                  <dt>인증 자료</dt>
                  <dd>{certList.length ? `${certList.length}개` : "입력 전"}</dd>
                </div>
              </dl>
              <div className="product-form-selected-tags">
                {form.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
              <p className="promotion-create-notice">수정 내용은 저장 후 나의 상품 목록에 반영됩니다.</p>
            </section>
            <button type="submit" className="promotion-create-submit" disabled={isSubmitting}>
              {isSubmitting ? "수정 중" : "수정 완료"}
            </button>
            <Link className="product-form-secondary-action" to="/products/my">
              취소
            </Link>
            {message ? (
              <p className="promotion-form-message" role="status">
                {message}
              </p>
            ) : null}
          </aside>
        </form>
        {nameCheckModalMessage ? <ProductNameCheckModal message={nameCheckModalMessage} onClose={() => setNameCheckModalMessage(null)} /> : null}
        {isUnchangedNameConfirmOpen ? (
          <HeaderModal labelledBy="unchanged-product-name-title" onClose={() => setIsUnchangedNameConfirmOpen(false)}>
            <header className="header-modal-header">
              <h2 id="unchanged-product-name-title">상품명 확인</h2>
            </header>
            <div className="header-modal-content">
              <p className="modal-center-message">현재 상품명이 변경되지 않았습니다. 그대로 사용하시겠습니까?</p>
              <ConfirmActionButtons
                confirmLabel="그대로 수정"
                onCancel={() => setIsUnchangedNameConfirmOpen(false)}
                onConfirm={() => {
                  setIsUnchangedNameConfirmOpen(false);
                  setIsUnchangedNameConfirmed(true);
                  setNameCheckState("available");
                  if (unchangedNameConfirmationAction === "submit") {
                    void submitPatch(false);
                  }
                }}
              />
            </div>
          </HeaderModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}

function toEditForm(product: ProductSummary): ProductEditForm {
  return {
    category: product.category,
    certVisibility: "PRIVATE",
    certificateKeys: "",
    color: product.color,
    coverImageKey: product.imageLabel,
    description: `${product.title}의 상품 정보를 수정합니다.`,
    imageKeys: product.imageLabel,
    name: product.title,
    price: "12900",
    quantity: "10",
    saleEndAt: todayAsDateInputValue(),
    saleStartAt: todayAsDateInputValue(),
    searchable: "TRUE",
    size: product.size,
    tags: [...product.tags],
    type: product.type === "ALL" ? "GENERAL" : product.type,
  };
}
