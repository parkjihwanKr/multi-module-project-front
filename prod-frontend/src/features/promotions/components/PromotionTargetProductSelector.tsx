import type { ReactNode } from "react";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import FallbackImage from "../../../components/FallbackImage";
import FormSection from "../../../components/FormSection";
import type { ProductSummary } from "../../products/types";
import { toPublicProductImageUrl } from "../../products/utils/productImage";
import type { PromotionTargetCatalogType } from "../api/getPromotionTargetProducts";

type PromotionTargetProductSelectorProps = {
  products: ProductSummary[];
  selectedProductIds: string[];
  isLoading: boolean;
  message: string;
  targetType: PromotionTargetCatalogType;
  onTargetTypeChange: (type: PromotionTargetCatalogType) => void;
  onToggle: (productId: string) => void;
  children?: ReactNode;
};

export default function PromotionTargetProductSelector({
  products,
  selectedProductIds,
  isLoading,
  message,
  targetType,
  onTargetTypeChange,
  onToggle,
  children,
}: PromotionTargetProductSelectorProps) {
  const selectedProducts = products.filter((product) => selectedProductIds.includes(product.id));
  const selectedProduct = selectedProducts[0];
  const targetLabel = getTargetLabel(targetType);

  return (
    <FormSection
      number={2}
      title="대상 상품 선택"
      headerAction={
        <label className="promotion-target-type-select">
          <span className="sr-only">대상 유형</span>
          <select value={targetType} onChange={(event) => onTargetTypeChange(event.target.value as PromotionTargetCatalogType)}>
            <option value="PRODUCT">상품</option>
            <option value="EMOJI">이모지</option>
            <option value="MEME_EMOJI">밈모지</option>
          </select>
        </label>
      }
    >
      <div className="promotion-create-product-toolbar">
        <span>{targetLabel} 명 <b>*</b></span>
        <strong>{selectedProduct ? "1개 선택" : "선택 전"}</strong>
      </div>
      <div className="promotion-create-product-options" role="group" aria-label={`나의 ${targetLabel} 선택`}>
        {isLoading ? <p role="status">대상 {targetLabel}을 불러오는 중입니다.</p> : null}
        {message ? <p className="promotion-form-message" role="alert">{message}</p> : null}
        {!isLoading && !message && !products.length ? (
          <p className="promotion-create-product-options-empty">선택 가능한 판매 {targetLabel}이 없습니다.</p>
        ) : null}
        {!isLoading && !message && products.map((product) => {
          const isSelected = selectedProductIds.includes(product.id);
          return (
            <div key={product.id} className={`promotion-create-product-option${isSelected ? " is-selected" : ""}`}>
              <label className="promotion-create-product-checkbox">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggle(product.id)}
                  aria-label={`${product.title} 선택`}
                />
                <span className="promotion-create-product-check" aria-hidden="true">{isSelected ? "✓" : ""}</span>
              </label>
              <div className="promotion-create-product-info">
                <strong>{product.title}</strong>
                <small>{targetLabel} · {product.id}</small>
                <small>{formatSalePeriod(product.saleStartAt, product.saleEndAt)}</small>
              </div>
            </div>
          );
        })}
      </div>
      <div className="promotion-create-product-preview">
          <FallbackImage
            src={toPublicProductImageUrl(selectedProduct?.thumbnailImageKey)}
            fallbackSrc={shoppingCat}
            alt={selectedProduct ? `${selectedProduct.title} 대표 이미지` : "대상 이미지 없음"}
          />
          <div>
            <strong>{selectedProduct?.title ?? `${targetLabel}을 선택해 주세요`}</strong>
            <span>{selectedProduct ? formatSalePeriod(selectedProduct.saleStartAt, selectedProduct.saleEndAt) : `나의 ${targetLabel} 목록에서 대상을 선택할 수 있습니다.`}</span>
          </div>
          <span className="promotion-create-selected-count">{selectedProduct ? "선택됨" : "선택 전"}</span>
      </div>
      {children}
    </FormSection>
  );
}

function formatSalePeriod(saleStartAt: string | null | undefined, saleEndAt: string | null | undefined) {
  if (!saleStartAt || !saleEndAt) return "판매 기간 정보 없음";
  const format = (value: string) => new Intl.DateTimeFormat("ko-KR", {
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(value)).replace(/\.$/, "");
  return `${format(saleStartAt)} ~ ${format(saleEndAt)}`;
}

function getTargetLabel(type: PromotionTargetCatalogType): string {
  if (type === "EMOJI") return "이모지";
  if (type === "MEME_EMOJI") return "밈모지";
  return "상품";
}
