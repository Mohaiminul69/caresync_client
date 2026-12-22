"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";

import { dashboardPath, useSession } from "@/lib/auth-client";

type Session = NonNullable<ReturnType<typeof useSession>["data"]>;

/** Renders children only for the given role. The API enforces the same rule. */
export function RoleGate({
  role,
  label,
  children,
}: {
  /** "any" lets every signed-in role through. */
  role: "user" | "operator" | "admin" | "any";
  label: string;
  children: (session: Session) => React.ReactNode;
}) {
  const { data: session, isPending } = useSession();

  if (isPending) return <Spinner />;

  if (!session || (role !== "any" && session.user.role !== role)) {
    return (
      <section className="flex flex-col items-start gap-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight">This dashboard is for {label}</h1>
        <p className="text-body">You are signed in with a different account type.</p>
        <Link
          href={dashboardPath(session?.user.role)}
          className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          Go to my dashboard
        </Link>
      </section>
    );
  }

  return children(session);
}

export function Spinner() {
  return (
    <div className="flex justify-center py-24">
      <Loader2 aria-label="Loading" className="size-6 animate-spin text-brand-ink" />
    </div>
  );
}
