"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const TOPICS = [
  { value: "appointment", label: "Appointments & rescheduling" },
  { value: "payment", label: "Payments & refunds" },
  { value: "doctor", label: "Joining as a doctor" },
  { value: "technical", label: "Website or account problem" },
  { value: "other", label: "Something else" },
];

const input =
  "min-h-11 w-full rounded-xl border border-line-strong bg-card px-3.5 text-[15px] font-normal text-ink placeholder:text-muted";
const label = "flex flex-col gap-1.5 text-sm font-semibold";

export function ContactForm() {
  const { data: session } = useSession();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setSending(true);
    try {
      const { data } = await apiFetch<{ data: { ref: string } }>("/tickets", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSent(data.ref);
      form.reset();
      toast.success(`Message sent. Your ticket number is ${data.ref}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Your message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-[22px] border border-line bg-card p-7">
        <CheckCircle2 aria-hidden className="size-9 text-brand" />
        <h2 className="text-2xl font-bold">Thanks, we have your message</h2>
        <p className="text-body">
          Your ticket number is <strong className="font-mono text-ink">{sent}</strong>. Our support team replies by
          email within one working day. For anything urgent, call the hotline.
        </p>
        <button type="button" onClick={() => setSent(null)} className="mt-2 font-semibold text-brand-ink hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-[22px] border border-line bg-card p-7">
      <h2 className="text-2xl font-bold">Send us a message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Full name
          <input name="name" required minLength={2} maxLength={80} defaultValue={session?.user.name ?? ""} key={session?.user.id} autoComplete="name" className={input} />
        </label>
        <label className={label}>
          Email
          <input name="email" type="email" required maxLength={120} defaultValue={session?.user.email ?? ""} key={`${session?.user.id}-email`} autoComplete="email" className={input} />
        </label>
        <label className={label}>
          Mobile (optional)
          <input
            name="phone"
            type="tel"
            pattern="(\+?880|0)1[3-9][0-9]{8}"
            title="A Bangladeshi mobile number, e.g. 01712345678"
            placeholder="01712345678"
            autoComplete="tel"
            className={input}
          />
        </label>
        <label className={label}>
          Topic
          <select name="category" required defaultValue="" className={input}>
            <option value="" disabled>
              Choose a topic
            </option>
            {TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={label}>
        Subject
        <input name="subject" required minLength={4} maxLength={120} placeholder="e.g. Refund for a cancelled appointment" className={input} />
      </label>
      <label className={label}>
        Message
        <textarea
          name="message"
          required
          minLength={20}
          maxLength={2000}
          rows={5}
          placeholder="Tell us what happened. Include your booking reference (e.g. CS-2412-0042) if you have one."
          className={`${input} py-3`}
        />
      </label>
      <p className="text-xs text-muted">Please do not share detailed medical history here. For medical emergencies call 999.</p>
      <button
        type="submit"
        disabled={sending}
        className="flex items-center justify-center gap-2 self-start rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {sending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        Send message
      </button>
    </form>
  );
}
