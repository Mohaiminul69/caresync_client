"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ApiError, apiFetch } from "@/lib/api";
import type { OwnSlot, SlotState } from "@/lib/appointments";
import type { ConsultMode, Doctor } from "@/lib/doctors";
import { addDays, dhakaToday, formatDate, formatTime } from "@/lib/time";
import { cn, formatTaka } from "@/lib/utils";

export type OwnDoctor = Doctor & {
  status: "pending" | "verified" | "rejected" | "suspended";
  statusNote: string;
  documents: { label: string; url: string }[];
};

const input =
  "min-h-11.5 rounded-xl border border-line-strong bg-card px-3 text-[15px] font-normal text-ink";
const label = "flex flex-col gap-1.5 text-sm font-semibold";

const STATE_BADGE: Record<SlotState, [string, string]> = {
  open: ["Open", "bg-success-bg text-success-ink"],
  held: ["Payment pending", "bg-[#FFF6E5] text-[#8A5A00]"],
  booked: ["Booked", "bg-[#E4E9FB] text-[#2B3F8F]"],
};

export function SlotManager({ doctor }: { doctor: OwnDoctor }) {
  const today = dhakaToday();
  const [date, setDate] = useState(addDays(today, 1));
  const [slots, setSlots] = useState<OwnSlot[] | null>(null);
  const [mode, setMode] = useState<ConsultMode>(doctor.modes[0] ?? "in-person");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const verified = doctor.status === "verified";

  // Only the latest date's response is kept, so fast date changes cannot show stale slots.
  useEffect(() => {
    let active = true;
    apiFetch<{ data: OwnSlot[] }>(`/slots?from=${date}&days=1`)
      .then(({ data }) => active && setSlots(data))
      .catch((err) => {
        if (!active) return;
        setSlots([]);
        toast.error(err instanceof ApiError ? err.message : "Could not load your slots.");
      });
    return () => {
      active = false;
    };
  }, [date]);

  async function reload() {
    try {
      setSlots((await apiFetch<{ data: OwnSlot[] }>(`/slots?from=${date}&days=1`)).data);
    } catch {
      toast.error("Could not refresh your slots.");
    }
  }

  function changeDate(value: string) {
    if (!value) return;
    setSlots(null);
    setError(null);
    setDate(value);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const startTime = String(form.get("startTime"));
    const endTime = String(form.get("endTime"));
    if (endTime <= startTime) {
      setError("End time must be after the start time.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/slots", {
        method: "POST",
        body: JSON.stringify({ date, startTime, endTime, fee: Number(form.get("fee")), mode }),
      });
      toast.success(`Slot added: ${formatDate(date)}, ${formatTime(startTime)}.`);
      await reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add the slot. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(slot: OwnSlot) {
    setConfirming(null);
    try {
      await apiFetch(`/slots/${slot.id}`, { method: "DELETE" });
      toast.success(`Removed the ${formatTime(slot.startTime)} slot.`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not remove the slot.");
    }
    await reload();
  }

  const bookedCount = slots?.filter((s) => s.state !== "open").length ?? 0;

  return (
    <section className="flex min-w-0 flex-col gap-4.5 rounded-[22px] border border-line bg-card p-6">
      <h2 className="text-[21px] font-bold">Manage schedule &amp; slots</h2>
      <div className="flex flex-col gap-0.5 rounded-xl bg-soft px-3.5 py-3 text-[13px] text-body">
        <b className="text-xs tracking-[0.05em] text-muted uppercase">Filled from your login session</b>
        <span>
          {doctor.name} · {doctor.clinic.name} · BMDC {doctor.bmdcReg}
        </span>
      </div>

      {!verified && (
        <p role="status" className="rounded-xl bg-[#FFF6E5] px-3.5 py-3 text-sm text-[#8A5A00]">
          Your profile is awaiting verification. You can add slots once an admin verifies it.
        </p>
      )}

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <label className={label}>
          Date
          <input
            type="date"
            required
            value={date}
            min={today}
            max={addDays(today, 60)}
            onChange={(e) => changeDate(e.target.value)}
            className={input}
          />
        </label>
        <label className={label}>
          Consultation fee (৳)
          <input name="fee" type="number" required min={100} max={20000} step={50} defaultValue={doctor.fee} className={input} />
        </label>
        <label className={label}>
          Start time
          <input name="startTime" type="time" required defaultValue="18:00" className={cn(input, error && "border-[#E0A39C]")} />
        </label>
        <label className={label}>
          End time
          <input name="endTime" type="time" required defaultValue="18:30" className={cn(input, error && "border-[#E0A39C]")} />
        </label>
        <fieldset className="flex flex-col gap-1.5 sm:col-span-2">
          <legend className="pb-1.5 text-sm font-semibold">Mode</legend>
          <div className="flex gap-2.5">
            {doctor.modes.map((m) => (
              <label
                key={m}
                className={cn(
                  "flex min-h-11.5 flex-1 items-center gap-2 rounded-xl px-3.5 text-[15px]",
                  mode === m ? "border-2 border-brand-ink bg-mint" : "border border-line-strong"
                )}
              >
                <input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} className="accent-brand" />
                {m === "online" ? "Online" : "In-person"}
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <div role="alert" className="flex gap-2.5 rounded-xl bg-[#FDECEC] px-3.5 py-3 text-sm text-[#7A1F17] sm:col-span-2">
            <AlertCircle aria-hidden className="mt-0.5 size-4.5 shrink-0 text-[#B42318]" />
            <span>{error}</span>
          </div>
        )}
        <button
          type="submit"
          disabled={busy || !verified}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white hover:bg-brand-dark disabled:opacity-60 sm:col-span-2"
        >
          {busy && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Add slot
        </button>
      </form>

      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-bold">Slots on {formatDate(date)}</h3>
        {slots && (
          <span className="text-[13px] text-muted">
            {slots.length} slots · {bookedCount} booked
          </span>
        )}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[460px] text-left text-sm">
          <thead className="bg-canvas text-muted">
            <tr>
              {["Time", "Mode", "Fee", "Status", "Actions"].map((h) => (
                <th key={h} scope="col" className="px-3.5 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slots === null ? (
              <tr>
                <td colSpan={5} className="px-3.5 py-6 text-center text-muted">
                  <Loader2 aria-label="Loading slots" className="mx-auto size-5 animate-spin" />
                </td>
              </tr>
            ) : slots.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3.5 py-6 text-center text-muted">
                  No slots on this day yet.
                </td>
              </tr>
            ) : (
              slots.map((s) => {
                const [text, badge] = STATE_BADGE[s.state];
                return (
                  <tr key={s.id} className="border-t border-line">
                    <td className="px-3.5 py-3 font-semibold">
                      {formatTime(s.startTime)} – {formatTime(s.endTime)}
                    </td>
                    <td className="px-3.5 py-3">{s.mode === "online" ? "Online" : "In-person"}</td>
                    <td className="px-3.5 py-3">{formatTaka(s.fee)}</td>
                    <td className="px-3.5 py-3">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap", badge)}>{text}</span>
                    </td>
                    <td className="px-3.5 py-3">
                      {s.state !== "open" ? (
                        <span className="text-muted">Locked</span>
                      ) : confirming === s.id ? (
                        <span className="flex gap-3">
                          <button type="button" onClick={() => remove(s)} className="font-semibold text-[#B42318] hover:underline">
                            Confirm
                          </button>
                          <button type="button" onClick={() => setConfirming(null)} className="font-semibold text-muted hover:underline">
                            Keep
                          </button>
                        </span>
                      ) : (
                        <button type="button" onClick={() => setConfirming(s.id)} className="font-semibold text-[#B42318] hover:underline">
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
