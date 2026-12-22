"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { ApiError, apiFetch } from "@/lib/api";
import { STATUS_META, formatTaka, type Appointment } from "@/lib/appointments";
import { departmentMeta } from "@/lib/departments";
import { initials } from "@/lib/doctors";
import { startPayment } from "@/lib/payments";
import { formatTime } from "@/lib/time";
import { cn } from "@/lib/utils";

const outline =
  "rounded-xl border border-line-strong px-3.5 py-2.5 text-sm font-semibold text-ink hover:border-brand-ink";

const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const deptName = (slug?: string) =>
  slug ? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Consultation";

export function AppointmentCard({ appt, onChange }: { appt: Appointment; onChange: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<"cancel" | "pay" | null>(null);
  const status = STATUS_META[appt.status];
  const canPay = appt.status === "pending" && appt.paymentStatus === "unpaid";

  const cancel = async () => {
    setBusy("cancel");
    try {
      await apiFetch(`/appointments/${appt.id}/cancel`, { method: "PATCH" });
      toast.success("Appointment cancelled. Your slot has been released.");
      onChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel this appointment.");
      setBusy(null);
      setConfirming(false);
      onChange();
    }
  };

  const pay = async () => {
    setBusy("pay");
    try {
      await startPayment(appt.id);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not start the payment.");
      setBusy(null);
      onChange();
    }
  };

  return (
    <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-line p-4">
      <div
        className="flex size-13 shrink-0 items-center justify-center rounded-[14px] font-bold text-navy"
        style={{ background: departmentMeta(appt.doctor.department ?? "").tint }}
      >
        {initials(appt.doctor.name)}
      </div>

      <div className="min-w-0 flex-[1_1_220px]">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={`/doctors/${appt.doctor.slug}`} className="font-bold hover:text-brand-ink">
            {appt.doctor.name}
          </Link>
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", status.className)}>
            {status.label}
          </span>
        </div>
        <div className="text-sm text-muted">
          {deptName(appt.doctor.department)} · Ref {appt.ref}
        </div>
      </div>

      <div className="min-w-0 flex-[1_1_200px] text-sm">
        <div className="font-semibold">
          {longDate(appt.date)} · {formatTime(appt.startTime)}
        </div>
        <div className="text-muted">
          {appt.mode === "online" ? "Online video" : `In-person · ${appt.clinic.name}`} · {formatTaka(appt.total)}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {canPay && !confirming && (
          <button
            type="button"
            onClick={pay}
            disabled={busy !== null}
            className="rounded-xl bg-brand px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {busy === "pay" ? "Opening SSLCommerz…" : `Pay ${formatTaka(appt.total)}`}
          </button>
        )}
        {canPay &&
          (confirming ? (
            <>
              <button
                type="button"
                onClick={cancel}
                disabled={busy !== null}
                className="rounded-xl bg-[#B42318] px-3.5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {busy === "cancel" ? "Cancelling…" : "Yes, cancel it"}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className={outline}>
                Keep it
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={busy !== null}
              className="rounded-xl border border-[#F1B8B2] bg-card px-3.5 py-2.5 text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-60"
            >
              Cancel appointment
            </button>
          ))}
        {appt.prescription && (
          <Link href={`/dashboard/patient/prescriptions/${appt.id}`} className={outline}>
            View prescription
          </Link>
        )}
        {appt.transactionId && (
          <Link href={`/dashboard/patient/receipts/${appt.transactionId}`} className={outline}>
            View receipt
          </Link>
        )}
        {(appt.status === "completed" || appt.status === "cancelled") && (
          <Link href={`/doctors/${appt.doctor.slug}`} className={outline}>
            Book again
          </Link>
        )}
      </div>

      {canPay && appt.holdExpiresAt && (
        <p className="basis-full text-sm text-[#8A5A00]">
          Slot held until{" "}
          {new Date(appt.holdExpiresAt).toLocaleTimeString("en-GB", {
            timeZone: "Asia/Dhaka",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })}
          . Pay before then to confirm it.
        </p>
      )}
      {appt.status === "cancelled" && appt.cancelReason && (
        <p className="basis-full text-sm text-muted">{appt.cancelReason}</p>
      )}
    </article>
  );
}
