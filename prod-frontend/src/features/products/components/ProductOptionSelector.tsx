import type { ProductDetail } from "../api/productDetails";
import { productColorLabel, purchaseOptions, selectedProductStock } from "../utils/productPurchaseOptions";

type Props = {
  product: ProductDetail;
  color: string;
  size: string;
  onChange: (color: string, size: string) => void;
  disabled?: boolean;
  showStock?: boolean;
};

export default function ProductOptionSelector({ product, color, size, onChange, disabled, showStock = true }: Props) {
  if (product.kind !== "product") return null;
  const options = purchaseOptions(product);
  if (!options.colors.length && !options.sizes.length) return null;
  const stock = selectedProductStock(product, color, size);
  return <div className="product-option-selector">
    {options.colors.length ? <label>색상<select className="commerce-select" value={color} disabled={disabled}
      onChange={(event) => {
        const nextColor = event.target.value;
        const nextSize = size && selectedProductStock(product, nextColor, size) === 0 ? "" : size;
        onChange(nextColor, nextSize);
      }}>
      <option value="">색상 선택</option>
      {options.colors.map((value) => {
        const soldOut = product.variants?.length && !product.variants.some((variant) => variant.color === value && (variant.availableQty ?? variant.quantity) > 0);
        return <option key={value} value={value} disabled={Boolean(soldOut)}>{productColorLabel(value)}{soldOut ? " (품절)" : ""}</option>;
      })}
    </select></label> : null}
    {options.sizes.length ? <label>사이즈<select className="commerce-select" value={size} disabled={disabled} onChange={(event) => onChange(color, event.target.value)}>
      <option value="">사이즈 선택</option>
      {options.sizes.map((value) => {
        const soldOut = color && selectedProductStock(product, color, value) === 0;
        return <option key={value} value={value} disabled={Boolean(soldOut)}>{value}{soldOut ? " (품절)" : ""}</option>;
      })}
    </select></label> : null}
    {showStock && color && size && stock !== undefined ? <small role="status">{stock > 0 ? `주문 가능 ${stock.toLocaleString("ko-KR")}개` : "선택한 옵션은 품절입니다."}</small> : null}
  </div>;
}
