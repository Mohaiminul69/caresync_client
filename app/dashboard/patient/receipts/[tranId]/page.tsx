"use client";

import { ArrowLeft, HeartPulse, Printer } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { RoleGate, Spinner } from "@/components/dashboard/role-gate";
import { ApiError, apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/appointments";
import { formatDateTime, methodLabel, type PaymentDetail } from "@/lib/payments";
import { formatDate, formatTime } from "@/lib/time";

export default function ReceiptPage() {
  return (
    <RoleGate role="user" label="patients">
      {(session) => <Receipt patient={session.user.name} email={session.user.email} />}
    </RoleGate>
  );
}

function Receipt({ patient, email }: { patient: string; email: string }) {
  const { tranId } = useParams<{ tranId: string }>();
  const [detail, setDetail] = useState<PaymentDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: PaymentDetail }>(`/payments/${encodeURIComponent(tranId)}`)
      .then(({ data }) => setDetail(data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load this receipt."));
  }, [tranId]);

  if (error) return <p className="py-12 text-body">{error}</p>;
  if (!detail) return <Spinner />;

  const { payment, appointment: a } = detail;
  if (payment.status !== "paid") return <p className="py-12 text-body">Receipts are issued for completed payments only.</p>;

  const rows: [string, string][] = [
    ["Patient", `${patient} (${email})`],
    ["Booking reference", payment.ref],
    ["Transaction ID", payment.tranId],
    ["Paid on", formatDateTime(payment.paidAt ?? payment.createdAt)],
    ["Payment method", methodLabel(payment.method)],
  ];
  if (a) {
    rows.push(
      ["Doctor", a.doctor.name],
      ...(detail.doctorBmdcReg ? [["BMDC registration", detail.doctorBmdcReg] as [string, string]] : []),
      ["Appointment", `${formatDate(a.date)} · ${formatTime(a.startTime)} – ${formatTime(a.endTime)}`],
      ["Mode", a.mode === "online" ? "Online video" : `In-person · ${a.clinic.name}, ${a.clinic.address}`]
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/dashboard/patient#payments" className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
          <ArrowLeft aria-hidden className="size-4" />
          Back to payments
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          <Printer aria-hidden className="size-4" />
          Print / Save as PDF
        </button>
      </div>

      <article className="rounded-[22px] border border-line bg-card p-7 print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-white">
              <HeartPulse aria-hidden className="size-6" />
            </span>
            <div>
              <div className="font-display text-xl font-extrabold">CareSync</div>
              <div className="text-xs text-muted">Telehealth booking · Dhaka, Bangladesh</div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-lg font-bold">Payment receipt</div>
            <span className="rounded-full bg-success-bg px-2.5 py-0.5 text-xs font-bold text-success-ink">
              {payment.refundDue ? "Paid · refund due" : "Paid"}
            </span>
          </div>
        </header>

        <dl className="grid gap-x-6 gap-y-3 py-5 text-sm sm:grid-cols-[180px_1fr]">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="font-medium break-words">{v}</dd>
            </div>
          ))}
        </dl>

        <table className="w-full border-t border-line text-sm">
          <tbody>
            {a && (
              <>
                <tr>
                  <td className="pt-4 text-body">Consultation fee</td>
                  <td className="pt-4 text-right">{formatTaka(a.fee)}</td>
                </tr>
                <tr>
                  <td className="py-2 text-body">Platform fee</td>
                  <td className="py-2 text-right">{formatTaka(a.platformFee)}</td>
                </tr>
              </>
            )}
            <tr className="border-t border-line font-bold">
              <td className="pt-3">Total paid</td>
              <td className="pt-3 text-right">{formatTaka(payment.amount)}</td>
            </tr>
          </tbody>
        </table>

        <p className="mt-6 text-xs text-muted">
          Processed through the SSLCommerz sandbox. This is a demo project: no real money was charged.
          {payment.refundDue && " The slot was taken before payment completed, so this amount is due for a full refund."}
        </p>
      </article>
    </div>
  );
}
