type ModalPaginationProps = {
  ariaLabel: string;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export default function ModalPagination({
  ariaLabel,
  currentPage,
  totalPages,
  onPageChange,
}: ModalPaginationProps) {
  const normalizedTotalPages = Math.max(1, totalPages);
  const normalizedCurrentPage = Math.min(Math.max(1, currentPage), normalizedTotalPages);

  const moveToPage = (page: number) => {
    onPageChange(Math.min(Math.max(1, page), normalizedTotalPages));
  };

  return (
    <nav className="modal-pagination" aria-label={ariaLabel}>
      <button
        type="button"
        onClick={() => moveToPage(normalizedCurrentPage - 1)}
        disabled={normalizedCurrentPage === 1}
      >
        이전
      </button>
      <span aria-current="page">
        {normalizedCurrentPage} / {normalizedTotalPages}
      </span>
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
