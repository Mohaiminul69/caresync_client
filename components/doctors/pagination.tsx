import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Page numbers to show: first, last, and the current page with its neighbours. */
function pageList(current: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1]! > 1 ? ["gap" as const, p] : [p]));
}

const box =
  "flex size-11 items-center justify-center rounded-xl border font-semibold";

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const arrow = (target: number, label: string, icon: React.ReactNode) =>
    target < 1 || target > totalPages ? (
      <span aria-hidden className={cn(box, "border-line-strong text-muted/60")}>
        {icon}
      </span>
    ) : (
      <Link href={hrefFor(target)} aria-label={label} className={cn(box, "border-line-strong bg-card text-ink hover:bg-soft")}>
        {icon}
      </Link>
    );

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 pt-3">
      <span className="text-sm text-muted">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-1.5">
        {arrow(page - 1, "Previous page", <ChevronLeft aria-hidden className="size-4.5" />)}
        {pageList(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <span key={`gap-${i}`} className="flex h-11 w-8 items-center justify-center text-muted">
              …
            </span>
          ) : (
            <Link
              key={p}
              href={hrefFor(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                box,
                p === page
                  ? "border-brand bg-brand text-white"
                  : "border-line-strong bg-card text-ink hover:bg-soft"
              )}
            >
              {p}
            </Link>
          )
        )}
        {arrow(page + 1, "Next page", <ChevronRight aria-hidden className="size-4.5" />)}
      </div>
    </nav>
  );
}
