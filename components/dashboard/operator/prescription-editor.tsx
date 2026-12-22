"use client";

import { Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ApiError, apiFetch } from "@/lib/api";
import { STATUS_META, type Appointment, type Medicine } from "@/lib/appointments";
import { addDays, formatTime } from "@/lib/time";
import { cn } from "@/lib/utils";

const input =
  "min-h-11 rounded-xl border border-line-strong bg-card px-3 text-[15px] font-normal outline-none focus:border-brand-ink";
const blank: Medicine = { name: "", dose: "", when: "", duration: "" };

export function PrescriptionEditor({
  appt,
  onSaved,
  onClose,
}: {
  appt: Appointment;
  onSaved: (a: Appointment) => void;
  onClose: () => void;
}) {
  const rx = appt.prescription;
  const [diagnosis, setDiagnosis] = useState(rx?.diagnosis ?? "");
  const [medicines, setMedicines] = useState<Medicine[]>(rx?.medicines.length ? rx.medicines : [{ ...blank }]);
  const [advice, setAdvice] = useState(rx?.advice ?? "");
  const [followUpDate, setFollowUpDate] = useState(rx?.followUpDate ?? "");
  const [notes, setNotes] = useState(appt.doctorNotes ?? "");
  const [busy, setBusy] = useState<"draft" | "issue" | null>(null);
  const status = STATUS_META[appt.status];
  const issued = Boolean(rx?.issuedAt);

  const setMed = (i: number, key: keyof Medicine, value: string) =>
    setMedicines((list) => list.map((m, j) => (j === i ? { ...m, [key]: value } : m)));

  const save = async (issue: boolean) => {
    const filled = medicines.filter((m) => m.name.trim() || m.dose.trim() || m.when.trim() || m.duration.trim());
    if (filled.some((m) => !m.name.trim())) return toast.error("Each medicine needs a name.");
    if (issue && (!diagnosis.trim() || filled.length === 0)) {
      return toast.error("Add a diagnosis and at least one medicine before issuing.");
    }
    setBusy(issue ? "issue" : "draft");
    try {
      const { data } = await apiFetch<{ data: Appointment }>(`/appointments/${appt.id}/prescription`, {
        method: "PUT",
        body: JSON.stringify({ diagnosis, medicines: filled, advice, followUpDate: followUpDate || null, notes, issue }),
      });
      toast.success(issue ? "Prescription issued. The appointment is completed." : "Draft saved.");
      onSaved(data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save the prescription.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section id="prescription" className="flex scroll-mt-6 flex-col gap-4.5 rounded-[22px] border border-line bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-bold">Digital prescription</h2>
          <div className="text-sm text-muted">
            {appt.patient?.name} · Ref {appt.ref} · {appt.mode === "online" ? "Online" : "In-person"}, {formatTime(appt.startTime)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("rounded-full px-3 py-1 text-[13px] font-bold", status.className)}>{status.label}</span>
          <button type="button" onClick={onClose} aria-label="Close prescription" className="rounded-lg p-1.5 text-muted hover:bg-soft">
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Diagnosis
        <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} maxLength={200} className={input} placeholder="e.g. Essential hypertension, stage 1" />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Medicines</span>
        <div className="hidden grid-cols-[repeat(4,minmax(0,1fr))_36px] gap-2 text-xs font-semibold tracking-[0.05em] text-muted uppercase sm:grid">
          <span>Medicine</span><span>Dose</span><span>When</span><span>Duration</span><span />
        </div>
        {medicines.map((m, i) => (
          <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(4,minmax(0,1fr))_36px]">
            <input aria-label={`Medicine ${i + 1}`} value={m.name} onChange={(e) => setMed(i, "name", e.target.value)} maxLength={80} placeholder="Amlodipine 5 mg" className={cn(input, "text-sm")} />
            <input aria-label={`Dose ${i + 1}`} value={m.dose} onChange={(e) => setMed(i, "dose", e.target.value)} maxLength={40} placeholder="1 + 0 + 0" className={cn(input, "text-sm")} />
            <input aria-label={`When ${i + 1}`} value={m.when} onChange={(e) => setMed(i, "when", e.target.value)} maxLength={40} placeholder="After breakfast" className={cn(input, "text-sm")} />
            <input aria-label={`Duration ${i + 1}`} value={m.duration} onChange={(e) => setMed(i, "duration", e.target.value)} maxLength={40} placeholder="3 months" className={cn(input, "text-sm")} />
            <button
              type="button"
              aria-label={`Remove medicine ${i + 1}`}
              onClick={() => setMedicines((list) => (list.length > 1 ? list.filter((_, j) => j !== i) : [{ ...blank }]))}
              className="flex items-center justify-center rounded-xl text-muted hover:bg-soft hover:text-[#B42318]"
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </div>
        ))}
        {medicines.length < 15 && (
          <button type="button" onClick={() => setMedicines([...medicines, { ...blank }])} className="flex items-center gap-1 self-start py-2 text-sm font-semibold text-brand-ink">
            <Plus aria-hidden className="size-4" /> Add medicine
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="flex flex-[2_1_320px] flex-col gap-1.5 text-sm font-semibold">
          Advice &amp; tests
          <textarea rows={3} value={advice} onChange={(e) => setAdvice(e.target.value)} maxLength={1000} className={cn(input, "resize-y py-2.5")} />
        </label>
        <div className="flex flex-[1_1_240px] flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Follow-up date
            <input type="date" value={followUpDate} min={addDays(appt.date, 1)} onChange={(e) => setFollowUpDate(e.target.value)} className={input} />
          </label>
        </div>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Consultation notes <span className="font-normal text-muted">(private, only you can see these)</span>
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} className={cn(input, "resize-y py-2.5")} />
      </label>

      <div className="flex flex-wrap justify-end gap-2.5">
        {!issued && (
          <button type="button" onClick={() => save(false)} disabled={busy !== null} className="min-h-12 rounded-xl border border-line-strong px-5 font-semibold disabled:opacity-60">
            {busy === "draft" ? "Saving…" : "Save draft"}
          </button>
        )}
        <button type="button" onClick={() => save(true)} disabled={busy !== null} className="min-h-12 rounded-xl bg-brand px-5 font-bold text-white hover:bg-brand-dark disabled:opacity-60">
          {busy === "issue" ? "Issuing…" : issued ? "Update prescription" : "Issue prescription & mark completed"}
        </button>
      </div>
    </section>
  );
}
