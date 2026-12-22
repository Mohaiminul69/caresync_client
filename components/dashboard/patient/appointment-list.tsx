"use client";

import { useEffect, useState } from "react";

import { AppointmentCard } from "@/components/dashboard/patient/appointment-card";
import { Spinner } from "@/components/dashboard/role-gate";
import { ApiError, apiFetch } from "@/lib/api";
import type { Appointment } from "@/lib/appointments";
import type { Page } from "@/lib/doctors";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Upcoming", status: "pending,confirmed,in-progress" },
  { label: "Completed", status: "completed" },
  { label: "Cancelled", status: "cancelled" },
  { label: "All", status: "" },
];
const LIMIT = 8;

export function AppointmentList({ version, onChange }: { version: number; onChange: () => void }) {
  const [tab, setTab] = useState(TABS[0]);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<Appointment> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (tab.status) query.set("status", tab.status);
    apiFetch<Page<Appointment>>(`/appointments?${query}`)
      .then((res) => active && (setResult(res), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load appointments."));
    return () => {
      active = false;
    };
  }, [tab, page, version]);

  const pick = (t: (typeof TABS)[number]) => {
    setTab(t);
    setPage(1);
    setResult(null);
  };

  const totalPages = result?.meta.totalPages ?? 1;

  return (
    <section className="flex flex-col gap-4.5 rounded-[22px] border border-line bg-card p-6">
      <div role="tablist" aria-label="Filter appointments" className="flex flex-wrap gap-1.5 border-b border-line pb-3">
        {TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={t === tab}
            onClick={() => pick(t)}
            className={cn(
              "rounded-[10px] px-4 py-2.5 text-[15px] font-semibold",
              t === tab ? "bg-mint text-mint-ink" : "text-body hover:text-ink"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? (
        <p className="p-6 text-center text-body">{error}</p>
      ) : !result ? (
        <Spinner />
      ) : result.data.length === 0 ? (
        <p className="p-6 text-center text-muted">No appointments here yet.</p>
      ) : (
        result.data.map((a) => <AppointmentCard key={a.id} appt={a} onChange={onChange} />)
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="rounded-xl border border-line-strong px-3.5 py-2 font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="rounded-xl border border-line-strong px-3.5 py-2 font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
