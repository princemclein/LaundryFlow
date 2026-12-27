export default function Pagination({
  ariaLabel,
  currentPage,
  itemCount,
  itemLabel,
  onPageChange,
  onPageSizeChange,
  pageCount,
  pageSize,
}) {
  const firstItem = itemCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, itemCount);

  return (
    <nav
      aria-label={ariaLabel}
      className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5"
    >
      <p className="text-sm text-muted" aria-live="polite">
        Showing {firstItem}–{lastItem} of {itemCount} {itemLabel}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          Rows per page
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-11 rounded-lg border border-border bg-background px-2 text-base text-heading sm:h-9 sm:text-sm"
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
        <span className="text-sm text-muted">
          Page {currentPage} of {pageCount}
        </span>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="min-h-11 rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-background disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === pageCount}
            className="min-h-11 rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-background disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
          >
            Next
          </button>
        </div>
      </div>
    </nav>
  );
}
