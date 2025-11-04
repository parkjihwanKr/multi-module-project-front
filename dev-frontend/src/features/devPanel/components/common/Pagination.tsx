import React from "react";

export type PaginationProps = {
  page: number;
  totalPages?: number;
  canPrev: boolean;
  canNext: boolean;
  loading?: boolean;
  onPrev: () => void;
  onNext: () => void;
  onChangePage?: (page: number) => void; // 선택: 숫자 점프 용도
  className?: string;
};

export default function Pagination({
  page,
  totalPages,
  canPrev,
  canNext,
  loading,
  onPrev,
  onNext,
  onChangePage,
  className,
}: PaginationProps) {
  return (
      <nav
          className={`flex items-center gap-2 justify-center ${className ?? ""}`}
          aria-label="Pagination"
      >
        <button
            type="button"
            className="px-3 py-1 border rounded disabled:opacity-50"
            onClick={onPrev}
            disabled={!canPrev || !!loading}
            aria-label="이전 페이지"
        >
          이전
        </button>

        <div className="text-sm">
          페이지{" "}
          <strong aria-live="polite">{page}</strong>
          {totalPages ? <> / {totalPages}</> : null}
        </div>

        <button
            type="button"
            className="px-3 py-1 border rounded disabled:opacity-50"
            onClick={onNext}
            disabled={!canNext || !!loading}
            aria-label="다음 페이지"
        >
          다음
        </button>

        {loading && <span className="text-sm opacity-70">불러오는 중…</span>}

        {/* 선택: 바로 점프 */}
        {onChangePage && totalPages && totalPages > 1 && (
            <label className="ml-2 text-xs flex items-center gap-1">
              이동:
              <input
                  type="number"
                  min={1}
                  max={totalPages}
                  defaultValue={page}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const v = Number((e.target as HTMLInputElement).value);
                      if (!Number.isNaN(v)) onChangePage?.(v);
                    }
                  }}
                  className="w-16 px-2 py-1 border rounded"
                  aria-label="페이지 번호 입력"
              />
            </label>
        )}
      </nav>
  );
}
