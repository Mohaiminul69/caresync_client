import {
  BadgeCheck,
  CalendarCheck,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/home/reveal";
import { SectionHeading } from "@/components/home/section-heading";

export const metadata: Metadata = {
  title: "About Us · CareSync",
  description:
    "CareSync connects patients across Bangladesh with BMDC-verified specialists for in-person and video consultations.",
};

const stats = [
  { value: "350+", label: "BMDC-verified specialists" },
  { value: "6", label: "Departments, from cardiology to paediatrics" },
  { value: "8", label: "Divisions served, in person and online" },
  { value: "4.8/5", label: "Average rating from patients" },
];

const values = [
  {
    icon: ShieldCheck,
    title: "Verified, every time",
    text: "Each doctor's BMDC registration and degree certificates are checked by our team before their profile goes live. Profiles are suspended the moment a licence lapses.",
  },
  {
    icon: CalendarCheck,
    title: "A slot that is really yours",
    text: "Paid bookings lock the exact time with the doctor. No double bookings, no long queues at the chamber, and a receipt for every taka.",
  },
  {
    icon: Video,
    title: "Care beyond Dhaka",
    text: "Video consultations bring specialists from Dhaka, Chattogram and Sylhet to patients in every district, without a long bus journey.",
  },
  {
    icon: Lock,
    title: "Your records stay private",
    text: "Prescriptions and visit notes are visible only to you and your doctor. We never sell health data, and payments run through SSLCommerz.",
  },
];

const steps = [
  {
    icon: Stethoscope,
    title: "Doctor applies",
    text: "Specialists sign up and submit their BMDC registration, degrees and chamber details.",
  },
  {
    icon: BadgeCheck,
    title: "We verify",
    text: "Our medical operations team checks every document against the BMDC register.",
  },
  {
    icon: Sparkles,
    title: "Profile goes live",
    text: "Verified doctors publish their slots. Top-rated doctors earn a badge from patient reviews.",
  },
];

const standards = [
  "Every doctor holds a current BMDC registration, checked before their profile goes live.",
  "Prescriptions are issued only after a consultation, with diagnosis, dose and follow-up written out.",
  "Doctors see a patient's history of visits with them, so care continues between appointments.",
  "Emergency symptoms are directed to 999 or the nearest hospital, never to a booking queue.",
  "Video consultations follow the same standards as chamber visits, with the same doctor and fee.",
  "Patient complaints are reviewed by our medical team within two working days.",
];

const partners = [
  { name: "Green Road Heart Centre", area: "Panthapath, Dhaka" },
  { name: "Uttara Mother & Child Care", area: "Uttara, Dhaka" },
  { name: "Gulshan Skin & Laser Centre", area: "Gulshan 2, Dhaka" },
  { name: "Banani Medical Consultation Centre", area: "Banani, Dhaka" },
  { name: "Panchlaish Ortho Care", area: "Panchlaish, Chattogram" },
  { name: "Surma Heart & Medical Centre", area: "Zindabazar, Sylhet" },
  { name: "Padma Neuro Care", area: "Laxmipur, Rajshahi" },
  { name: "Khulna Skin Point", area: "Khalishpur, Khulna" },
];

const team = [
  {
    name: "Dr. Tahmina Akter",
    role: "Co-founder & Chief Medical Officer",
    note: "Former registrar, Dhaka Medical College Hospital",
  },
  {
    name: "Arif Chowdhury",
    role: "Co-founder & CEO",
    note: "Built payment products for Bangladeshi fintechs for a decade",
  },
  {
    name: "Shafiqul Islam",
    role: "Head of Doctor Verification",
    note: "Leads the team that reviews every licence and certificate",
  },
  {
    name: "Nadia Rahman",
    role: "Patient Support Lead",
    note: "Runs our hotline, open 8 AM to 10 PM every day",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-card">
        <div className="shell flex flex-col gap-6 py-16 sm:py-22">
          <span className="self-start rounded-full bg-mint px-3.5 py-1.5 text-sm font-semibold text-mint-ink">
            About CareSync
          </span>
          <h1 className="max-w-205 text-[38px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[54px]">
            Making it simple to see the right doctor,{" "}
            <span className="text-brand-ink">anywhere in Bangladesh.</span>
          </h1>
          <p className="max-w-170 text-[19px] leading-[1.6] text-body">
            CareSync started in Dhaka in 2024 after our founders spent one too
            many mornings in crowded chambers waiting for a serial number. Today
            patients book verified specialists, pay online and get a confirmed
            time, whether they visit the clinic or consult by video.
          </p>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-[20px] border border-line bg-canvas p-5"
              >
                <dt className="text-sm text-body">{s.label}</dt>
                <dd className="order-first font-display text-[34px] font-extrabold text-brand-ink">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="shell flex flex-col gap-10 py-18">
        <SectionHeading
          eyebrow="What we stand for"
          title="Healthcare people can trust"
        >
          Four promises shape every feature we build, for patients and doctors
          alike.
        </SectionHeading>
        <div className="grid gap-5 sm:grid-cols-2">
          {values.map((v, index) => (
            <Reveal key={v.title} index={index} className="grid">
              <article className="flex gap-4 rounded-[20px] border border-line bg-card p-6">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mint text-mint-ink">
                  <v.icon aria-hidden className="size-6" />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-lg font-bold">{v.title}</h3>
                  <p className="text-body">{v.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-card">
        <div className="shell flex flex-col gap-10 py-18">
          <SectionHeading
            eyebrow="Doctor verification"
            title="How a doctor joins CareSync"
          />
          <ol className="grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal
                as="li"
                key={s.title}
                index={i}
                className="flex flex-col gap-3 rounded-[20px] bg-canvas p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-white">
                    <s.icon aria-hidden className="size-5" />
                  </span>
                  <span className="text-sm font-bold text-muted">
                    Step {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="text-body">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell flex flex-wrap gap-10 py-18">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6">
          <SectionHeading
            eyebrow="Core clinical standards"
            title="The rules every consultation follows"
          />
          <ul className="flex flex-col gap-3">
            {standards.map((item) => (
              <li key={item} className="flex gap-3 text-body">
                <BadgeCheck
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 fill-brand text-white"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6">
          <SectionHeading
            eyebrow="Partner medical centres"
            title="Chambers our doctors practise from"
          />
          <ul className="grid gap-3 sm:grid-cols-2">
            {partners.map((p) => (
              <li
                key={p.name}
                className="rounded-2xl border border-line bg-card p-4"
              >
                <div className="font-semibold">{p.name}</div>
                <div className="text-sm text-muted">{p.area}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-card">
        <div className="shell flex flex-col gap-10 py-18">
          <SectionHeading
            eyebrow="Our team"
            title="Our team and healthcare advisory board"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m, index) => (
              <Reveal key={m.name} index={index} className="grid">
                <article className="flex flex-col gap-3 rounded-[20px] border border-line bg-card p-6">
                  <span
                    aria-hidden
                    className="flex size-14 items-center justify-center rounded-2xl bg-aqua font-display text-lg font-bold text-navy"
                  >
                    {m.name
                      .replace("Dr. ", "")
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div>
                    <h3 className="font-bold">{m.name}</h3>
                    <div className="text-sm font-semibold text-brand-ink">
                      {m.role}
                    </div>
                  </div>
                  <p className="text-sm text-body">{m.note}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-navy p-8 text-white sm:p-12">
          <div className="flex max-w-140 flex-col gap-2">
            <HeartHandshake aria-hidden className="size-8 text-aqua" />
            <h2 className="text-[28px] font-extrabold tracking-tight">
              Ready when you need a doctor
            </h2>
            <p className="text-[#B7C8D1]">
              Search by department, fee or city and book a confirmed slot in
              minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/doctors"
              className="rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
            >
              Find specialists
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-[#3A5F73] px-5 py-3 font-semibold text-white hover:bg-navy-soft"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
