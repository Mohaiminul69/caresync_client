export type ConsultMode = "in-person" | "online";

export type Doctor = {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  department: string;
  specialty: string;
  focus: string;
  degrees: string;
  bmdcReg: string;
  experienceYears: number;
  patientsCount: number;
  rating: number;
  reviewCount: number;
  city: string;
  area: string;
  clinic: { name: string; address: string };
  schedule: string;
  fee: number;
  followUpFee: number;
  modes: ConsultMode[];
  bio: string;
  expertise: string[];
  experience: { role: string; place: string; period: string }[];
  languages: string[];
  topRated: boolean;
};

export type Review = {
  id: string;
  patientName: string;
  rating: number;
  comment: string;
  mode: ConsultMode;
  createdAt: string;
};

export type Department = {
  slug: string;
  name: string;
  blurb: string;
  doctorCount: number;
};

export type Page<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type DoctorDetail = {
  doctor: Doctor;
  reviews: { breakdown: Record<string, number>; latest: Review[] };
};

export const SORT_OPTIONS = [
  { value: "rating", label: "Top rated" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "experience", label: "Most experienced" },
] as const;

export const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"];

export function modeLabel(modes: ConsultMode[]) {
  return modes.map((m) => (m === "online" ? "Online" : "In-person")).join(" · ");
}

export function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}
