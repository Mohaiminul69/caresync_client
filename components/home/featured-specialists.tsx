import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { DoctorCard } from "@/components/home/doctor-card";
import { SectionHeading } from "@/components/home/section-heading";
import { featuredDoctors } from "@/lib/home-data";

export function FeaturedSpecialists() {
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
          {featuredDoctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      </div>
    </section>
  );
}
