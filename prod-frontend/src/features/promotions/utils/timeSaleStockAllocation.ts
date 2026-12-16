import type { TimeSaleStockAllocation } from "../types";

export function stockAllocationError(allocations: TimeSaleStockAllocation[]): string {
  if (!allocations.length || allocations.length > 10) return "행사에 사용할 재고 옵션을 1~10개 선택해 주세요.";
  const keys = new Set<string>();
  for (const allocation of allocations) {
    if (!Number.isSafeInteger(allocation.quantity) || allocation.quantity < 1) return "행사 배정 수량은 1 이상의 정수로 입력해 주세요.";
    if ((allocation.color === null) !== (allocation.size === null)) return "색상과 사이즈를 함께 지정해 주세요.";
    const key = JSON.stringify([allocation.color, allocation.size]);
    if (keys.has(key)) return "같은 색상·사이즈 재고는 한 번만 선택해 주세요.";
    keys.add(key);
  }
  return "";
}
