export default function Pagination({ page, totalPages, total, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="admin-pagination">
      <span>
        Page {page} of {totalPages} ({total} total)
      </span>
      <div className="admin-pagination-btns">
        <button
          type="button"
          className="admin-btn admin-btn-outline admin-btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-outline admin-btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
