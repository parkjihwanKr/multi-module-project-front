import type { ProductColorCode, ProductSizeCode } from "../constants/types";
import { productColors } from "../constants/productColors";
import { variantStockKey } from "../utils/productVariantStock";
import { productSizeLabel } from "../constants/productOptionPolicies";

type Props = {
  colors: ProductColorCode[];
  sizes: ProductSizeCode[];
  quantities: Record<string, string>;
  onChange: (key: string, value: string) => void;
};

export default function ProductVariantStockFields({ colors, sizes, quantities, onChange }: Props) {
  return (
    <fieldset className="product-variant-selector product-form-full-width">
      <legend>옵션별 초기 수량 <b aria-hidden="true">*</b></legend>
      <p className="product-variant-stock-help">선택한 색상·사이즈 조합마다 수량을 입력해 주세요. 판매하지 않는 조합은 0개로 입력할 수 있습니다.</p>
      <div className="product-variant-stock-grid">
        {colors.flatMap((color) => sizes.map((size) => {
          const key = variantStockKey(color, size);
          return (
            <label key={key}>
              <span>{productColors[color].label} / {productSizeLabel(size)}</span>
              <input required type="number" inputMode="numeric" min="0" step="1" placeholder="0"
                value={quantities[key] ?? ""} onChange={(event) => onChange(key, event.target.value)} />
            </label>
          );
        }))}
      </div>
    </fieldset>
  );
}
