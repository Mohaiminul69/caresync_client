"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import type { OwnDoctor } from "@/components/dashboard/slot-manager";
import { ApiError, apiFetch } from "@/lib/api";
import type { DoctorDocument } from "@/lib/admin";
import { CITIES, type ConsultMode, type Department } from "@/lib/doctors";
import { cn } from "@/lib/utils";

const input = "min-h-11 rounded-xl border border-line-strong bg-card px-3 text-[15px] font-normal text-ink";
const label = "flex flex-col gap-1.5 text-sm font-semibold";
const START_DOCS: DoctorDocument[] = [
  { label: "BMDC registration", url: "" },
  { label: "Degree certificate", url: "" },
];

/** Links to licence and degree documents (e.g. an ImgBB or Google Drive share link). */
export function DocumentFields({ docs, onChange }: { docs: DoctorDocument[]; onChange: (d: DoctorDocument[]) => void }) {
  const set = (i: number, key: keyof DoctorDocument, value: string) =>
    onChange(docs.map((d, j) => (j === i ? { ...d, [key]: value } : d)));
  return (
    <div className="flex flex-col gap-2">
      {docs.map((d, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_36px]">
          <input aria-label={`Document ${i + 1} name`} value={d.label} onChange={(e) => set(i, "label", e.target.value)} maxLength={60} placeholder="BMDC registration" className={input} />
          <input aria-label={`Document ${i + 1} link`} type="url" value={d.url} onChange={(e) => set(i, "url", e.target.value)} maxLength={500} placeholder="https://…" className={input} />
          <button
            type="button"
            aria-label={`Remove document ${i + 1}`}
            onClick={() => onChange(docs.filter((_, j) => j !== i))}
            className="flex items-center justify-center rounded-xl text-muted hover:bg-soft hover:text-[#B42318]"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      ))}
      {docs.length < 6 && (
        <button type="button" onClick={() => onChange([...docs, { label: "", url: "" }])} className="flex items-center gap-1 self-start py-1 text-sm font-semibold text-brand-ink">
          <Plus aria-hidden className="size-4" /> Add document
        </button>
      )}
    </div>
  );
}

export function DoctorApplication({ onSubmitted }: { onSubmitted: (d: OwnDoctor) => void }) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [modes, setModes] = useState<ConsultMode[]>(["in-person", "online"]);
  const [docs, setDocs] = useState<DoctorDocument[]>(START_DOCS);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ data: Department[] }>("/departments")
      .then(({ data }) => setDepartments(data))
      .catch(() => toast.error("Could not load departments."));
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      ...Object.fromEntries(
        ["department", "specialty", "degrees", "bmdcReg", "experienceYears", "city", "area", "clinicName", "clinicAddress", "fee", "bio"].map(
          (k) => [k, String(form.get(k) ?? "")]
        )
      ),
      modes,
      documents: docs.filter((d) => d.label.trim() || d.url.trim()),
    };
    setBusy(true);
    try {
      const { data } = await apiFetch<{ data: OwnDoctor }>("/doctors/me", { method: "POST", body: JSON.stringify(body) });
      toast.success("Profile submitted. An admin will review your documents.");
      onSubmitted(data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not submit your profile.");
      setBusy(false);
    }
  };

  const toggleMode = (m: ConsultMode) => setModes((list) => (list.includes(m) ? list.filter((x) => x !== m) : [...list, m]));

  return (
    <section className="flex max-w-3xl flex-col gap-5 rounded-[22px] border border-line bg-card p-6">
      <div>
        <h2 className="text-[21px] font-bold">Complete your doctor profile</h2>
        <p className="text-sm text-body">
          Patients can find and book you once an admin verifies your BMDC registration and degree. Share links to your documents
          (for example an ImgBB or Google Drive link).
        </p>
      </div>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Department
          <select name="department" required className={input} defaultValue="">
            <option value="" disabled>
              Choose…
            </option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Specialty
          <input name="specialty" required maxLength={60} placeholder="Cardiologist" className={input} />
        </label>
        <label className={cn(label, "sm:col-span-2")}>
          Degrees
          <input name="degrees" required maxLength={200} placeholder="MBBS (Dhaka Medical College), FCPS (Medicine)" className={input} />
        </label>
        <label className={label}>
          BMDC registration
          <input name="bmdcReg" required pattern="[AD]-\d{4,6}" title="Like A-12345" placeholder="A-12345" className={input} />
        </label>
        <label className={label}>
          Years of experience
          <input name="experienceYears" type="number" required min={0} max={60} defaultValue={5} className={input} />
        </label>
        <label className={label}>
          City
          <select name="city" required className={input} defaultValue="Dhaka">
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          Area
          <input name="area" required maxLength={60} placeholder="Dhanmondi" className={input} />
        </label>
        <label className={label}>
          Clinic or hospital
          <input name="clinicName" required maxLength={100} placeholder="Popular Diagnostic Centre" className={input} />
        </label>
        <label className={label}>
          Clinic address
          <input name="clinicAddress" required maxLength={200} placeholder="House 16, Road 2, Dhanmondi, Dhaka" className={input} />
        </label>
        <label className={label}>
          Consultation fee (৳)
          <input name="fee" type="number" required min={100} max={20000} defaultValue={1000} className={input} />
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="pb-1.5 text-sm font-semibold">Consultation modes</legend>
          <div className="flex gap-2.5">
            {(["in-person", "online"] as const).map((m) => (
              <label key={m} className={cn("flex min-h-11 flex-1 items-center gap-2 rounded-xl border px-3.5 text-[15px]", modes.includes(m) ? "border-2 border-brand-ink bg-mint" : "border-line-strong")}>
                <input type="checkbox" checked={modes.includes(m)} onChange={() => toggleMode(m)} className="accent-brand" />
                {m === "online" ? "Online" : "In-person"}
              </label>
            ))}
          </div>
        </fieldset>
        <label className={cn(label, "sm:col-span-2")}>
          Short bio
          <textarea name="bio" required minLength={20} maxLength={1000} rows={3} placeholder="Your training, focus and what patients can expect." className={cn(input, "py-2.5")} />
        </label>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-sm font-semibold">Verification documents</span>
          <DocumentFields docs={docs} onChange={setDocs} />
        </div>
        <button type="submit" disabled={busy} className="min-h-12 rounded-xl bg-brand font-bold text-white hover:bg-brand-dark disabled:opacity-60 sm:col-span-2">
          {busy ? "Submitting…" : "Submit for verification"}
        </button>
      </form>
    </section>
  );
}

