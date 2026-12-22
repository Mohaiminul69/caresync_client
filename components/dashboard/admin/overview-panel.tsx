"use client";

import { useEffect, useState } from "react";

import { ApiError, apiFetch } from "@/lib/api";
import { monthLabel, type AdminOverview } from "@/lib/admin";
import { formatTaka } from "@/lib/appointments";
import { cn } from "@/lib/utils";

const PERIODS = [
  { value: "6m", label: "Last 6 months" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
] as const;

const lakh = (n: number) => (n / 100_000).toFixed(n >= 1_000_000 ? 1 : 2);

export function OverviewPanel({ version }: { version: number }) {
  const [period, setPeriod] = useState<AdminOverview["period"]>("6m");
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: AdminOverview }>(`/admin/overview?period=${period}`)
      .then((res) => active && (setData(res.data), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load the overview."));
    return () => {
      active = false;
    };
  }, [period, version]);

  const top = data?.specialties[0];
  const cards = data && [
    {
      label: "Total platform revenue",
      value: formatTaka(data.revenue),
      note: data.growth === null ? `${data.payments} payments` : `${data.growth >= 0 ? "+" : ""}${data.growth}% vs last period`,
      good: data.growth !== null && data.growth >= 0,
    },
    {
      label: "Total users",
      value: data.users.total.toLocaleString("en-IN"),
      note: `${data.users.patients} patients · ${data.users.doctors} doctors`,
    },
    { label: "Active appointments", value: data.activeAppointments.toLocaleString("en-IN"), note: "Pending, confirmed and in progress" },
    { label: "Top specialty", value: top?.name ?? "–", note: top ? `${top.share}% of all bookings` : "No bookings yet", small: true },
  ];
  const max = Math.max(1, ...(data?.monthly.map((m) => m.revenue) ?? [1]));
  const topShare = Math.max(1, data?.specialties[0]?.share ?? 1);

  return (
    <section id="overview" aria-label="Global overview" className="flex scroll-mt-6 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <label className="flex items-center gap-2.5 text-sm text-muted">
          Period
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as AdminOverview["period"])}
            className="rounded-[10px] border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink"
          >
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="rounded-2xl border border-line bg-card p-5 text-body">{error}</p>}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">
        {(cards ?? Array.from({ length: 4 }, () => null)).map((c, i) => (
          <div key={c?.label ?? i} className="min-h-28 rounded-[18px] border border-line bg-card p-5">
            {c && (
              <>
                <div className="text-sm text-muted">{c.label}</div>
                <div className={cn("font-display font-extrabold", c.small ? "text-[26px] leading-snug" : "text-[30px]")}>{c.value}</div>
                <div className={cn("text-[13px]", c.good ? "font-semibold text-success-ink" : "text-muted")}>{c.note}</div>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex min-w-0 flex-[3_1_420px] flex-col gap-3 rounded-[18px] border border-line bg-card p-5">
          <div className="flex justify-between gap-2">
            <b className="text-[15px]">Monthly revenue (৳ lakh)</b>
            {data && (
              <span className="text-[13px] text-muted">
                {monthLabel(data.monthly[0]!.month)}–{monthLabel(data.monthly.at(-1)!.month)} {data.monthly.at(-1)!.month.slice(0, 4)}
              </span>
            )}
          </div>
          <div
            role="img"
            aria-label={data ? `Monthly revenue in lakh taka: ${data.monthly.map((m) => `${monthLabel(m.month)} ${lakh(m.revenue)}`).join(", ")}` : "Loading"}
            className="flex min-h-47.5 items-end gap-3.5"
          >
            {data?.monthly.map((m, i) => {
              const last = i === data.monthly.length - 1;
              return (
                <div key={m.month} className={cn("flex flex-1 flex-col items-center gap-1.5 text-xs", last ? "font-bold text-ink" : "text-muted")}>
                  <span>{lakh(m.revenue)}</span>
                  <span className={cn("w-full rounded-t-md rounded-b-xs", last ? "bg-brand" : "bg-[#BFE3DE]")} style={{ height: `${Math.max(4, (m.revenue / max) * 150)}px` }} />
                  <span>{monthLabel(m.month)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex min-w-0 flex-[2_1_300px] flex-col gap-3.5 rounded-[18px] border border-line bg-card p-5">
          <b className="text-[15px]">Top specialties by bookings</b>
          {data?.specialties.length === 0 && <p className="text-sm text-muted">No bookings in this period.</p>}
          <div className="flex flex-col gap-3 text-sm">
            {data?.specialties.map((s) => (
              <div key={s.slug} className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span>{s.name}</span>
                  <b>{s.share}%</b>
                </div>
                <span className="h-2 rounded-full bg-soft">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${(s.share / topShare) * 100}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
