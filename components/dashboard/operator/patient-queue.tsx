"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Spinner } from "@/components/dashboard/role-gate";
import { ApiError, apiFetch } from "@/lib/api";
import { STATUS_META, type Appointment, type AppointmentStatus, type Visit } from "@/lib/appointments";
import type { Page } from "@/lib/doctors";
import { addDays, dhakaToday, formatDate, formatTime } from "@/lib/time";
import { cn } from "@/lib/utils";

// The doctor's three steps; "Pending" here means paid and waiting (status confirmed).
const STEPS: { label: string; status: AppointmentStatus; fg: string }[] = [
  { label: "Pending", status: "confirmed", fg: "text-[#8A5A00]" },
  { label: "In-Progress", status: "in-progress", fg: "text-[#2B3F8F]" },
  { label: "Completed", status: "completed", fg: "text-success-ink" },
];
const ALLOWED: Partial<Record<AppointmentStatus, AppointmentStatus[]>> = {
  confirmed: ["in-progress"],
  "in-progress": ["completed", "confirmed"],
};

export function PatientQueue({
  version,
  onChange,
  onPrescribe,
  selectedId,
}: {
  version: number;
  onChange: () => void;
  onPrescribe: (appt: Appointment) => void;
  selectedId: string | null;
}) {
  const today = dhakaToday();
  const [date, setDate] = useState(today);
  const [queue, setQueue] = useState<Appointment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<Page<Appointment>>(`/appointments?date=${date}&status=confirmed,in-progress,completed&limit=50`)
      .then((res) => active && (setQueue(res.data), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load the queue."));
    return () => {
      active = false;
    };
  }, [date, version]);

  const changeDate = (days: number) => {
    setQueue(null);
    setDate(addDays(date, days));
  };

  const replace = (updated: Appointment) =>
    setQueue((q) => q?.map((a) => (a.id === updated.id ? updated : a)) ?? q);

  const send = async (appt: Appointment, path: string, body: object, success: string) => {
    try {
      const { data } = await apiFetch<{ data: Appointment }>(`/appointments/${appt.id}/${path}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      replace(data);
      toast.success(success);
      onChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update this appointment.");
    }
  };

  return (
    <section id="queue" className="flex min-w-0 scroll-mt-6 flex-col gap-3.5 rounded-[22px] border border-line bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[21px] font-bold">{date === today ? "Today’s patient queue" : "Patient queue"}</h2>
        <div className="flex items-center gap-1 text-[13px] text-muted">
          <button type="button" aria-label="Previous day" onClick={() => changeDate(-1)} className="rounded-lg p-1.5 hover:bg-soft">
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <span className="min-w-24 text-center font-semibold text-body">{formatDate(date)}</span>
          <button type="button" aria-label="Next day" onClick={() => changeDate(1)} className="rounded-lg p-1.5 hover:bg-soft">
            <ChevronRight aria-hidden className="size-4" />
          </button>
          {date !== today && (
            <button type="button" onClick={() => (setQueue(null), setDate(today))} className="ml-1 font-semibold text-brand-ink">
              Today
            </button>
          )}
        </div>
      </div>

      {error ? (
        <p className="text-body">{error}</p>
      ) : !queue ? (
        <Spinner />
      ) : queue.length === 0 ? (
        <p className="rounded-2xl bg-soft p-6 text-center text-muted">No paid appointments on this day.</p>
      ) : (
        queue.map((a) => (
          <QueueCard
            key={a.id}
            appt={a}
            selected={a.id === selectedId}
            onStatus={(status) => send(a, "status", { status }, `Marked ${STEPS.find((s) => s.status === status)!.label}.`)}
            onAttendance={(attended) => send(a, "attendance", { attended }, attended ? "Marked as attended." : "Attendance cleared.")}
            onPrescribe={() => onPrescribe(a)}
          />
        ))
      )}
    </section>
  );
}

function QueueCard({
  appt,
  selected,
  onStatus,
  onAttendance,
  onPrescribe,
}: {
  appt: Appointment;
  selected: boolean;
  onStatus: (s: AppointmentStatus) => void;
  onAttendance: (attended: boolean) => void;
  onPrescribe: () => void;
}) {
  const [history, setHistory] = useState<Visit[] | null>(null);
  const [open, setOpen] = useState(false);
  const canTogglePresence = appt.status === "confirmed";

  const toggleHistory = async () => {
    setOpen(!open);
    if (history || open) return;
    try {
      const { data } = await apiFetch<{ data: Visit[] }>(`/appointments/${appt.id}/history`);
      setHistory(data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not load the history.");
      setOpen(false);
    }
  };

  return (
    <article className={cn("flex flex-col gap-3 rounded-2xl border p-4", selected ? "border-brand-ink" : "border-line")}>
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex min-w-0 gap-3">
          <span className="w-16 shrink-0 text-sm font-bold text-brand-ink">{formatTime(appt.startTime)}</span>
          <div className="min-w-0">
            <b className="text-[15px]">{appt.patient?.name}</b>{" "}
            <span className="text-[13px] text-muted">· {appt.mode === "online" ? "Online" : "In-person"} · {appt.ref}</span>
            <div className="text-sm text-body">{appt.reason || "No symptoms noted when booking."}</div>
          </div>
        </div>
        <label className={cn("flex items-center gap-1.5 text-[13px] text-body", !canTogglePresence && "opacity-70")}>
          <input
            type="checkbox"
            checked={appt.attended}
            disabled={!canTogglePresence}
            onChange={(e) => onAttendance(e.target.checked)}
            className="size-4.5 accent-brand"
          />
          Attended
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="Appointment progress" className="flex rounded-xl bg-soft p-0.75">
          {STEPS.map((s) => {
            const on = s.status === appt.status;
            const allowed = ALLOWED[appt.status]?.includes(s.status);
            return (
              <button
                key={s.status}
                type="button"
                aria-pressed={on}
                disabled={!on && !allowed}
                onClick={() => !on && onStatus(s.status)}
                className={cn(
                  "min-h-9 rounded-[9px] px-3 text-[13px] font-semibold",
                  on ? cn("bg-card shadow-sm", s.fg) : "text-muted enabled:hover:text-ink disabled:opacity-50"
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <div className="flex gap-3 text-sm">
          <button type="button" onClick={toggleHistory} aria-expanded={open} className="font-semibold text-brand-ink">
            History &amp; symptoms
          </button>
          {appt.status !== "confirmed" && (
            <button type="button" onClick={onPrescribe} className="font-semibold text-brand-ink">
              {appt.prescription?.issuedAt ? "View prescription" : "Write prescription"}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="rounded-xl bg-soft p-3.5 text-sm">
          <div className="mb-1.5 font-semibold">Symptoms: <span className="font-normal text-body">{appt.reason || "Not given"}</span></div>
          {!history ? (
            <span className="text-muted">Loading history…</span>
          ) : history.length === 0 ? (
            <span className="text-muted">First visit with you.</span>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {history.map((v) => (
                <li key={v.id}>
                  <b>{formatDate(v.date)}</b> · {STATUS_META[v.status].label}
                  {" · "}{v.diagnosis ?? v.reason}
                  {v.medicines.length > 0 && <span className="text-muted"> ({v.medicines.join(", ")})</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}
