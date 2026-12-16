import { useEffect, useRef, useState } from "react";
import Checkbox from "../../../components/Checkbox";
import { useAuth } from "../../auth/hooks/useAuth";
import type { ProductStockVariant } from "../../products/api/productDetails";
import { productColors } from "../../products/constants/productColors";
import type { ProductColorCode } from "../../products/constants/types";
import { productSizeLabel } from "../../products/constants/productOptionPolicies";
import { getTimeSaleProductStock } from "../api/getTimeSaleProductStock";
import type { TimeSaleStockAllocation } from "../types";

type Props = { productId: string; value: TimeSaleStockAllocation[]; onChange: (value: TimeSaleStockAllocation[]) => void };

export default function TimeSaleStockAllocationFields({ productId, value, onChange }: Props) {
  const { authorize } = useAuth();
  const [variants, setVariants] = useState<ProductStockVariant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [retry, setRetry] = useState(0);
  const change = useRef(onChange);
  change.current = onChange;

  useEffect(() => {
    let active = true;
    setVariants([]);
    change.current([]);
    setIsLoading(true);
    setMessage("");
    void authorize((token) => getTimeSaleProductStock(productId, token)).then((stocks) => {
      if (active) setVariants(stocks);
    }).catch(() => {
      if (active) setMessage("재고를 불러오지 못했습니다. 다시 조회해 주세요.");
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [productId, authorize, retry]);

  return <fieldset className="promotion-time-sale-stock">
    <legend>행사 재고 선택 <b aria-hidden="true">*</b></legend>
    <p className="promotion-create-help">최대 10개 옵션 선택 · 현재 {value.length}개 선택</p>
    {isLoading ? <p role="status">재고 조회 중입니다.</p> : null}
    {message ? <div role="alert"><p>{message}</p><button type="button" onClick={() => setRetry((current) => current + 1)}>재고 다시 조회</button></div> : null}
    {!isLoading && !message && !variants.length ? <p role="status">선택 가능한 재고가 없습니다.</p> : null}
    <div className="promotion-time-sale-stock-options">
      {variants.map((variant) => {
        const { color, size, availableQty } = variant;
        const selected = value.find((item) => item.color === color && item.size === size);
        const optionLabel = `${productColors[color as ProductColorCode]?.label ?? color} / ${productSizeLabel(size)}`;
        const rest = value.filter((item) => item.color !== color || item.size !== size);
        return <div key={variant.inventoryId} className={`promotion-time-sale-stock-option${selected ? " is-selected" : ""}`}>
          <label className="promotion-time-sale-stock-choice">
            <Checkbox checked={Boolean(selected)} disabled={availableQty === 0 || (!selected && value.length >= 10)}
              onChange={(event) => onChange(event.target.checked ? [...rest, { color, size, quantity: 1 }] : rest)} />
            <span>{optionLabel}<small>판매 가능 {availableQty.toLocaleString("ko-KR")}개</small></span>
          </label>
          <label className="promotion-time-sale-stock-quantity">
            <span>행사 배정 수량</span>
            <input aria-label={`${optionLabel} 행사 배정 수량`} type="number" inputMode="numeric" min={1}
              max={availableQty} step={1} disabled={!selected} required={Boolean(selected)} value={selected?.quantity ?? ""}
              onChange={(event) => {
                const quantity = Number(event.target.value);
                if (!selected || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > availableQty) return;
                onChange([...rest, { color, size, quantity }]);
              }} />
          </label>
        </div>;
      })}
    </div>
  </fieldset>;
}
