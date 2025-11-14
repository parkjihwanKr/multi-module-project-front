import LabeledRow from "./LabeledRow";
import {
  PRODUCT_MAX_PRICE,
  PRODUCT_MIN_PRICE,
} from "./constants/common";

export default function EditForm({
                                   form,
                                   handleChange,
                                   handleSubmit,
                                   saving,
                                   isOwner,
                                   statusText,
                                 }: any) {
  return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-sm">
  <LabeledRow label="상태">{statusText ?? "—"}</LabeledRow>

  <div>
  <label className="block text-xs font-semibold mb-1">상품명</label>
      <input
  type="text"
  value={form?.name ?? ""}
  onChange={handleChange("name")}
  className="w-full border rounded px-3 py-2 text-sm"
  required
  disabled={!isOwner || saving}
  />
  </div>

  <div>
  <label className="block text-xs font-semibold mb-1">가격</label>
      <input
  type="number"
  min={PRODUCT_MIN_PRICE}
  max={PRODUCT_MAX_PRICE}
  value={form?.price ?? 0}
  onChange={handleChange("price")}
  className="w-full border rounded px-3 py-2 text-sm"
  required
  disabled={!isOwner || saving}
  />
  </div>

  <div>
  <label className="block text-xs font-semibold mb-1">수량</label>
      <input
  type="number"
  min={0}
  value={form?.quantity ?? 0}
  onChange={handleChange("quantity")}
  className="w-full border rounded px-3 py-2 text-sm"
  required
  disabled={!isOwner || saving}
  />
  </div>

  <div className="flex-1 flex flex-col">
  <label className="block text-xs font-semibold mb-1">설명</label>
      <textarea
  value={form?.description ?? ""}
  onChange={handleChange("description")}
  className="w-full border rounded px-3 py-2 text-sm flex-1 min-h-[120px]"
  disabled={!isOwner || saving}
  />
  </div>

  <div className="mt-2 flex justify-end gap-2">
  <button
      type="submit"
  disabled={!isOwner || saving}
  className="px-4 py-2 rounded text-xs font-semibold border bg-black text-white disabled:opacity-60"
      >
      {saving ? "저장 중..." : "수정 요청 보내기"}
      </button>
      </div>
      </form>
);
}
