"use client";

import { BadgeCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { RoleGate, Spinner } from "@/components/dashboard/role-gate";
import { SlotManager, type OwnDoctor } from "@/components/dashboard/slot-manager";
import { ApiError, apiFetch } from "@/lib/api";

// The full doctor dashboard (queue, prescriptions, earnings) is built in step 7.
export default function OperatorDashboard() {
  return (
    <RoleGate role="operator" label="doctors">
      {(session) => <Dashboard name={session.user.name} />}
    </RoleGate>
  );
}

function Dashboard({ name }: { name: string }) {
  const [doctor, setDoctor] = useState<OwnDoctor | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: OwnDoctor }>("/doctors/me")
      .then(({ data }) => setDoctor(data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load your profile."));
  }, []);

  if (!doctor && !error) return <Spinner />;

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-muted">Welcome back, {name}</div>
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
