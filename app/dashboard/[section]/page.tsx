"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { dashboardPath, useSession } from "@/lib/auth-client";

// Temporary landing until the patient, operator and admin dashboards are built.
export default function DashboardPlaceholder() {
  const { section } = useParams<{ section: string }>();
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 aria-label="Loading" className="size-6 animate-spin text-brand-ink" />
      </div>
    );
  }

  const home = dashboardPath(session?.user.role);
  const allowed = session && home === `/dashboard/${section}`;

  return (
    <section className="shell flex flex-col items-start gap-4 py-20">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {allowed ? `Welcome, ${session.user.name}` : "This dashboard is not yours"}
      </h1>
      <p className="max-w-xl text-body">
        {allowed
          ? "Your dashboard is being prepared. Appointments, payments and records will appear here."
          : "You are signed in with a different role."}
      </p>
      <Link
        href={allowed ? "/doctors" : home}
        className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
      >
        {allowed ? "Find a specialist" : "Go to my dashboard"}
      </Link>
    </section>
  );
}
