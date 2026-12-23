import { Calendar, CreditCard, Search, Video } from "lucide-react";

import { Reveal } from "@/components/home/reveal";
import { SectionHeading } from "@/components/home/section-heading";

const steps = [
  {
    title: "Find Doctor",
    icon: Search,
    text: "Search by specialty, condition, city or fee, and compare verified profiles side by side.",
  },
  {
    title: "Pick Slot",
    icon: Calendar,
    text: "See real open times and choose in-person at the clinic or an online video visit.",
  },
  {
    title: "Instant Payment",
    icon: CreditCard,
    text: "Pay with bKash, Nagad or card through SSLCommerz. Your slot is locked the moment it clears.",
  },
  {
    title: "Get Consultation",
    icon: Video,
    text: "Meet your doctor, then find your digital prescription and notes in your dashboard.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="py-16 sm:py-24">
      <div className="shell flex flex-col gap-12">
        <SectionHeading
          eyebrow="How CareSync works"
          title="From symptom to consultation in four steps"
          className="max-w-none items-center text-center"
        />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ title, icon: Icon, text }, index) => (
            <Reveal
              as="li"
              key={title}
              index={index}
              className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-card p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-13 items-center justify-center rounded-2xl bg-brand text-white">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span
                  aria-hidden
                  className="font-display text-[34px] font-extrabold text-step"
                >
                  0{index + 1}
                </span>
              </div>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="text-[15px] text-body">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
