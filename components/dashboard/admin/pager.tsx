export function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const btn = "rounded-xl border border-line-strong px-3.5 py-2 font-semibold disabled:opacity-40";
  return (
    <div className="flex items-center justify-end gap-2 text-sm">
      <span className="mr-auto text-muted">
        Page {page} of {totalPages}
      </span>
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className={btn}>
        Previous
      </button>
      <button type="button" disabled={page >= totalPages} onClick={() => onPage(page + 1)} className={btn}>
        Next
      </button>
    </div>
  );
}
