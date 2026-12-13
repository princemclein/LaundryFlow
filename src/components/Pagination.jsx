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
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3"
    >
      <p className="text-sm text-muted" aria-live="polite">
        Showing {firstItem}–{lastItem} of {itemCount} {itemLabel}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          Rows per page
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-heading"
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
        <span className="text-sm text-muted">
          Page {currentPage} of {pageCount}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === pageCount}
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </nav>
  );
}
