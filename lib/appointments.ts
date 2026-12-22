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
  doctor: { id: string; name: string; slug: string };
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
  createdAt: string;
  patient?: { id: string; name: string; email: string };
};
