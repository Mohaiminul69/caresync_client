import { BadgeCheck, Clock, MapPin, Star } from "lucide-react";
import Link from "next/link";

import { DoctorAvatar } from "@/components/doctors/doctor-avatar";
import { SaveDoctorButton } from "@/components/home/save-doctor-button";
import { modeLabel, type Doctor } from "@/lib/doctors";
import { formatTaka } from "@/lib/utils";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const href = `/doctors/${doctor.slug}`;

  return (
    <article className="card-hover flex flex-col gap-4 rounded-[20px] border border-line bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <DoctorAvatar doctor={doctor} className="size-14 rounded-2xl text-lg" />
        <SaveDoctorButton id={doctor.id} name={doctor.name} />
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[17px] font-bold">
            <Link href={href} className="hover:text-brand-ink">
              {doctor.name}
            </Link>
          </h3>
          <BadgeCheck
            role="img"
            aria-label="Verified"
            className="size-4.5 shrink-0 fill-brand text-white"
          />
        </div>
        <div className="text-sm font-semibold text-brand-ink">{doctor.specialty}</div>
        <div className="text-[13px] text-muted">{doctor.degrees}</div>
      </div>

      <div className="flex flex-col gap-2 text-sm text-body">
        <div className="flex items-center gap-2">
          <MapPin aria-hidden className="size-4 shrink-0 text-muted" />
          {doctor.area}, {doctor.city}
        </div>
        <div className="flex items-center gap-2">
          <Star aria-hidden className="size-4 shrink-0 fill-star text-star" />
          <span>
            <b className="text-ink">{doctor.rating.toFixed(1)}</b> ({doctor.reviewCount}) ·{" "}
            {doctor.experienceYears} yrs exp.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock aria-hidden className="size-4 shrink-0 text-muted" />
          {doctor.schedule}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <div className="text-xs text-muted">{modeLabel(doctor.modes)}</div>
          <div className="font-display text-xl font-extrabold">{formatTaka(doctor.fee)}</div>
        </div>
        <Link
          href={href}
          className="rounded-xl bg-brand px-4.5 py-2.75 text-[15px] font-semibold whitespace-nowrap text-white hover:bg-brand-dark"
        >
          Book now
        </Link>
      </div>
    </article>
  );
}
