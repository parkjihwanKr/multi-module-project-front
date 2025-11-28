import React, {useMemo, useState} from "react";
import LabeledRow from "./LabeledRow.tsx";
import SelectProviderModal, {Provider} from "../orders/SelectProviderModal";

type Props = {
  /** 레이아웃 높이(패널 높이와 일치) */
  height: number;

  /** 상단(top) 섹션 표시용 */
  productName?: string | null;
  statusText?: string | null;
  ownerNickname?: string | null;
  unitPrice: number | null | undefined;

  /** 재고 수량(최대치). null/undefined면 무제한 */
  stock?: number | null;

  /** 권한/동작 */
  isOwner?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;

  /** 결제수단까지 포함해서 주문을 처리하고 싶을 때 */
  onOrder?: (qty: number, provider: Provider) => void;

  /** 수량 변경을 바깥으로 올리고 싶을 때 */
  onChangeQty?: (qty: number) => void;
};

export default function DetailsSidebar({
  height,
  productName,
  statusText,
  ownerNickname,
  unitPrice,
  stock,
  isOwner,
  onEdit,
  onDelete,
  onOrder,
  onChangeQty,
}: Props) {
  const POLICY_MAX = 100;
  const stockMax =
      typeof stock === "number" && stock > 0 ? stock : Infinity;
  const maxQty = Math.min(
      POLICY_MAX,
      Number.isFinite(stockMax) ? (stockMax as number) : POLICY_MAX
  );

  const [qty, setQty] = useState<number>(1);
  const [openSelectProvider, setOpenSelectProvider] = useState(false);

  const canDec = qty > 1;
  const canInc = qty < maxQty;

  const fmt = (n: number) => n.toLocaleString();

  const total = useMemo(() => {
    if (typeof unitPrice !== "number" || Number.isNaN(unitPrice)) return null;
    return unitPrice * qty;
  }, [unitPrice, qty]);

  const handleInc = () => {
    setQty((q) => {
      const next = Math.min(q + 1, maxQty);
      onChangeQty?.(next);
      return next;
    });
  };

  const handleDec = () => {
    setQty((q) => {
      const next = Math.max(1, q - 1);
      onChangeQty?.(next);
      return next;
    });
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.currentTarget.value.replace(/\D/g, "");
    const val = raw === "" ? 1 : Math.max(1, parseInt(raw, 10));
    const bounded = Math.min(val, maxQty);
    setQty(bounded);
    onChangeQty?.(bounded);
  };

  /** 주문 버튼 클릭 → 결제수단 선택 모달 오픈 */
  const handleOrder = () => {
    if (!onOrder) return;
    if (qty <= 0) {
      alert("상품 수량은 양수로만 설정 가능합니다.");
      return;
    }
    setOpenSelectProvider(true);
  };

  /** 모달에서 결제수단 선택 시 호출 (TOSS만 넘어옴) */
  const handleSelectProvider = (provider: Provider) => {
    if (!onOrder) return;
    onOrder(qty, provider);
  };

  return (
      <>
        {/* 사이드바 본문 */}
        <aside
            className="border rounded-xl p-3 flex flex-col gap-3 h-full"
            style={{ height }}
        >
          {/* Top Sidebar */}
          <div className="space-y-2">
            {/* 상품명 */}
            {productName && (
                <div
                    className="text-center text-2xl font-bold truncate pt-2"
                    title={productName}
                >
                  {productName}
                </div>
            )}
            {/* 소유자 닉네임 */}
            {ownerNickname && (
                <LabeledRow label="소유자">{ownerNickname}</LabeledRow>
            )}
            {/* 가격 */}
            <LabeledRow label="가격">
              {typeof unitPrice === "number" ? `${fmt(unitPrice)} 원` : "—"}
            </LabeledRow>
            {/* 상태 */}
            <LabeledRow label="상태">{statusText ?? "—"}</LabeledRow>
          </div>

          {/* Bottom Sidebar */}
          <div className="mt-1 space-y-2">
            {/* 수량 컨트롤 */}
            <div className="py-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">수량</span>
                <div className="flex items-center gap-2">
                  <input
                      inputMode="numeric"
                      pattern="\d*"
                      value={qty}
                      onChange={handleInput}
                      className="w-20 px-2 py-1 border rounded text-right"
                      aria-label="수량 입력"
                  />
                  <button
                      type="button"
                      onClick={handleDec}
                      disabled={!canDec}
                      className="px-2 py-1 border rounded disabled:opacity-40"
                      aria-label="수량 감소"
                  >
                    −
                  </button>
                  <button
                      type="button"
                      onClick={handleInc}
                      disabled={!canInc}
                      className="px-2 py-1 border rounded disabled:opacity-40"
                      aria-label="수량 증가"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* 최대치 안내: 재고/정책 병행 */}
              <div className="mt-1 text-xs text-gray-500 text-right">
                최대 {fmt(maxQty)}개
                {Number.isFinite(stockMax)
                    ? " (재고/정책 적용)"
                    : " (정책 한도 100개)"}
              </div>
            </div>

            {/* 합계 금액 */}
            <LabeledRow label="합계">
              {typeof total === "number" ? <strong>{fmt(total)} 원</strong> : "—"}
            </LabeledRow>

            {/* 버튼: 가운데 정렬 + 3x1 그리드, 폭 80% */}
            <div className="mt-3 flex justify-center">
              <div className="grid grid-cols-1 gap-2 w-[80%]">
                {isOwner ? (
                    <>
                      <button
                          type="button"
                          onClick={onEdit}
                          className="px-3 py-2 border rounded"
                      >
                        수정
                      </button>
                      <button
                          type="button"
                          onClick={onDelete}
                          className="px-3 py-2 border rounded"
                      >
                        삭제
                      </button>
                      <button
                          type="button"
                          onClick={handleOrder}
                          className="px-3 py-2 border rounded"
                          disabled={typeof unitPrice !== "number"}
                      >
                        주문
                      </button>
                    </>
                ) : (
                    <>
                      {/* 비소유자는 주문만 노출 */}
                      <button
                          type="button"
                          onClick={handleOrder}
                          className="px-3 py-2 border rounded"
                          disabled={typeof unitPrice !== "number"}
                      >
                        주문
                      </button>
                    </>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* 결제수단 선택 모달 */}
        <SelectProviderModal
            open={openSelectProvider}
            onClose={() => setOpenSelectProvider(false)}
            onSelect={handleSelectProvider}
        />
      </>
  );
}
