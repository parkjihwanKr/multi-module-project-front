export function formatOrderAmount(value: string | number | null | undefined): string {
  const amount = String(value ?? "0");
  const match = /^(\d+)(?:\.(\d+))?$/.exec(amount);
  if (!match) return "-";
  const integer = BigInt(match[1]).toLocaleString("ko-KR");
  const fraction = match[2]?.replace(/0+$/, "");
  return fraction ? `${integer}.${fraction}` : integer;
}

export function sumOrderAmounts(values: string[]): string {
  const parts = values.map((value) => {
    const match = /^(\d+)(?:\.(\d+))?$/.exec(value);
    if (!match) throw new Error("주문 금액 형식이 올바르지 않습니다.");
    return { integer: match[1], fraction: match[2] ?? "" };
  });
  const scale = Math.max(0, ...parts.map((part) => part.fraction.length));
  const total = parts.reduce((sum, part) => sum + BigInt(part.integer + part.fraction.padEnd(scale, "0")), BigInt(0));
  if (!scale) return total.toString();
  const digits = total.toString().padStart(scale + 1, "0");
  return `${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

export function toPaymentAmount(value: string): number {
  if (!/^\d+(?:\.0+)?$/.test(value)) throw new Error("결제 금액은 양의 정수여야 합니다.");
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error("결제 가능한 금액 범위를 초과했습니다.");
  return amount;
}
