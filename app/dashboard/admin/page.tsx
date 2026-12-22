"use client";

import { useState } from "react";

import { BookingsTable } from "@/components/dashboard/admin/bookings-table";
import { DepartmentsPanel } from "@/components/dashboard/admin/departments-panel";
import { DoctorVerification } from "@/components/dashboard/admin/doctor-verification";
import { OverviewPanel } from "@/components/dashboard/admin/overview-panel";
import { TicketsPanel } from "@/components/dashboard/admin/tickets-panel";
import { TransactionsTable } from "@/components/dashboard/admin/transactions-table";
import { UsersTable } from "@/components/dashboard/admin/users-table";
import { RoleGate } from "@/components/dashboard/role-gate";

export default function AdminDashboard() {
  return <RoleGate role="admin" label="admins">{(session) => <Dashboard selfId={session.user.id} />}</RoleGate>;
}

function Dashboard({ selfId }: { selfId: string }) {
  // One counter for the whole page: a change anywhere (verifying a doctor,
  // adding a department) refreshes every panel that might show it.
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);
  const today = new Date().toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-7">
      <header>
        <div className="text-sm text-muted">Platform overview · {today}</div>
        <h1 className="text-[32px] font-extrabold tracking-tight">Admin Dashboard</h1>
      </header>
      <OverviewPanel version={version} />
      <DoctorVerification version={version} onChange={reload} />
      <div className="flex flex-wrap items-start gap-6">
        <UsersTable selfId={selfId} version={version} onChange={reload} />
        <DepartmentsPanel version={version} onChange={reload} />
      </div>
      <TransactionsTable version={version} />
      <BookingsTable version={version} />
      <TicketsPanel />
    </div>
  );
}
