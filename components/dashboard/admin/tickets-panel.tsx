"use client";

import { Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Pager } from "@/components/dashboard/admin/pager";
import { ApiError, apiFetch } from "@/lib/api";
import { card, tabClass } from "@/lib/admin";
import { cn } from "@/lib/utils";

type Ticket = {
  id: string;
  ref: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  subject: string;
  message: string;
  status: "open" | "resolved";
  createdAt: string;
};
type TicketPage = { data: Ticket[]; meta: { page: number; totalPages: number; total: number; open: number } };

const FILTERS = [
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
  { value: "", label: "All" },
] as const;

const TOPIC: Record<string, string> = {
  appointment: "Appointment",
  payment: "Payment",
  doctor: "Doctor joining",
  technical: "Technical",
  other: "Other",
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export function TicketsPanel() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("open");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<TicketPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<TicketPage>(`/tickets?page=${page}&limit=5${filter ? `&status=${filter}` : ""}`)
      .then((res) => active && (setResult(res), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load tickets."));
    return () => {
      active = false;
    };
  }, [filter, page, version]);

  const setStatus = async (t: Ticket, status: Ticket["status"]) => {
    setBusy(t.id);
    try {
      await apiFetch(`/tickets/${t.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(status === "resolved" ? `${t.ref} marked as resolved.` : `${t.ref} reopened.`);
      setVersion((v) => v + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the ticket.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section id="tickets" className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[21px] font-bold">
          Support Tickets
          {result && result.meta.open > 0 && (
            <span className="ml-2 rounded-full bg-[#FFF6E5] px-2.5 py-0.5 align-middle text-sm font-bold text-[#8A5A00]">
              {result.meta.open} open
            </span>
          )}
        </h2>
        <div className="flex gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => (setFilter(f.value), setPage(1))}
              className={tabClass(filter === f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="text-body">{error}</p>
      ) : !result ? (
        <p className="text-muted">Loading tickets…</p>
      ) : result.data.length === 0 ? (
        <p className="rounded-2xl bg-canvas p-5 text-body">No {filter || ""} tickets right now.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {result.data.map((t) => (
            <li key={t.id} className="flex flex-col gap-2 rounded-2xl border border-line p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono font-semibold">{t.ref}</span>
                <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold text-body">{TOPIC[t.category] ?? t.category}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-bold",
                    t.status === "open" ? "bg-[#FFF6E5] text-[#8A5A00]" : "bg-success-bg text-success-ink"
                  )}
                >
                  {t.status === "open" ? "Open" : "Resolved"}
                </span>
                <span className="ml-auto text-muted">{when(t.createdAt)}</span>
              </div>
              <div className="font-semibold">{t.subject}</div>
              <p className="text-sm whitespace-pre-line text-body">{t.message}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="font-semibold text-ink">{t.name}</span>
                <a href={`mailto:${t.email}?subject=${encodeURIComponent(`[${t.ref}] ${t.subject}`)}`} className="flex items-center gap-1 hover:text-brand-ink">
                  <Mail aria-hidden className="size-3.5" />
                  {t.email}
                </a>
                {t.phone && (
                  <a href={`tel:${t.phone}`} className="flex items-center gap-1 hover:text-brand-ink">
                    <Phone aria-hidden className="size-3.5" />
                    {t.phone}
                  </a>
                )}
                <button
                  type="button"
                  disabled={busy === t.id}
                  onClick={() => setStatus(t, t.status === "open" ? "resolved" : "open")}
                  className="ml-auto rounded-xl border border-line-strong px-3.5 py-1.5 font-semibold text-ink disabled:opacity-50"
                >
                  {t.status === "open" ? "Mark resolved" : "Reopen"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {result && <Pager page={result.meta.page} totalPages={result.meta.totalPages} onPage={setPage} />}
    </section>
  );
}
