"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { RoleGate, Spinner } from "@/components/dashboard/role-gate";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { apiFetch } from "@/lib/api";
import type { Doctor } from "@/lib/doctors";
import { useSavedIds } from "@/lib/saved";

export default function SavedSpecialistsPage() {
  return <RoleGate role="user" label="patients">{() => <SavedList />}</RoleGate>;
}

function SavedList() {
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);
  const [failed, setFailed] = useState(false);
  // Unsaving a card here hides it at once, without another request.
  const savedIds = useSavedIds(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: Doctor[] }>("/saved-doctors")
      .then(({ data }) => active && setDoctors(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const shown = doctors?.filter((d) => !savedIds || savedIds.has(d.id)) ?? null;

  return (
    <div className="flex flex-col gap-7">
      <header>
        <div className="text-sm text-muted">Doctors you bookmarked for later</div>
        <h1 className="text-[32px] font-extrabold tracking-tight">Saved Specialists</h1>
      </header>

      {failed ? (
        <p className="rounded-2xl border border-line bg-card p-6 text-body">
          Your saved specialists could not be loaded. Please refresh the page.
        </p>
      ) : !shown ? (
        <Spinner />
      ) : shown.length === 0 ? (
        <section className="flex flex-col items-center gap-3 rounded-[22px] border border-dashed border-line-strong bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-mint text-mint-ink">
            <Heart aria-hidden className="size-6" />
          </span>
          <h2 className="text-xl font-bold">No saved specialists yet</h2>
          <p className="max-w-100 text-body">
            Tap the heart on any doctor&apos;s card to keep them here for quick booking.
          </p>
          <Link href="/doctors" className="mt-2 rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
            Find specialists
          </Link>
        </section>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
}
