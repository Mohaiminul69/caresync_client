"use client";

import { ArrowLeft, HeartPulse, Printer } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { RoleGate, Spinner } from "@/components/dashboard/role-gate";
import { ApiError, apiFetch } from "@/lib/api";
import type { Appointment } from "@/lib/appointments";
import { formatDate, formatTime } from "@/lib/time";

export default function PrescriptionPage() {
  return (
    <RoleGate role="user" label="patients">
      {(session) => <PrescriptionView patient={session.user.name} />}
    </RoleGate>
  );
}

const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });

function PrescriptionView({ patient }: { patient: string }) {
  const { id } = useParams<{ id: string }>();
  const [appt, setAppt] = useState<Appointment | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: Appointment }>(`/appointments/${encodeURIComponent(id)}`)
      .then(({ data }) => setAppt(data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load this prescription."));
  }, [id]);

  if (error) return <p className="py-12 text-body">{error}</p>;
  if (!appt) return <Spinner />;
  const rx = appt.prescription;
  if (!rx) return <p className="py-12 text-body">Your doctor has not issued a prescription for this visit yet.</p>;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/dashboard/patient" className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
          <ArrowLeft aria-hidden className="size-4" />
          Back to appointments
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          <Printer aria-hidden className="size-4" />
          Print / Save as PDF
        </button>
      </div>

      <article className="flex flex-col gap-5 rounded-[22px] border border-line bg-card p-7 print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div>
            <div className="font-display text-xl font-extrabold">{appt.doctor.name}</div>
            <div className="text-sm text-muted">{appt.clinic.name}</div>
            <div className="text-xs text-muted">{appt.clinic.address}</div>
          </div>
          <div className="flex items-center gap-2 text-right">
            <div>
              <div className="font-display text-lg font-bold">Prescription</div>
              <div className="text-xs text-muted">Ref {appt.ref}</div>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-white">
              <HeartPulse aria-hidden className="size-6" />
            </span>
          </div>
        </header>

        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <div><dt className="inline text-muted">Patient: </dt><dd className="inline font-medium">{patient}</dd></div>
          <div><dt className="inline text-muted">Visit: </dt><dd className="inline font-medium">{formatDate(appt.date)} · {formatTime(appt.startTime)} · {appt.mode === "online" ? "Online" : "In-person"}</dd></div>
          <div className="sm:col-span-2"><dt className="inline text-muted">Complaint: </dt><dd className="inline font-medium">{appt.reason || "Not given"}</dd></div>
        </dl>

        <div>
          <h2 className="mb-1 text-sm font-bold tracking-[0.05em] text-muted uppercase">Diagnosis</h2>
          <p className="font-semibold">{rx.diagnosis}</p>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-bold tracking-[0.05em] text-muted uppercase">Rx</h2>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-120 text-sm">
              <thead className="bg-canvas text-left text-muted">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Medicine</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Dose</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">When</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Duration</th>
                </tr>
              </thead>
              <tbody>
                {rx.medicines.map((m, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="px-3.5 py-2.5 font-semibold">{m.name}</td>
                    <td className="px-3.5 py-2.5">{m.dose}</td>
                    <td className="px-3.5 py-2.5">{m.when}</td>
                    <td className="px-3.5 py-2.5">{m.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {rx.advice && (
          <div>
            <h2 className="mb-1 text-sm font-bold tracking-[0.05em] text-muted uppercase">Advice &amp; tests</h2>
            <p className="whitespace-pre-line text-body">{rx.advice}</p>
          </div>
        )}

        <footer className="flex flex-wrap justify-between gap-3 border-t border-line pt-4 text-sm">
          <span>{rx.followUpDate ? <>Follow-up: <b>{longDate(rx.followUpDate)}</b></> : "No follow-up needed"}</span>
          <span className="text-muted">Issued {rx.issuedAt && new Date(rx.issuedAt).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" })} via CareSync</span>
        </footer>
      </article>
    </div>
  );
}
