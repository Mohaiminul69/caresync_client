"use client";

import { useEffect, useState } from "react";

import { ApiError, apiFetch } from "@/lib/api";
import { formatTaka, type OperatorAnalytics } from "@/lib/appointments";
import { cn } from "@/lib/utils";

const monthName = (month: string, style: "short" | "long" = "short") =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", month: style });

/** C1 analytics: revenue, monthly volume and average rating from GET /analytics/operator. */
export function AnalyticsPanel({ version }: { version: number }) {
  const [data, setData] = useState<OperatorAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: OperatorAnalytics }>("/analytics/operator")
      .then((res) => active && (setData(res.data), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load analytics."));
    return () => {
      active = false;
    };
  }, [version]);

  if (error) return <p className="rounded-2xl border border-line bg-card p-5 text-body">{error}</p>;

  const max = Math.max(1, ...(data?.monthly.map((m) => m.appointments) ?? [1]));
  const cards = data
    ? [
        {
          label: "Total appointments",
          value: data.totalAppointments.toLocaleString("en-IN"),
          note: data.growth === null ? `${data.month.appointments} this month` : `${data.growth >= 0 ? "+" : ""}${data.growth}% vs last month`,
          good: data.growth !== null && data.growth >= 0,
        },
        {
          label: `Revenue · ${monthName(data.month.label, "long")}`,
          value: formatTaka(data.month.revenue),
          note: `All time ${formatTaka(data.totalRevenue)}`,
        },
        {
          label: "Patient feedback",
          value: data.rating.count ? `${data.rating.average} / 5` : "–",
          note: `${data.rating.count} ratings`,
        },
        {
          label: "Today’s patients",
          value: String(data.today.total),
          note: `${data.today.completed} done · ${data.today.inProgress} in progress`,
        },
      ]
    : [];

  return (
    <section id="analytics" aria-label="Analytics and earnings" className="flex scroll-mt-6 flex-wrap gap-4">
      <div className="grid min-w-0 flex-[2_1_520px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {(data ? cards : Array.from({ length: 4 }, () => null)).map((c, i) => (
          <div key={c?.label ?? i} className="min-h-28 rounded-[18px] border border-line bg-card p-5">
            {c && (
              <>
                <div className="text-sm text-muted">{c.label}</div>
                <div className="font-display text-[30px] font-extrabold">{c.value}</div>
                <div className={cn("text-[13px]", c.good ? "font-semibold text-success-ink" : "text-muted")}>{c.note}</div>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 rounded-[18px] border border-line bg-card p-5">
        <div className="flex justify-between gap-2">
          <b className="text-[15px]">Monthly appointments</b>
          {data && (
            <span className="text-[13px] text-muted">
              {monthName(data.monthly[0]!.month)}–{monthName(data.monthly.at(-1)!.month)}
            </span>
          )}
        </div>
        <div
          role="img"
          aria-label={data ? `Monthly appointments: ${data.monthly.map((m) => `${monthName(m.month)} ${m.appointments}`).join(", ")}` : "Loading"}
          className="flex min-h-37.5 flex-1 items-end gap-2.5"
        >
          {data?.monthly.map((m, i) => {
            const last = i === data.monthly.length - 1;
            return (
              <div key={m.month} className={cn("flex flex-1 flex-col items-center gap-1.5 text-xs", last ? "font-bold text-ink" : "text-muted")}>
                <span>{m.appointments}</span>
                <span
                  className={cn("w-full rounded-t-md rounded-b-xs", last ? "bg-brand" : "bg-[#BFE3DE]")}
                  style={{ height: `${Math.max(4, (m.appointments / max) * 120)}px` }}
                />
                <span>{monthName(m.month)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
