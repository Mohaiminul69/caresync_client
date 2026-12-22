import type { Payment } from "@/lib/payments";

export type DoctorStatus = "pending" | "verified" | "rejected" | "suspended";
export type DoctorDocument = { label: string; url: string };

export type AdminOverview = {
  period: "6m" | "month" | "year";
  revenue: number;
  payments: number;
  platformFees: number;
  growth: number | null;
  users: { total: number; patients: number; doctors: number; admins: number };
  activeAppointments: number;
  specialties: { slug: string; name: string; bookings: number; share: number }[];
  monthly: { month: string; revenue: number }[];
};

export type AdminDoctor = {
  id: string;
  slug: string;
  name: string;
  email: string;
  department: string;
  specialty: string;
  degrees: string;
  bmdcReg: string;
  city: string;
  area: string;
  clinic: { name: string; address: string };
  documents: DoctorDocument[];
  status: DoctorStatus;
  statusNote: string;
  topRated: boolean;
  appliedAt: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "operator" | "admin";
  suspended: boolean;
  createdAt: string;
  doctor: { id: string; slug: string; status: DoctorStatus; topRated: boolean } | null;
};

export type AdminPayment = Payment & { patientName: string | null };

export const ROLE_LABEL = { user: "Patient", operator: "Doctor", admin: "Admin" } as const;

export const monthLabel = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "short" });

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" });

/** Shared table cell styles from the DashAdmin design. */
export const th = "border-b border-line bg-canvas px-3.5 py-3 text-left text-sm font-semibold text-muted";
export const td = "border-b border-line px-3.5 py-3 text-sm align-middle";
export const tabClass = (on: boolean) =>
  `rounded-[10px] px-3.5 py-2 text-sm font-semibold ${on ? "bg-mint text-mint-ink" : "text-body hover:text-ink"}`;
export const card = "flex min-w-0 flex-col gap-4 rounded-[22px] border border-line bg-card p-6 scroll-mt-6";
