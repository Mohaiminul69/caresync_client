"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Pager } from "@/components/dashboard/admin/pager";
import { ApiError, apiFetch } from "@/lib/api";
import { card, shortDate, tabClass, td, th, type AdminDoctor, type DoctorStatus } from "@/lib/admin";
import type { Page } from "@/lib/doctors";

type Result = Page<AdminDoctor> & { counts: Record<DoctorStatus, number> };
const TABS: { status: DoctorStatus; label: string }[] = [
  { status: "pending", label: "Pending" },
  { status: "verified", label: "Verified" },
  { status: "rejected", label: "Rejected" },
  { status: "suspended", label: "Suspended" },
];
const DONE: Record<DoctorStatus, string> = {
  verified: "is verified and now listed.",
  rejected: "was rejected.",
  suspended: "is suspended and hidden from search.",
  pending: "",
};

const primary = "rounded-[10px] bg-brand px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50";
const danger =
  "rounded-[10px] border border-[#F1B8B2] bg-card px-3.5 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-60";
const plain = "rounded-[10px] border border-line-strong bg-card px-3.5 py-2 text-sm font-semibold disabled:opacity-60";

export function DoctorVerification({ version, onChange }: { version: number; onChange: () => void }) {
  const [status, setStatus] = useState<DoctorStatus>("pending");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<Result>(`/admin/doctors?status=${status}&page=${page}&limit=8`)
      .then((res) => active && (setResult(res), setError(null)))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load doctors."));
    return () => {
      active = false;
    };
  }, [status, page, version]);

  return (
    <section id="doctors" className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[21px] font-bold">Doctor verification</h2>
        <div role="tablist" aria-label="Doctor status" className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.status}
              type="button"
              role="tab"
              aria-selected={t.status === status}
              onClick={() => (setStatus(t.status), setPage(1))}
              className={tabClass(t.status === status)}
            >
              {t.label}
              {result && ` (${result.counts[t.status]})`}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="text-body">{error}</p>
      ) : result && result.data.length === 0 ? (
        <p className="rounded-2xl bg-soft p-6 text-center text-muted">No {status} doctors.</p>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border border-line">
          <table className="w-full min-w-215 border-separate border-spacing-0">
            <thead>
              <tr>
                <th scope="col" className={th}>Doctor</th>
                <th scope="col" className={th}>BMDC Reg.</th>
                <th scope="col" className={th}>Documents</th>
                <th scope="col" className={th}>Applied</th>
                <th scope="col" className={th}>Decision</th>
              </tr>
            </thead>
            <tbody>
              {result?.data.map((d) => (
                <DoctorRow key={d.id} doctor={d} onChange={onChange} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pager page={page} totalPages={result.meta.totalPages} onPage={setPage} />}
    </section>
  );
}

function DoctorRow({ doctor: d, onChange }: { doctor: AdminDoctor; onChange: () => void }) {
  // Reject and suspend ask for a reason inline instead of a browser prompt.
  const [asking, setAsking] = useState<"rejected" | "suspended" | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const hasLicence = d.documents.some((doc) => /bmdc|licen[cs]e|registration/i.test(doc.label));
  const hasDegree = d.documents.some((doc) => /degree|mbbs|certificate|fcps|\bmd\b|\bms\b/i.test(doc.label));
  const complete = hasLicence && hasDegree;

  const decide = async (status: DoctorStatus, reason = "") => {
    setBusy(true);
    try {
      await apiFetch(`/admin/doctors/${d.id}/status`, { method: "PATCH", body: JSON.stringify({ status, note: reason }) });
      toast.success(`${d.name} ${DONE[status]}`);
      onChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update this doctor.");
      setBusy(false);
    }
  };

  return (
    <tr>
      <th scope="row" className={`${td} font-normal`}>
        <b>{d.name}</b>
        <div className="text-[13px] text-muted">
          {d.specialty} · {d.area}, {d.city}
        </div>
        {d.statusNote && <div className="mt-1 text-[13px] text-[#B42318]">Note: {d.statusNote}</div>}
      </th>
      <td className={td}>{d.bmdcReg}</td>
      <td className={td}>
        <div className="flex flex-col gap-0.5">
          {d.documents.map((doc) => (
            <a
              key={doc.url + doc.label}
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-ink hover:underline"
            >
              {doc.label}
            </a>
          ))}
          {!hasLicence && <span className="text-[13px] font-semibold text-[#B42318]">BMDC licence missing</span>}
          {!hasDegree && <span className="text-[13px] font-semibold text-[#B42318]">Degree certificate missing</span>}
        </div>
      </td>
      <td className={td}>{shortDate(d.appliedAt)}</td>
      <td className={td}>
        {asking ? (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!note.trim()) return toast.error("Give the doctor a reason.");
              decide(asking, note.trim());
            }}
          >
            <input
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={300}
              aria-label="Reason"
              placeholder={asking === "rejected" ? "e.g. Degree certificate missing" : "e.g. Complaint under review"}
              className="min-h-10 rounded-[10px] border border-line-strong bg-card px-3 text-sm"
            />
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className={danger}>
                {asking === "rejected" ? "Reject" : "Suspend"}
              </button>
              <button type="button" onClick={() => setAsking(null)} className={plain}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap gap-2">
            {d.status !== "verified" && (
              <button
                type="button"
                disabled={busy || (d.status === "pending" && !complete)}
                onClick={() => decide("verified")}
                title={d.status === "pending" && !complete ? "Waiting for the missing document" : undefined}
                className={primary}
              >
                {d.status === "suspended" ? "Reinstate" : "Approve"}
              </button>
            )}
            {d.status === "pending" && (
              <button type="button" disabled={busy} onClick={() => setAsking("rejected")} className={danger}>
                Reject
              </button>
            )}
            {d.status === "verified" && (
              <button type="button" disabled={busy} onClick={() => setAsking("suspended")} className={danger}>
                Suspend
              </button>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}
