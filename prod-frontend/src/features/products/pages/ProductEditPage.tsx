import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import productBoxIcon from "../../../asset/icon/products/product-box.svg";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { patchProduct } from "../api/patchProduct";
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
import { products } from "../constants/mockProducts";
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
  color: ProductColorCode;
  coverImageKey: string;
  description: string;
  imageKeys: string;
  name: string;
  price: string;
  quantity: string;
  searchable: SearchableOption;
  size: ProductSizeCode;
  tags: ProductTagCode[];
  type: ProductTypeEditableCode;
};

export default function ProductEditPage() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [form, setForm] = useState<ProductEditForm | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const foundProduct = products.find((item) => item.id === productId) ?? null;
    setProduct(foundProduct);
    setForm(foundProduct ? toEditForm(foundProduct) : null);
  }, [productId]);

  const imageList = useMemo(() => splitCsv(form?.imageKeys ?? ""), [form?.imageKeys]);
  const certList = useMemo(() => splitCsv(form?.certificateKeys ?? ""), [form?.certificateKeys]);
  const previewPrice = Number(form?.price.replaceAll(",", "") ?? 0) || 0;

  const updateForm = <K extends keyof ProductEditForm>(key: K, value: ProductEditForm[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!productId || !form) {
      return;
    }

    const imageKeyList = splitCsv(form.imageKeys);
    const certificateKeyList = splitCsv(form.certificateKeys);
    const coverImageKey = imageKeyList[0] ?? form.coverImageKey.trim();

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
      await patchProduct(productId, {
        category: form.category,
        certificateKeyList,
        color: form.color,
        coverImageKey,
        description: form.description.trim(),
        imageKeyList,
        isCertVisibility: form.certVisibility === "PUBLIC",
        name: form.name.trim(),
        price: form.price.trim(),
        productTags: form.tags,
        quantity: Number(form.quantity) || undefined,
        searchable: form.searchable === "TRUE",
        size: form.size,
        type: form.type,
      });
      navigate("/products/my");
    } catch {
      setMessage("상품 수정에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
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
                <div className="promotion-create-input-count">
                  <input required maxLength={80} value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
                  <small>{form.name.length} / 80</small>
                </div>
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
                  <input required inputMode="numeric" value={form.price} onChange={(event) => updateForm("price", event.target.value)} />
                </label>
                <label>
                  <span>
                    수량 <b>*</b>
                  </span>
                  <input required inputMode="numeric" value={form.quantity} onChange={(event) => updateForm("quantity", event.target.value)} />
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
                    {form.color} / {form.size}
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
    searchable: "TRUE",
    size: product.size,
    tags: [...product.tags],
    type: product.type === "ALL" ? "GENERAL" : product.type,
  };
}