const STATUS_TEXT: Record<string, { title: string; text: string; tone: string }> = {
  pending: { title: "Waiting for verification", text: "An admin is reviewing your documents. You can add slots once you are verified.", tone: "bg-[#FFF6E5] text-[#8A5A00]" },
  rejected: { title: "Application rejected", text: "Fix the issue below and save your documents to send the application again.", tone: "bg-[#FDECEC] text-[#7A1F17]" },
  suspended: { title: "Profile suspended", text: "Your profile is hidden from patients. Contact CareSync support for details.", tone: "bg-[#FDECEC] text-[#7A1F17]" },
};

/** Shown instead of the dashboard tools until the profile is verified. */
export function VerificationStatus({ doctor, onUpdated }: { doctor: OwnDoctor; onUpdated: (d: OwnDoctor) => void }) {
  const [docs, setDocs] = useState<DoctorDocument[]>(doctor.documents.length ? doctor.documents : START_DOCS);
  const [busy, setBusy] = useState(false);
  const info = STATUS_TEXT[doctor.status] ?? STATUS_TEXT.pending!;

  const save = async () => {
    setBusy(true);
    try {
      const { data } = await apiFetch<{ data: OwnDoctor }>("/doctors/me/documents", {
        method: "PATCH",
        body: JSON.stringify({ documents: docs.filter((d) => d.label.trim() || d.url.trim()) }),
      });
      toast.success(doctor.status === "rejected" ? "Documents saved. Your application is back in review." : "Documents saved.");
      onUpdated(data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save your documents.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex max-w-3xl flex-col gap-4 rounded-[22px] border border-line bg-card p-6">
      <div className={cn("rounded-xl px-4 py-3", info.tone)}>
        <b>{info.title}</b>
        <p className="text-sm">{info.text}</p>
        {doctor.statusNote && <p className="mt-1 text-sm font-semibold">Admin note: {doctor.statusNote}</p>}
      </div>
      {doctor.status !== "suspended" && (
        <>
          <h2 className="text-lg font-bold">Verification documents</h2>
          <DocumentFields docs={docs} onChange={setDocs} />
          <button type="button" onClick={save} disabled={busy} className="min-h-11 self-start rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
            {busy ? "Saving…" : doctor.status === "rejected" ? "Save and resubmit" : "Save documents"}
          </button>
        </>
      )}
    </section>
  );
}
