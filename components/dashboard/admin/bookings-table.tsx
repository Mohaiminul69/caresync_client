"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { Pager } from "@/components/dashboard/admin/pager";
import { ApiError, apiFetch } from "@/lib/api";
import { card, tabClass, td, th } from "@/lib/admin";
import { STATUS_META, formatTaka, type Appointment, type AppointmentStatus } from "@/lib/appointments";
import type { Page } from "@/lib/doctors";
import { formatDate, formatTime } from "@/lib/time";
import { cn } from "@/lib/utils";

const FILTERS: { label: string; status: AppointmentStatus | "" }[] = [
  { label: "All", status: "" },
  { label: "Pending", status: "pending" },
  { label: "Confirmed", status: "confirmed" },
  { label: "Completed", status: "completed" },
  { label: "Cancelled", status: "cancelled" },
];

export function BookingsTable({ version }: { version: number }) {
  const [status, setStatus] = useState<AppointmentStatus | "">("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<Appointment> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) params.set("status", status);
    if (query) params.set("search", query);
    apiFetch<Page<Appointment>>(`/appointments?${params}`)
      .then((res) => active && (setResult(res), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load bookings."));
    return () => {
      active = false;
    };
  }, [status, query, page, version]);

  return (
    <section id="bookings" className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-bold">All bookings</h2>
          {result && <div className="text-sm text-muted">{result.meta.total.toLocaleString("en-IN")} appointments</div>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              aria-pressed={f.status === status}
              onClick={() => (setStatus(f.status), setPage(1))}
              className={tabClass(f.status === status)}
            >
              {f.label}
            </button>
          ))}
          <label className="flex min-h-10 items-center gap-2 rounded-[10px] border border-line-strong px-3 text-sm">
            <span className="sr-only">Search bookings</span>
            <Search aria-hidden className="size-4 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ref, patient or doctor"
              className="w-40 bg-transparent outline-none"
            />
          </label>
        </div>
      </div>
      {error ? (
        <p className="text-body">{error}</p>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border border-line">
          <table className="w-full min-w-225 border-separate border-spacing-0">
            <thead>
              <tr>
                <th scope="col" className={th}>Ref</th>
                <th scope="col" className={th}>Patient</th>
                <th scope="col" className={th}>Doctor</th>
                <th scope="col" className={th}>When</th>
                <th scope="col" className={th}>Mode</th>
                <th scope="col" className={cn(th, "text-right")}>Total</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={th}>Payment</th>
              </tr>
            </thead>
            <tbody>
              {result?.data.length === 0 && (
                <tr>
                  <td colSpan={8} className={cn(td, "text-center text-muted")}>
                    No bookings found.
                  </td>
                </tr>
              )}
              {result?.data.map((a) => (
                <tr key={a.id}>
                  <td className={cn(td, "font-semibold")}>{a.ref}</td>
                  <td className={td}>{a.patient?.name}</td>
                  <td className={td}>{a.doctor.name}</td>
                  <td className={td}>
                    {formatDate(a.date)} · {formatTime(a.startTime)}
                  </td>
                  <td className={td}>{a.mode === "online" ? "Online" : "In-person"}</td>
                  <td className={cn(td, "text-right font-semibold")}>{formatTaka(a.total)}</td>
                  <td className={td}>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", STATUS_META[a.status].className)}>
                      {STATUS_META[a.status].label}
                    </span>
                  </td>
                  <td className={td}>{a.paymentStatus === "paid" ? "Paid" : "Unpaid"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pager page={page} totalPages={result.meta.totalPages} onPage={setPage} />}
    </section>
  );
}
