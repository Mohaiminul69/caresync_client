import { BadgeCheck, Calendar, MapPin, Star } from "lucide-react";
import Link from "next/link";

import { SaveDoctorButton } from "@/components/home/save-doctor-button";
import type { FeaturedDoctor } from "@/lib/home-data";
import { formatTaka } from "@/lib/utils";

export function DoctorCard({ doctor }: { doctor: FeaturedDoctor }) {
  return (
    <article className="card-hover flex flex-col gap-4 rounded-[20px] border border-line bg-card p-5.5">
      <div className="flex items-start justify-between gap-3">
        <div
          aria-hidden
          style={{ backgroundColor: doctor.tint }}
          className="flex size-15 items-center justify-center rounded-[18px] font-display text-[19px] font-bold text-navy"
        >
          {doctor.initials}
        </div>
        <SaveDoctorButton name={doctor.name} />
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <h3 className="text-lg font-bold">{doctor.name}</h3>
          <BadgeCheck
            role="img"
            aria-label="Verified"
            className="size-4.5 shrink-0 fill-brand text-white"
          />
        </div>
        <div className="text-[15px] font-semibold text-brand-ink">
          {doctor.specialty}
        </div>
        <div className="text-sm text-muted">{doctor.degree}</div>
      </div>

      <div className="flex flex-col gap-2 text-sm text-body">
        <div className="flex items-center gap-2">
          <MapPin aria-hidden className="size-4 shrink-0 text-muted" />
          {doctor.location}
        </div>
        <div className="flex items-center gap-2">
          <Star aria-hidden className="size-4 shrink-0 fill-star text-star" />
          <span>
            <b className="text-ink">{doctor.rating}</b> ({doctor.reviews} reviews)
            · {doctor.years} yrs exp.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar aria-hidden className="size-4 shrink-0 text-muted" />
          <span>
            Next slot: <b className="text-ink">{doctor.nextSlot}</b>
          </span>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <div className="text-xs text-muted">{doctor.mode}</div>
          <div className="font-display text-xl font-extrabold">
            {formatTaka(doctor.fee)}
          </div>
        </div>
        <Link
          href={`/doctors/${doctor.id}`}
          className="rounded-xl bg-brand px-4.5 py-2.75 text-[15px] font-semibold whitespace-nowrap text-white hover:bg-brand-dark"
        >
          Book now
        </Link>
      </div>
    </article>
  );
}
