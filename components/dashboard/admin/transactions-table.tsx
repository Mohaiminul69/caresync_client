"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Pager } from "@/components/dashboard/admin/pager";
import { ApiError, apiDownload, apiFetch } from "@/lib/api";
import { card, tabClass, td, th, type AdminPayment } from "@/lib/admin";
import { formatTaka } from "@/lib/appointments";
import type { Page } from "@/lib/doctors";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "refunded", label: "Refunded" },
] as const;
type Filter = (typeof FILTERS)[number]["value"];

function badge(p: AdminPayment): [string, string] {
  if (p.refundDue) return ["Refund due", "bg-soft text-body"];
  if (p.status === "paid") return ["Paid", "bg-success-bg text-success-ink"];
  if (p.status === "failed") return ["Failed", "bg-[#FDECEC] text-[#B42318]"];
  if (p.status === "cancelled") return ["Cancelled", "bg-soft text-body"];
  return ["Unpaid", "bg-[#FFF6E5] text-[#8A5A00]"];
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

export function TransactionsTable({ version }: { version: number }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<AdminPayment> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<Page<AdminPayment>>(`/admin/payments?filter=${filter}&page=${page}&limit=10`)
      .then((res) => active && (setResult(res), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load transactions."));
    return () => {
      active = false;
    };
  }, [filter, page, version]);

  const exportCsv = async () => {
    setExporting(true);
    try {
      await apiDownload(`/admin/payments/export?filter=${filter}`, `caresync-transactions-${filter}.csv`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <section id="transactions" className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-bold">Transaction audit</h2>
          <div className="text-sm text-muted">All payments processed through SSLCommerz (sandbox)</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={f.value === filter}
              onClick={() => (setFilter(f.value), setPage(1))}
              className={tabClass(f.value === filter)}
            >
              {f.label}
            </button>
          ))}
          <button
            type="button"
            onClick={exportCsv}
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-[10px] border border-line-strong px-3.5 py-2 text-sm font-semibold disabled:opacity-60"
          >
            <Download aria-hidden className="size-4" />
            {exporting ? "Exporting…" : "Export CSV"}
          </button>
        </div>
      </div>
      {error ? (
        <p className="text-body">{error}</p>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border border-line">
          <table className="w-full min-w-240 border-separate border-spacing-0">
            <thead>
              <tr>
                <th scope="col" className={th}>Transaction ID</th>
                <th scope="col" className={th}>Booking ref</th>
                <th scope="col" className={th}>Patient</th>
                <th scope="col" className={th}>Doctor</th>
                <th scope="col" className={cn(th, "text-right")}>Amount</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={th}>Time</th>
              </tr>
            </thead>
            <tbody>
              {result?.data.length === 0 && (
                <tr>
                  <td colSpan={7} className={cn(td, "text-center text-muted")}>
                    No transactions here.
                  </td>
                </tr>
              )}
              {result?.data.map((p) => {
                const [label, cls] = badge(p);
                return (
                  <tr key={p.tranId}>
                    <td className={cn(td, "font-mono text-[13px]")}>{p.tranId}</td>
                    <td className={td}>{p.ref}</td>
                    <td className={td}>{p.patientName ?? "—"}</td>
                    <td className={td}>{p.doctorName ?? "—"}</td>
                    <td className={cn(td, "text-right font-semibold")}>{formatTaka(p.amount)}</td>
                    <td className={td}>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", cls)}>{label}</span>
                    </td>
                    <td className={td}>{when(p.paidAt ?? p.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pager page={page} totalPages={result.meta.totalPages} onPage={setPage} />}
    </section>
  );
}
