"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ApiError, apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/appointments";
import type { Page } from "@/lib/doctors";
import { methodLabel, type Payment } from "@/lib/payments";
import { cn } from "@/lib/utils";

function badge(p: Payment) {
  if (p.refundDue) return { label: "Refund due", className: "bg-soft text-body" };
  if (p.status === "paid") return { label: "Paid", className: "bg-success-bg text-success-ink" };
  if (p.status === "failed") return { label: "Failed", className: "bg-[#FEF3F2] text-[#B42318]" };
  return { label: "Cancelled", className: "bg-soft text-body" };
}

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" });

const th = "bg-canvas px-4 py-3.5 text-left text-sm font-semibold text-muted";
const td = "border-t border-line px-4 py-3.5 text-sm";

export function PaymentHistory({ version }: { version: number }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<Payment> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<Page<Payment>>(`/payments?page=${page}&limit=10`)
      .then((res) => active && (setResult(res), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load payments."));
    return () => {
      active = false;
    };
  }, [page, version]);

  return (
    <section id="payments" className="flex scroll-mt-6 flex-col gap-4 rounded-[22px] border border-line bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[21px] font-bold">Payment History</h2>
        <span className="text-sm text-muted">All payments are processed by SSLCommerz (sandbox)</span>
      </div>

      {error ? (
        <p className="text-body">{error}</p>
      ) : result && result.data.length === 0 ? (
        <p className="py-4 text-muted">No payments yet. Payments appear here after checkout.</p>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border border-line">
          <table className="w-full min-w-190 border-separate border-spacing-0">
            <thead>
              <tr>
                <th scope="col" className={th}>Date</th>
                <th scope="col" className={th}>Transaction ID</th>
                <th scope="col" className={th}>Doctor</th>
                <th scope="col" className={cn(th, "text-right")}>Amount</th>
                <th scope="col" className={th}>Method</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={th}>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {(result?.data ?? []).map((p) => {
                const b = badge(p);
                return (
                  <tr key={p.tranId}>
                    <td className={td}>{day(p.paidAt ?? p.createdAt)}</td>
                    <td className={cn(td, "font-mono text-[13px]")}>{p.tranId}</td>
                    <td className={td}>{p.doctorName ?? p.ref}</td>
                    <td className={cn(td, "text-right font-semibold")}>{formatTaka(p.amount)}</td>
                    <td className={td}>{p.status === "paid" ? methodLabel(p.method).replace(" via SSLCommerz", "") : "—"}</td>
                    <td className={td}>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", b.className)}>{b.label}</span>
                    </td>
                    <td className={td}>
                      {p.status === "paid" ? (
                        <Link href={`/dashboard/patient/receipts/${p.tranId}`} className="font-semibold text-brand-ink">
                          View / PDF
                        </Link>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {result && result.meta.totalPages > 1 && (
        <div className="flex justify-end gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-xl border border-line-strong px-3.5 py-2 font-semibold disabled:opacity-40">
            Previous
          </button>
          <button type="button" disabled={page >= result.meta.totalPages} onClick={() => setPage(page + 1)} className="rounded-xl border border-line-strong px-3.5 py-2 font-semibold disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </section>
  );
}
