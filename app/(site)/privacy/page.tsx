import type { Metadata } from "next";

import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Privacy Policy · CareSync" };

const sections = [
  { heading: "What we collect", body: "Your name, email, phone number and profile photo; the appointments you book; payment records from SSLCommerz (we never see or store card or mobile wallet PINs); and the prescriptions and notes your doctor writes for you." },
  { heading: "How we use it", body: "To book and confirm appointments, send receipts, let your doctor see your visit history with them, and answer support requests. Symptoms you type into the AI Health Assistant are processed to suggest a department and are stored in your account so you can revisit them." },
  { heading: "Who can see your health records", body: "Only you and the doctor you consulted. Doctors see the history of visits with them, not visits with other doctors. CareSync staff access records only to resolve a complaint you raise." },
  { heading: "Sharing", body: "We do not sell personal data. We share only what is needed with SSLCommerz to process payments, and with authorities when Bangladeshi law requires it." },
  { heading: "Your choices", body: "You can update your profile at any time from Profile Settings, and ask support to delete your account. Payment records are kept for the period required by tax law." },
];

export default function PrivacyPage() {
  return <PolicyPage title="Privacy Policy" updated="1 December 2026" sections={sections} />;
}
