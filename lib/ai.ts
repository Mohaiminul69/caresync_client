import type { ConsultMode } from "@/lib/doctors";

export type Urgency = "emergency" | "urgent" | "soon" | "routine";

export type Triage = {
  department: string;
  urgency: Urgency;
  howSoon: string;
  summary: string;
  redFlags: string[];
  selfCare: string[];
  mode: ConsultMode | "either";
};

export type SuggestedDoctor = {
  slug: string;
  name: string;
  image: string | null;
  department: string;
  specialty: string;
  area: string;
  city: string;
  fee: number;
  rating: number;
  reviewCount: number;
  nextSlot: { date: string; startTime: string; mode: ConsultMode } | null;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  triage: Triage | null;
  doctors: SuggestedDoctor[];
};

export type ChatSummary = { id: string; title: string; updatedAt: string };
export type Chat = ChatSummary & { messages: ChatMessage[] };

export const URGENCY_STYLE: Record<Urgency, { label: string; className: string }> = {
  emergency: { label: "Emergency", className: "bg-[#FDECEC] text-[#7A1F17]" },
  urgent: { label: "Urgent", className: "bg-[#FFF1E6] text-[#8A3B12]" },
  soon: { label: "Soon", className: "bg-[#FFF6E5] text-[#8A5A00]" },
  routine: { label: "Routine", className: "bg-mint text-mint-ink" },
};

export const EXAMPLES = [
  "I have a headache behind my eyes every morning",
  "My knee hurts when I climb stairs",
  "Which doctor for my child’s cough?",
  "When is my next appointment?",
  "Can I get a refund if I cancel?",
];
