"use client";

import { BadgeCheck, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { SlotManager, type OwnDoctor } from "@/components/dashboard/slot-manager";
import { ApiError, apiFetch } from "@/lib/api";
import { dashboardPath, useSession } from "@/lib/auth-client";

// The full doctor dashboard (queue, prescriptions, earnings) is built in step 7.
export default function OperatorDashboard() {
  const { data: session, isPending } = useSession();
  const [doctor, setDoctor] = useState<OwnDoctor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isOperator = session?.user.role === "operator";

  useEffect(() => {
    if (!isOperator) return;
    apiFetch<{ data: OwnDoctor }>("/doctors/me")
      .then(({ data }) => setDoctor(data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load your profile."));
  }, [isOperator]);

  if (isPending || (isOperator && !doctor && !error)) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 aria-label="Loading" className="size-6 animate-spin text-brand-ink" />
      </div>
    );
  }

  if (!isOperator) {
    return (
      <section className="shell flex flex-col items-start gap-4 py-20">
        <h1 className="text-3xl font-extrabold tracking-tight">This dashboard is for doctors</h1>
        <Link href={dashboardPath(session?.user.role)} className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
          Go to my dashboard
        </Link>
      </section>
    );
  }

  return (
    <div className="shell flex flex-col gap-7 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-muted">Welcome back, {session.user.name}</div>
          <h1 className="text-[32px] font-extrabold tracking-tight">Doctor Dashboard</h1>
        </div>
        {doctor?.status === "verified" && (
          <span className="flex items-center gap-1.5 rounded-full bg-mint px-3.5 py-2 text-sm font-bold text-mint-ink">
            <BadgeCheck aria-hidden className="size-4 fill-brand text-white" />
            Verified specialist · BMDC {doctor.bmdcReg}
          </span>
        )}
      </header>
      {error || !doctor ? (
        <p className="rounded-2xl border border-line bg-card p-6 text-body">{error}</p>
      ) : (
        <div className="max-w-3xl">
          <SlotManager doctor={doctor} />
        </div>
      )}
    </div>
  );
}
