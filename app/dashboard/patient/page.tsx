"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AppointmentList } from "@/components/dashboard/patient/appointment-list";
import { PaymentHistory } from "@/components/dashboard/patient/payment-history";
import { RoleGate } from "@/components/dashboard/role-gate";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/appointments";

type Stats = { upcoming: number; completed: number; cancelled: number; totalPaid: number };

export default function PatientDashboard() {
  return (
    <RoleGate role="user" label="patients">
      {(session) => <Dashboard firstName={session.user.name.split(" ")[0]} />}
    </RoleGate>
  );
}

function Dashboard({ firstName }: { firstName: string }) {
  // Bumped after a cancel so every section reloads.
  const [version, setVersion] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: Stats }>("/appointments/stats")
      .then(({ data }) => active && setStats(data))
      .catch(() => active && setStats(null));
    return () => {
      active = false;
    };
  }, [version]);

  const cards = [
    { label: "Upcoming", value: stats?.upcoming },
    { label: "Completed", value: stats?.completed },
    { label: "Cancelled", value: stats?.cancelled },
    { label: "Total paid", value: stats && formatTaka(stats.totalPaid) },
  ];

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-muted">Welcome back, {firstName}</div>
          <h1 className="text-[32px] font-extrabold tracking-tight">My Appointments</h1>
        </div>
        <Link
          href="/doctors"
          className="flex items-center gap-2 rounded-[14px] bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
        >
          <Plus aria-hidden className="size-4.5" />
          Book new appointment
        </Link>
      </header>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-[18px] border border-line bg-card p-5">
            <div className="text-sm text-muted">{c.label}</div>
            <div className="font-display text-[30px] font-extrabold">{c.value ?? "–"}</div>
          </div>
        ))}
      </div>

      <AppointmentList version={version} onChange={reload} />
      <PaymentHistory version={version} />
    </div>
  );
}
