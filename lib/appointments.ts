import type { ConsultMode } from "@/lib/doctors";

/** Mirrors the server; the server's total is what the patient pays. */
export const PLATFORM_FEE = 50;

export type PublicSlot = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: ConsultMode;
  available: boolean;
};

export type SlotState = "open" | "held" | "booked";

export type OwnSlot = Omit<PublicSlot, "available"> & { state: SlotState };

export type AppointmentStatus = "pending" | "confirmed" | "in-progress" | "completed" | "cancelled";

export type Appointment = {
  id: string;
  ref: string;
  doctor: { id: string; name: string; slug: string; department?: string };
  clinic: { name: string; address: string };
  date: string;
  startTime: string;
  endTime: string;
  mode: ConsultMode;
  reason: string;
  fee: number;
  platformFee: number;
  total: number;
  status: AppointmentStatus;
  paymentStatus: "unpaid" | "paid";
  holdExpiresAt: string | null;
  cancelReason: string | null;
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string;
  patient?: { id: string; name: string; email: string };
};

/** Badge colours from the DashPatient design. */
export const STATUS_META: Record<AppointmentStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-[#FFF6E5] text-[#8A5A00]" },
  confirmed: { label: "Confirmed", className: "bg-success-bg text-success-ink" },
  "in-progress": { label: "In progress", className: "bg-mint text-mint-ink" },
  completed: { label: "Completed", className: "bg-[#E4E9FB] text-[#2B3F8F]" },
  cancelled: { label: "Cancelled", className: "bg-soft text-body" },
};

export const formatTaka = (n: number) => `৳${n.toLocaleString("en-IN")}`;
