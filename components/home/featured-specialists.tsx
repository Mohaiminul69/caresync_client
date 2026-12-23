import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/home/reveal";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { SectionHeading } from "@/components/home/section-heading";
import type { Doctor, Page } from "@/lib/doctors";
import { serverGet } from "@/lib/server-api";

export async function FeaturedSpecialists() {
  const doctors = await serverGet<Page<Doctor>>("/doctors?sort=rating&limit=4")
    .then((page) => page.data)
    .catch(() => []);
  if (doctors.length === 0) return null;

  return (
    <section id="specialists" className="py-16 sm:py-24">
      <div className="shell flex flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionHeading
            eyebrow="Featured specialists"
            title="Top-rated doctors, open this week"
          >
            Every specialist is verified against their BMDC registration before
            they can take bookings.
          </SectionHeading>
          <Link
            href="/doctors"
            className="flex items-center gap-2 py-3 font-semibold text-brand-ink hover:underline"
          >
            View all doctors
            <ArrowRight aria-hidden className="size-4.5" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((doctor, index) => (
            <Reveal key={doctor.id} index={index} className="grid">
              <DoctorCard doctor={doctor} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
