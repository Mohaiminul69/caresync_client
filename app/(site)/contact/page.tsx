import { Clock, Mail, MapPin, PhoneCall, Siren } from "lucide-react";
import type { Metadata } from "next";

import { Reveal } from "@/components/home/reveal";
import { ContactForm } from "@/components/site/contact-form";

export const metadata: Metadata = {
  title: "Contact · CareSync",
  description: "Call the CareSync hotline, send the support team a message, or visit our office in Dhanmondi, Dhaka.",
};

const channels = [
  { icon: PhoneCall, title: "Patient hotline", value: "09612-345678", href: "tel:+8809612345678", note: "8 AM – 10 PM, every day" },
  { icon: Mail, title: "Email support", value: "support@caresync.com", href: "mailto:support@caresync.com", note: "Replies within one working day" },
  { icon: Clock, title: "Doctor partnerships", value: "01711-246810", href: "tel:+8801711246810", note: "Sun – Thu, 10 AM – 6 PM" },
];

const faqs = [
  {
    q: "How do I get a refund for a cancelled appointment?",
    a: "If a doctor cancels, or a paid slot could not be held for you, the full fee is refunded to your bKash, Nagad or card within 5–7 working days. Write to us with your booking reference if it has not arrived.",
  },
  {
    q: "Can I cancel a booking myself?",
    a: "Yes. Unpaid bookings can be cancelled from My Appointments in your dashboard. For a paid booking, contact support at least 6 hours before the appointment.",
  },
  {
    q: "How are doctors verified?",
    a: "Our team checks each doctor's BMDC registration and degree certificates before the profile is published, and suspends profiles when a licence lapses.",
  },
  {
    q: "My video consultation link is not working.",
    a: "Join from the latest Chrome or Safari and allow camera and microphone access. If it still fails, call the hotline and we will connect you with the doctor by phone.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="bg-card">
        <div className="shell flex flex-col gap-5 py-14 sm:py-18">
          <span className="self-start rounded-full bg-mint px-3.5 py-1.5 text-sm font-semibold text-mint-ink">Contact & support</span>
          <h1 className="max-w-180 text-[38px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[52px]">
            We&apos;re here to help, <span className="text-brand-ink">seven days a week.</span>
          </h1>
          <p className="max-w-160 text-[18px] text-body">
            Questions about a booking, a payment or joining as a doctor? Call us, or send a message and we will reply with
            a ticket number you can quote.
          </p>
          <div role="alert" className="mt-2 flex items-start gap-3 rounded-2xl border border-[#F5C2C7] bg-[#FDECEE] p-4 text-[#8A1C2B] dark:border-[#5c2630] dark:bg-[#2a1418] dark:text-[#ffb4bf]">
            <Siren aria-hidden className="mt-0.5 size-5 shrink-0" />
            <p>
              <strong>Medical emergency?</strong> Do not wait for a reply. Call <a href="tel:999" className="font-bold underline">999</a> or go
              to the nearest hospital emergency department.
            </p>
          </div>
        </div>
      </section>

      <section className="shell grid gap-5 py-12 md:grid-cols-3">
        {channels.map((c, index) => (
          <Reveal key={c.title} index={index} className="grid">
            <a href={c.href} className="card-hover flex flex-col gap-2 rounded-[20px] border border-line bg-card p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-mint text-mint-ink">
              <c.icon aria-hidden className="size-5" />
            </span>
            <span className="text-sm font-semibold text-muted">{c.title}</span>
            <span className="text-xl font-bold">{c.value}</span>
            <span className="text-sm text-body">{c.note}</span>
            </a>
          </Reveal>
        ))}
      </section>

      <section id="support" className="shell flex scroll-mt-6 flex-wrap items-start gap-6 pb-14">
        <div className="min-w-0 flex-[999_1_480px]">
          <ContactForm />
        </div>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
          <div className="overflow-hidden rounded-[22px] border border-line bg-card">
            <iframe
              title="CareSync office on the map"
              src="https://www.google.com/maps?q=Satmasjid+Road,+Dhanmondi,+Dhaka+1209&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-64 w-full border-0"
            />
            <div className="flex gap-3 p-5">
              <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-ink" />
              <div>
                <div className="font-bold">CareSync Health Ltd.</div>
                <p className="text-sm text-body">Level 6, House 48, Satmasjid Road, Dhanmondi, Dhaka 1209</p>
                <p className="mt-1 text-sm text-muted">Office hours: Sun – Thu, 9 AM – 6 PM</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-card">
        <div className="shell flex flex-col gap-6 py-14">
          <h2 className="text-3xl font-extrabold tracking-tight">Common questions</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {faqs.map((f, index) => (
              <Reveal key={f.q} index={index}>
                <details className="group rounded-2xl border border-line bg-canvas p-5">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">
                  <span className="mr-2 inline-block text-brand-ink transition group-open:rotate-45">+</span>
                  {f.q}
                </summary>
                <p className="mt-3 text-body">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
