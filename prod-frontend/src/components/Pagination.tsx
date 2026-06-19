import { useEffect, useState } from "react";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  ariaLabel: string;
  onPageChange: (page: number) => void;
};

export default function Pagination({ currentPage, totalPages, ariaLabel, onPageChange }: PaginationProps) {
  const normalizedTotalPages = Math.max(1, totalPages);
  const normalizedCurrentPage = Math.min(Math.max(1, currentPage), normalizedTotalPages);
  const [pageInput, setPageInput] = useState(String(normalizedCurrentPage));

  useEffect(() => {
    setPageInput(String(normalizedCurrentPage));
  }, [normalizedCurrentPage]);

  const moveToPage = (page: number) => {
    const nextPage = Math.min(Math.max(1, page), normalizedTotalPages);
    onPageChange(nextPage);
    setPageInput(String(nextPage));
  };

  const submitPageInput = () => {
    const nextPage = Number(pageInput);

    if (!Number.isInteger(nextPage)) {
      setPageInput(String(normalizedCurrentPage));
      return;
    }

    moveToPage(nextPage);
  };

  return (
    <nav className="pagination" aria-label={ariaLabel}>
      <button
        type="button"
        onClick={() => moveToPage(normalizedCurrentPage - 1)}
        disabled={normalizedCurrentPage === 1}
      >
        이전
      </button>
      <label className="pagination-page-control">
        <span className="sr-only">현재 페이지</span>
        <input
          aria-label="현재 페이지"
          inputMode="numeric"
          min={1}
          max={normalizedTotalPages}
          type="number"
          value={pageInput}
          onBlur={submitPageInput}
          onChange={(event) => setPageInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
        />
        <span aria-hidden="true">/</span>
        <strong>{normalizedTotalPages}</strong>
      </label>
      <button
        type="button"
        onClick={() => moveToPage(normalizedCurrentPage + 1)}
        disabled={normalizedCurrentPage === normalizedTotalPages}
      >
        다음
      </button>
    </nav>
  );
}
