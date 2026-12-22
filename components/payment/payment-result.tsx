"use client";

import { Check, Loader2, Minus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ApiError, apiFetch } from "@/lib/api";
import { formatDateTime, methodLabel, startPayment, type PaymentDetail } from "@/lib/payments";
import { formatDate, formatTime } from "@/lib/time";
import { cn, formatTaka } from "@/lib/utils";

export type ResultKind = "success" | "fail" | "cancel";

const KIND = {
  success: { title: "Payment successful", icon: Check, iconClass: "bg-success-bg text-success-ink", badge: "bg-success-bg text-success-ink" },
  fail: { title: "Payment failed", icon: X, iconClass: "bg-[#FDECEC] text-[#B42318]", badge: "bg-[#FDECEC] text-[#B42318]" },
  cancel: { title: "Payment cancelled", icon: Minus, iconClass: "bg-[#FFF6E5] text-[#8A5A00]", badge: "bg-[#FFF6E5] text-[#8A5A00]" },
} as const;

const button = "flex min-h-13 flex-[1_1_200px] items-center justify-center gap-2 rounded-2xl font-bold";
const primary = cn(button, "bg-brand text-white hover:bg-brand-dark disabled:opacity-60");
const secondary = cn(button, "border border-line-strong font-semibold text-ink hover:bg-soft");

export function PaymentResult({ kind, tranId }: { kind: ResultKind; tranId: string | null }) {
  const [detail, setDetail] = useState<PaymentDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(tranId));
  const [paying, setPaying] = useState(false);
  const announced = useRef(false);
  const k = KIND[kind];
  const Icon = k.icon;

  useEffect(() => {
    if (!tranId) return;
    apiFetch<{ data: PaymentDetail }>(`/payments/${tranId}`)
      .then(({ data }) => setDetail(data))
      .catch(() => setDetail(null))
      .finally(() => setLoading(false));
  }, [tranId]);

  const a = detail?.appointment ?? null;
  const p = detail?.payment ?? null;

  // One toast per visit, matching the outcome.
  useEffect(() => {
    if (loading || announced.current) return;
    announced.current = true;
    if (kind === "success") toast.success(a ? `Payment confirmed. Booking ${a.ref} is saved.` : "Payment confirmed.");
    if (kind === "fail") toast.error("Payment failed. Please try again or use another method.");
    if (kind === "cancel") toast.warning("Payment cancelled. Your slot was released.");
  }, [loading, kind, a]);

  const holdOpen =
    a?.status === "pending" &&
    a.paymentStatus === "unpaid" &&
    a.holdExpiresAt !== null &&
    new Date(a.holdExpiresAt) > new Date();

  let message: string;
  if (kind === "success") {
    message = a
      ? a.status === "cancelled"
        ? a.cancelReason ?? "Your payment went through, but the booking could not be confirmed. A refund will be issued."
        : `Your appointment with ${a.doctor.name} is confirmed. ${a.mode === "online" ? "The video link will appear in your dashboard." : `Please arrive at ${a.clinic.name} 10 minutes early.`}`
      : "Your payment went through and your appointment is confirmed.";
  } else if (kind === "fail") {
    message = holdOpen
      ? `No money was taken. Your slot is held until ${formatDateTime(a!.holdExpiresAt!).split(", ").pop()}, so you can try again.`
      : "No money was taken. The payment could not be completed.";
  } else {
    message = "You cancelled before paying. The slot has been released so other patients can book it.";
  }

  async function retry() {
    if (!a) return;
    setPaying(true);
    try {
      await startPayment(a.id);
    } catch (err) {
      setPaying(false);
      toast.error(err instanceof ApiError ? err.message : "Could not open the payment page.");
    }
  }

  const rows: [string, React.ReactNode, boolean?][] = [
    ["Transaction ID", kind === "cancel" || !p ? "—" : p.tranId, true],
    ["Booking reference", a?.ref ?? p?.ref ?? "—", true],
    ["Doctor", a?.doctor.name ?? "—"],
    ["Appointment", a ? `${formatDate(a.date)} · ${formatTime(a.startTime)} · ${a.mode === "online" ? "Online" : "In-person"}` : "—"],
    ["Amount", a ? `${formatTaka(a.total)} (fee ${formatTaka(a.fee)} + platform ${formatTaka(a.platformFee)})` : p ? formatTaka(p.amount) : "—"],
    [
      "Payment status",
      <span key="s" className={cn("inline-block rounded-full px-2.5 py-0.5 text-[13px] font-bold", k.badge)}>
        {p?.status === "paid" ? "Paid" : "Unpaid"}
      </span>,
    ],
    ["Method", p?.status === "paid" ? methodLabel(p.method) : "—"],
    ["Time", p ? formatDateTime(p.paidAt ?? p.createdAt) : "—"],
  ];

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-6 pt-16 pb-24">
      <section className="flex flex-col items-center gap-4 rounded-[28px] border border-line bg-card p-8 text-center sm:p-10">
        <span className={cn("flex size-20 items-center justify-center rounded-full", k.iconClass)}>
          <Icon aria-hidden className="size-10" strokeWidth={2.5} />
        </span>
        <h1 className="text-[32px] font-extrabold tracking-tight">{k.title}</h1>
        {loading ? (
          <Loader2 aria-label="Loading payment details" className="size-6 animate-spin text-brand-ink" />
        ) : (
          <>
            <p className="max-w-[460px] text-[17px] text-body">{message}</p>
            <dl className="mt-2 grid w-full grid-cols-1 gap-x-6 gap-y-4 rounded-[18px] bg-soft p-5 text-left text-[15px] sm:grid-cols-2">
              {rows.map(([label, value, mono]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold tracking-[0.05em] text-muted uppercase">{label}</dt>
                  <dd className={cn("font-semibold break-all", mono && "font-mono text-sm")}>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-2 flex w-full flex-wrap gap-2.5">
              {kind === "success" && (
                <>
                  <Link href="/dashboard/patient" className={primary}>Go to My Appointments</Link>
                  <Link href="/doctors" className={secondary}>Book another specialist</Link>
                </>
              )}
              {kind === "fail" && (
                <>
                  {holdOpen ? (
                    <button type="button" onClick={retry} disabled={paying} className={primary}>
                      {paying && <Loader2 aria-hidden className="size-4 animate-spin" />}
                      Try payment again
                    </button>
                  ) : null}
                  <Link href={a ? `/doctors/${a.doctor.slug}` : "/doctors"} className={holdOpen ? secondary : primary}>
                    Choose another slot
                  </Link>
                </>
              )}
              {kind === "cancel" && (
                <>
                  <Link href={a ? `/doctors/${a.doctor.slug}` : "/doctors"} className={primary}>
                    {a ? `Back to ${a.doctor.name}’s profile` : "Back to doctors"}
                  </Link>
                  <Link href="/doctors" className={secondary}>Find other specialists</Link>
                </>
              )}
            </div>
          </>
        )}
      </section>
      <p className="text-center text-sm text-muted">
        Need help with a payment? Call 09610-123456 or <Link href="/contact" className="font-semibold text-brand-ink hover:underline">open a support ticket</Link>.
      </p>
    </div>
  );
}
