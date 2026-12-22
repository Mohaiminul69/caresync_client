import { apiFetch } from "@/lib/api";
import type { Appointment } from "@/lib/appointments";

export type PaymentStatus = "initiated" | "paid" | "failed" | "cancelled";

export type Payment = {
  tranId: string;
  ref: string;
  appointmentId: string;
  doctorName?: string;
  amount: number;
  currency: "BDT";
  status: PaymentStatus;
  method: string | null;
  failReason: string | null;
  paidAt: string | null;
  refundDue: boolean;
  createdAt: string;
};

export type PaymentDetail = { payment: Payment; appointment: Appointment | null; doctorBmdcReg: string | null };

/** Starts an SSLCommerz sandbox checkout and leaves the site for the gateway page. */
export async function startPayment(appointmentId: string) {
  const { data } = await apiFetch<{ data: { url: string } }>("/payments/init", {
    method: "POST",
    body: JSON.stringify({ appointmentId }),
  });
  window.location.assign(data.url);
}

/** "BKASH-BKash" -> "BKash via SSLCommerz" */
export function methodLabel(method: string | null) {
  if (!method) return "SSLCommerz";
  return `${method.split("-").pop()} via SSLCommerz`;
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
