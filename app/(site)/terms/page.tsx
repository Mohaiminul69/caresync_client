import type { Metadata } from "next";

import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Terms of Service · CareSync" };

const sections = [
  { heading: "The service", body: "CareSync is a booking platform that connects patients with independent, BMDC-registered doctors. Medical advice and treatment are the responsibility of the doctor you consult." },
  { heading: "Not for emergencies", body: "CareSync is not an emergency service. For chest pain, breathing difficulty, severe bleeding or any life-threatening situation, call 999 or go to the nearest hospital." },
  { heading: "Bookings and payments", body: "A slot is confirmed only after payment succeeds. Unpaid bookings can be cancelled from your dashboard. If a doctor cancels or a paid slot cannot be held, the full fee is refunded." },
  { heading: "AI Health Assistant", body: "The assistant gives general guidance on urgency and which department to see. It does not diagnose conditions or prescribe medicine and is not a substitute for a doctor." },
  { heading: "Doctor accounts", body: "Doctors must provide accurate registration and degree documents. CareSync may reject, suspend or remove profiles that are inaccurate or receive serious complaints." },
  { heading: "Acceptable use", body: "Do not book slots you do not intend to attend, impersonate others, or misuse reviews. We may suspend accounts that break these terms." },
];

export default function TermsPage() {
  return <PolicyPage title="Terms of Service" updated="1 December 2026" sections={sections} />;
}
