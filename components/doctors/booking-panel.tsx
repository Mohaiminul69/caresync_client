"use client";

import { CalendarCheck, Loader2, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { ApiError, apiFetch } from "@/lib/api";
import { PLATFORM_FEE, type Appointment, type PublicSlot } from "@/lib/appointments";
import { useSession } from "@/lib/auth-client";
import { startPayment } from "@/lib/payments";
import type { ConsultMode, Doctor } from "@/lib/doctors";
import { addDays, dayOfMonth, formatDate, formatTime, monthYear, weekday } from "@/lib/time";
import { cn, formatTaka } from "@/lib/utils";

const DAYS = 7;
const heading = "text-[13px] font-bold tracking-[0.06em] text-muted uppercase";
const tabShadow = "bg-card shadow-[0_2px_8px_rgb(11_37_54/0.10)]";

type Props = {
  doctor: Pick<Doctor, "slug" | "name" | "modes" | "clinic" | "fee">;
  initialSlots: PublicSlot[];
  /** Today in Dhaka, from the server, so server and browser render the same days. */
  today: string;
};

export function BookingPanel({ doctor, initialSlots, today }: Props) {
  const { data: session, isPending } = useSession();
  const [slots, setSlots] = useState(initialSlots);
  const [mode, setMode] = useState<ConsultMode>(doctor.modes[0] ?? "in-person");
  const days = Array.from({ length: DAYS }, (_, i) => addDays(today, i));
  const firstOpenDay = (m: ConsultMode) =>
    days.find((d) => slots.some((s) => s.date === d && s.mode === m && s.available)) ?? today;
  const [day, setDay] = useState(() => firstOpenDay(mode));
  const [slotId, setSlotId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState<Appointment | null>(null);

  const daySlots = slots.filter((s) => s.date === day && s.mode === mode);
  const selected = slots.find((s) => s.id === slotId && s.available) ?? null;
  const fee = selected?.fee ?? doctor.fee;

  async function refresh() {
    const res = await fetch(`/api/doctors/${doctor.slug}/slots?from=${today}&days=${DAYS}`);
    if (res.ok) setSlots((await res.json()).data);
  }

  function pickMode(m: ConsultMode) {
    setMode(m);
    setSlotId(null);
    setDay(firstOpenDay(m));
  }

  /** Book (holds the slot), then go straight to the SSLCommerz sandbox checkout. */
  async function book() {
    if (!selected) return;
    setBusy(true);
    let appointment: Appointment;
    try {
      ({ data: appointment } = await apiFetch<{ data: Appointment }>("/appointments", {
        method: "POST",
        body: JSON.stringify({ slotId: selected.id, reason: reason.trim() }),
      }));
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not book this slot. Please try again.");
      if (err instanceof ApiError && err.status === 409) setSlotId(null);
      setBusy(false);
      refresh();
      return;
    }
    setBooked(appointment);
    await pay(appointment);
  }

  async function pay(appointment: Appointment) {
    setBusy(true);
    try {
      await startPayment(appointment.id);
      // The browser is leaving for the gateway; keep the button busy.
    } catch (err) {
      setBusy(false);
      toast.error(err instanceof ApiError ? err.message : "Could not open the payment page. Please try again.");
    }
  }

  if (booked) {
    const until = booked.holdExpiresAt
      ? new Date(booked.holdExpiresAt).toLocaleTimeString("en-US", {
          timeZone: "Asia/Dhaka",
          hour: "numeric",
          minute: "2-digit",
        })
      : null;
    return (
      <Panel>
        <div className="flex flex-col items-start gap-3 rounded-2xl bg-success-bg p-5 text-success-ink">
          <CalendarCheck aria-hidden className="size-7" />
          <h3 className="text-lg font-bold">Your slot is held</h3>
          <p className="text-[15px]">
            {formatDate(booked.date)} · {formatTime(booked.startTime)} with {booked.doctor.name}.
            {until && ` Complete payment by ${until} to confirm it.`}
          </p>
        </div>
        <Summary
          rows={[
            ["Booking ref", booked.ref],
            ["Mode", booked.mode === "online" ? "Online video" : `In-person · ${booked.clinic.name}`],
            ["Total", formatTaka(booked.total)],
            ["Status", "Pending · Unpaid"],
          ]}
        />
        <button
          type="button"
          onClick={() => pay(booked)}
          disabled={busy}
          className="flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand font-bold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? <Loader2 aria-hidden className="size-4.5 animate-spin" /> : <Lock aria-hidden className="size-4.5" />}
          Pay {formatTaka(booked.total)} with SSLCommerz
        </button>
        <Link href="/dashboard/patient" className="text-center text-sm font-semibold text-brand-ink hover:underline">
          View my appointments
        </Link>
        <button
          type="button"
          onClick={() => {
            setBooked(null);
            setSlotId(null);
            setReason("");
          }}
          className="text-sm font-semibold text-brand-ink hover:underline"
        >
          Book another slot
        </button>
      </Panel>
    );
  }

  return (
    <Panel>
      {doctor.modes.length > 1 && (
        <div className="flex flex-col gap-2">
          <span className={heading}>Mode</span>
          <div role="group" aria-label="Consultation mode" className="grid grid-cols-2 gap-2 rounded-2xl bg-soft p-1">
            {doctor.modes.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => pickMode(m)}
                className={cn("min-h-11 rounded-[10px] text-[15px] font-semibold text-ink", mode === m && tabShadow)}
              >
                {m === "online" ? "Online video" : "In-person"}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <span className={heading}>Date · {monthYear(day)}</span>
        <div role="group" aria-label="Date" className="grid grid-cols-7 gap-1.5">
          {days.map((d) => {
            const open = slots.some((s) => s.date === d && s.mode === mode && s.available);
            const on = d === day;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={`${formatDate(d)}${open ? "" : ", no open slots"}`}
                onClick={() => {
                  setDay(d);
                  setSlotId(null);
                }}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-xl border py-2",
                  on ? "border-navy bg-navy text-white dark:border-brand-ink dark:bg-brand" : "border-line-strong bg-card",
                  !on && (open ? "text-ink" : "text-muted/70")
                )}
              >
                <span className="text-xs">{weekday(d)}</span>
                <span className="text-[17px] font-bold">{dayOfMonth(d)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between gap-2">
          <span className={heading}>Available slots</span>
          {daySlots[0] && <span className="text-[13px] text-muted">30 min each</span>}
        </div>
        {daySlots.length === 0 ? (
          <p className="rounded-xl bg-soft p-4 text-sm text-body">
            No {mode === "online" ? "online" : "in-person"} slots on {formatDate(day)}. Please pick another day
            {doctor.modes.length > 1 ? " or mode" : ""}.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {daySlots.map((s) => {
              const on = s.id === slotId && s.available;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!s.available}
                  aria-pressed={on}
                  onClick={() => setSlotId(s.id)}
                  className={cn(
                    "min-h-11 rounded-[10px] border text-sm font-semibold",
                    !s.available && "cursor-not-allowed border-line bg-line text-muted",
                    s.available && (on ? "border-brand bg-brand text-white" : "border-line-strong bg-card text-ink hover:border-brand-ink")
                  )}
                >
                  {s.available ? formatTime(s.startTime) : <span aria-label={`${formatTime(s.startTime)} booked`}>Booked</span>}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex gap-4 text-xs text-muted">
          <Legend className="bg-brand">Selected</Legend>
          <Legend className="border border-line-strong">Open</Legend>
          <Legend className="bg-line">Booked</Legend>
        </div>
      </div>

      <Summary
        rows={[
          ["Appointment", selected ? `${formatDate(selected.date)} · ${formatTime(selected.startTime)}` : "Pick a slot"],
          ["Mode", mode === "online" ? "Online video (link sent after payment)" : `In-person · ${doctor.clinic.name}`],
          ["Consultation fee", formatTaka(fee)],
          ["Platform fee", formatTaka(PLATFORM_FEE)],
        ]}
        total={formatTaka(fee + PLATFORM_FEE)}
      />

      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Reason for visit (optional)
        <textarea
          rows={2}
          maxLength={300}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. chest tightness when climbing stairs"
          className="resize-y rounded-xl border border-line-strong bg-card px-3 py-2.5 text-[15px] font-normal text-ink placeholder:text-muted"
        />
      </label>

      {isPending ? (
        <span aria-hidden className="h-13 animate-pulse rounded-2xl bg-soft" />
      ) : !session ? (
        <Link
          href={`/login?redirect=${encodeURIComponent(`/doctors/${doctor.slug}`)}`}
          className="flex min-h-13 items-center justify-center rounded-2xl bg-brand font-bold text-white hover:bg-brand-dark"
        >
          Log in to book
        </Link>
      ) : session.user.role !== "user" ? (
        <p className="rounded-xl bg-soft p-4 text-center text-sm text-body">
          Only patient accounts can book appointments.
        </p>
      ) : (
        <button
          type="button"
          onClick={book}
          disabled={!selected || busy}
          className="flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand font-bold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? <Loader2 aria-hidden className="size-4.5 animate-spin" /> : <Lock aria-hidden className="size-4.5" />}
          {selected ? `Pay ${formatTaka(fee + PLATFORM_FEE)} with SSLCommerz` : "Pick a slot to book"}
        </button>
      )}
      <p className="text-center text-[13px] leading-normal text-muted">
        Your slot is held for 10 minutes while you pay with bKash, Nagad, Rocket or card.
      </p>
      <Link
        href="/ai-assistant"
        className="flex items-center justify-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline"
      >
        <Sparkles aria-hidden className="size-4" />
        Not sure this is the right doctor? Ask CareSync AI
      </Link>
    </Panel>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <aside
      aria-label="Book a consultation"
      className="flex w-full min-w-0 flex-[1_1_360px] flex-col gap-5 rounded-3xl border border-line bg-card p-6 shadow-search lg:sticky lg:top-6 lg:max-w-[420px]"
    >
      <h2 className="text-[21px] font-bold">Book a consultation</h2>
      {children}
    </aside>
  );
}

function Summary({ rows, total }: { rows: [string, string][]; total?: string }) {
  return (
    <dl className="flex flex-col gap-2.5 rounded-2xl bg-soft p-4 text-[15px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3">
          <dt className="text-muted">{k}</dt>
          <dd className="text-right font-semibold">{v}</dd>
        </div>
      ))}
      {total && (
        <div className="flex justify-between gap-3 border-t border-line-strong pt-2.5 text-[17px] font-bold">
          <dt>Total</dt>
          <dd>{total}</dd>
        </div>
      )}
    </dl>
  );
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-2.5 rounded-[3px]", className)} />
      {children}
    </span>
  );
}
