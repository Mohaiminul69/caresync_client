"use client";

import { BadgeCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { DoctorApplication, VerificationStatus } from "@/components/dashboard/operator/doctor-application";
import { AnalyticsPanel } from "@/components/dashboard/operator/analytics-panel";
import { PatientQueue } from "@/components/dashboard/operator/patient-queue";
import { PrescriptionEditor } from "@/components/dashboard/operator/prescription-editor";
import { RoleGate, Spinner } from "@/components/dashboard/role-gate";
import { SlotManager, type OwnDoctor } from "@/components/dashboard/slot-manager";
import { ApiError, apiFetch } from "@/lib/api";
import type { Appointment } from "@/lib/appointments";

export default function OperatorDashboard() {
  return (
    <RoleGate role="operator" label="doctors">
      {(session) => <Dashboard name={session.user.name} />}
    </RoleGate>
  );
}

function greeting() {
  const hour = Number(new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour: "numeric", hour12: false }));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function Dashboard({ name }: { name: string }) {
  const [doctor, setDoctor] = useState<OwnDoctor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [noProfile, setNoProfile] = useState(false);
  // Bumped after queue changes so analytics and the queue reload together.
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    apiFetch<{ data: OwnDoctor }>("/doctors/me")
      .then(({ data }) => setDoctor(data))
      .catch((err) => {
        if (err instanceof ApiError && err.code === "NO_DOCTOR_PROFILE") setNoProfile(true);
        else setError(err instanceof ApiError ? err.message : "Could not load your profile.");
      });
  }, []);

  const openEditor = (appt: Appointment) => {
    setEditing(appt);
    requestAnimationFrame(() => document.getElementById("prescription")?.scrollIntoView({ behavior: "smooth" }));
  };

  if (!doctor && !error && !noProfile) return <Spinner />;

  const today = new Date().toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-muted">
            {greeting()}, {name} · {today}
          </div>
          <h1 className="text-[32px] font-extrabold tracking-tight">Doctor Dashboard</h1>
        </div>
        {doctor?.status === "verified" && (
          <span className="flex items-center gap-1.5 rounded-full bg-mint px-3.5 py-2 text-sm font-bold text-mint-ink">
            <BadgeCheck aria-hidden className="size-4 fill-brand text-white" />
            Verified specialist · BMDC {doctor.bmdcReg}
          </span>
        )}
      </header>

      {noProfile && !doctor ? (
        <DoctorApplication onSubmitted={setDoctor} />
      ) : error || !doctor ? (
        <p className="rounded-2xl border border-line bg-card p-6 text-body">{error}</p>
      ) : doctor.status !== "verified" ? (
        <VerificationStatus doctor={doctor} onUpdated={setDoctor} />
      ) : (
        <>
          <AnalyticsPanel version={version} />
          <div className="flex flex-wrap items-start gap-6">
            <div id="slots" className="min-w-0 flex-[1_1_440px] scroll-mt-6">
              <SlotManager doctor={doctor} />
            </div>
            <div className="min-w-0 flex-[1_1_440px]">
              <PatientQueue
                version={version}
                onChange={reload}
                onPrescribe={openEditor}
                selectedId={editing?.id ?? null}
              />
            </div>
          </div>
          {editing && (
            <PrescriptionEditor
              key={editing.id}
              appt={editing}
              onClose={() => setEditing(null)}
              onSaved={(a) => {
                setEditing(a);
                reload();
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
