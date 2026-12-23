"use client";

import { AlertCircle, Loader2, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { DoctorAvatar } from "@/components/doctors/doctor-avatar";
import { ApiError, apiFetch, apiStream } from "@/lib/api";
import { EXAMPLES, URGENCY_STYLE, type Chat, type ChatMessage, type ChatSummary, type SuggestedDoctor, type Triage } from "@/lib/ai";
import { formatTaka } from "@/lib/appointments";
import { useSession } from "@/lib/auth-client";
import { formatDate, formatTime, dhakaToday, addDays } from "@/lib/time";
import { cn } from "@/lib/utils";

const DEPARTMENT_NAMES: Record<string, string> = {
  cardiology: "Cardiology",
  neurology: "Neurology",
  pediatrics: "Pediatrics",
  dermatology: "Dermatology",
  orthopedics: "Orthopedics",
  "general-medicine": "General Medicine",
};
const deptName = (slug: string) => DEPARTMENT_NAMES[slug] ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const shortDay = (iso: string) => {
  const day = new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  if (day === dhakaToday()) return "Today";
  if (day === addDays(dhakaToday(), -1)) return "Yesterday";
  return new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short" });
};

const slotLabel = (date: string, time: string) => {
  const today = dhakaToday();
  const day = date === today ? "Today" : date === addDays(today, 1) ? "Tomorrow" : formatDate(date);
  return `${day} ${formatTime(time)}`;
};

function Disclaimer() {
  return (
    <div role="note" className="mx-6 mt-4 flex items-start gap-2.5 rounded-xl bg-[#FFF6E5] px-3.5 py-3 text-sm text-[#6B4A0E]">
      <AlertCircle aria-hidden className="mt-0.5 size-4.5 shrink-0 text-[#8A5A00]" />
      <span>
        This assistant gives general guidance only and does not replace professional medical advice, diagnosis or treatment. For an
        emergency, call <b>999</b> now.
      </span>
    </div>
  );
}

export function Assistant() {
  const { data: session, isPending } = useSession();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  // Reply text received so far while the assistant is writing; null when not streaming.
  const [streamText, setStreamText] = useState<string | null>(null);
  // The finished reply, held back until the typing animation has caught up.
  const [finalReply, setFinalReply] = useState<ChatMessage | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const signedIn = Boolean(session);

  useEffect(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then((b) => setEnabled(Boolean(b?.data?.enabled)))
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    apiFetch<{ data: ChatSummary[] }>("/ai/chats")
      .then(({ data }) => setChats(data))
      .catch(() => setChats([]));
  }, [signedIn]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending, streamText]);

  const newCheck = () => {
    setChatId(null);
    setMessages([]);
    setDraft("");
  };

  const openChat = async (id: string) => {
    setLoadingChat(true);
    try {
      const { data } = await apiFetch<{ data: Chat }>(`/ai/chats/${id}`);
      setChatId(data.id);
      setMessages(data.messages);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not open this conversation.");
    } finally {
      setLoadingChat(false);
    }
  };

  const removeChat = async (id: string) => {
    try {
      await apiFetch(`/ai/chats/${id}`, { method: "DELETE" });
      setChats((list) => list.filter((c) => c.id !== id));
      if (id === chatId) newCheck();
      toast.success("Conversation deleted.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete this conversation.");
    }
  };

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || sending) return;
    if (message.length < 2) return toast.error("Describe your symptoms in a few words.");
    const optimistic: ChatMessage = { role: "user", content: message, createdAt: new Date().toISOString(), triage: null, doctors: [] };
    setMessages((m) => [...m, optimistic]);
    setDraft("");
    setSending(true);
    setStreamText("");
    try {
      const data = await apiStream<{ chatId: string; title: string; message: ChatMessage }>(
        "/ai/chat/stream",
        { message, ...(chatId && { chatId }) },
        (text) => setStreamText((t) => (t ?? "") + text)
      );
      if (!chatId) {
        setChatId(data.chatId);
        setChats((list) => [{ id: data.chatId, title: data.title, updatedAt: new Date().toISOString() }, ...list].slice(0, 10));
      }
      // The streaming bubble hands over to the final message once it has typed everything out.
      setFinalReply(data.message);
    } catch (err) {
      // Put the text back so nothing typed is lost.
      setMessages((m) => m.slice(0, -1));
      setDraft(message);
      setStreamText(null);
      setSending(false);
      toast.error(err instanceof ApiError ? err.message : "The assistant could not answer. Please try again.");
    }
  };

  const finishReply = () => {
    if (finalReply) setMessages((m) => [...m, finalReply]);
    setFinalReply(null);
    setStreamText(null);
    setSending(false);
  };

  const ready = signedIn && enabled;

  return (
    <div className="shell flex flex-wrap items-stretch gap-6 pt-8 pb-24">
      {/* On phones the chat comes first, so it is not pushed below the fold. */}
      <aside className="flex max-w-full flex-[1_1_260px] flex-col gap-5 max-lg:order-last lg:max-w-75">
        <button
          type="button"
          onClick={newCheck}
          disabled={!ready}
          className="flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-brand font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          <Plus aria-hidden className="size-4.5" />
          New health check
        </button>
        {signedIn && (
          <div className="flex flex-col gap-1 rounded-[20px] border border-line bg-card p-4">
            <span className="px-2 pb-2 text-xs font-bold tracking-[0.06em] text-muted uppercase">Recent chats</span>
            {chats.length === 0 && <p className="px-2 text-sm text-muted">Your health checks will appear here.</p>}
            {chats.map((c) => (
              <div key={c.id} className={cn("group flex items-start gap-1 rounded-[10px]", c.id === chatId && "bg-mint")}>
                <button type="button" onClick={() => openChat(c.id)} className="min-w-0 flex-1 p-2.5 text-left text-sm">
                  <span className={cn("block truncate", c.id === chatId && "font-semibold")}>{c.title}</span>
                  <span className="text-[13px] text-muted">{shortDay(c.updatedAt)}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Delete “${c.title}”`}
                  onClick={() => removeChat(c.id)}
                  className="p-2.5 text-muted opacity-0 group-hover:opacity-100 hover:text-[#B42318] focus:opacity-100"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-card p-4">
          <span className="text-xs font-bold tracking-[0.06em] text-muted uppercase">Try asking</span>
          {EXAMPLES.map((e) => (
            <button
              key={e}
              type="button"
              disabled={!ready || sending}
              onClick={() => send(e)}
              className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-left text-sm text-body hover:border-brand-ink disabled:opacity-60"
            >
              “{e}”
            </button>
          ))}
        </div>
      </aside>

      <section className="flex min-h-150 min-w-0 flex-[999_1_560px] flex-col overflow-hidden rounded-3xl border border-line bg-card">
        <header className="flex items-center gap-3 border-b border-line px-6 py-4.5">
          <span className="flex size-11 items-center justify-center rounded-xl bg-mint text-brand-ink">
            <Sparkles aria-hidden className="size-5.5" />
          </span>
          <div>
            <h1 className="text-[19px] font-bold">CareSync AI Health Assistant</h1>
            <div className={cn("text-[13px]", enabled ? "text-success-ink" : "text-muted")}>
              {enabled === null ? "Checking…" : enabled ? "● Online · replies in a few seconds" : "● Offline right now"}
            </div>
          </div>
        </header>
        <Disclaimer />

        <div aria-live="polite" className="flex flex-1 flex-col gap-4 p-6">
          {isPending || loadingChat ? (
            <Loader2 aria-label="Loading" className="m-auto size-6 animate-spin text-brand-ink" />
          ) : !signedIn ? (
            <div className="m-auto flex max-w-sm flex-col items-center gap-3 text-center">
              <p className="text-body">Log in to describe your symptoms. Your health checks are saved to your account.</p>
              <Link href="/login?redirect=/ai-assistant" className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
                Log in to start
              </Link>
            </div>
          ) : enabled === false ? (
            <p className="m-auto max-w-sm text-center text-body">
              The assistant is not available right now. You can still{" "}
              <Link href="/doctors" className="font-semibold text-brand-ink">
                browse specialists
              </Link>
              .
            </p>
          ) : messages.length === 0 ? (
            <div className="m-auto max-w-md text-center text-body">
              <p className="font-semibold text-ink">How are you feeling today?</p>
              <p className="text-sm">
                Describe what you feel, for how long, and anything that makes it better or worse. I’ll suggest which specialist to see and how
                soon.
              </p>
            </div>
          ) : (
            messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="max-w-[72%] self-end rounded-[18px_18px_4px_18px] bg-brand px-4 py-3 text-[15px] whitespace-pre-line text-white">
                  {m.content}
                </div>
              ) : m.triage ? (
                <TriageCard key={i} message={m} triage={m.triage} />
              ) : (
                <div key={i} className="max-w-[78%] self-start rounded-[18px_18px_18px_4px] bg-soft px-4 py-3 text-[15px] whitespace-pre-line">
                  {m.content}
                </div>
              )
            )
          )}
          {sending &&
            (streamText ? (
              <StreamingBubble text={streamText} done={finalReply !== null} onFinish={finishReply} />
            ) : finalReply ? (
              // Nothing was streamed (e.g. the reply came in one piece): show it straight away.
              <FinishNow onFinish={finishReply} />
            ) : (
              <div className="flex items-center gap-2 self-start rounded-[18px_18px_18px_4px] bg-soft px-4 py-3 text-sm text-muted">
                <Loader2 aria-hidden className="size-4 animate-spin" />
                Thinking about your symptoms…
              </div>
            ))}
          <div ref={bottom} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex flex-col gap-2 border-t border-line px-6 pt-4 pb-5"
        >
          <div className="flex items-end gap-2.5 rounded-2xl border border-line-strong py-2 pr-2 pl-4">
            <label className="flex min-w-0 flex-1">
              <span className="sr-only">Describe your symptoms</span>
              <textarea
                rows={2}
                value={draft}
                maxLength={1000}
                disabled={!ready}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(draft);
                  }
                }}
                placeholder="Describe your symptoms or ask a health question…"
                className="min-w-0 flex-1 resize-none bg-transparent py-1.5 text-[15px] outline-none disabled:opacity-60"
              />
            </label>
            <button
              type="submit"
              aria-label="Send message"
              disabled={!ready || sending || !draft.trim()}
              className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand text-white hover:bg-brand-dark disabled:opacity-50"
            >
              <Send aria-hidden className="size-5" />
            </button>
          </div>
          <span className="text-xs text-muted">
            AI recommendations do not replace professional medical advice. Don’t share passwords or payment details here.
          </span>
        </form>
      </section>
    </div>
  );
}

/**
 * Types the streamed reply out a few characters at a time, so large chunks from the
 * model read as flowing text. Calls onFinish once the reply is complete and shown.
 */
function StreamingBubble({ text, done, onFinish }: { text: string; done: boolean; onFinish: () => void }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown < text.length) {
      // Speeds up when far behind, so long replies never lag much.
      const step = Math.max(2, Math.ceil((text.length - shown) / 15));
      const id = setTimeout(() => setShown((n) => Math.min(text.length, n + step)), 20);
      return () => clearTimeout(id);
    }
    if (done) onFinish();
  }, [shown, text, done, onFinish]);

  return (
    // Hidden from screen readers while typing; the finished message is announced once.
    <div aria-hidden className="max-w-[78%] self-start rounded-[18px_18px_18px_4px] bg-soft px-4 py-3 text-[15px] whitespace-pre-line">
      {text.slice(0, shown)}
      <span aria-hidden className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-brand-ink" />
    </div>
  );
}

function FinishNow({ onFinish }: { onFinish: () => void }) {
  useEffect(() => onFinish(), [onFinish]);
  return null;
}

function TriageCard({ message, triage }: { message: ChatMessage; triage: Triage }) {
  const urgency = URGENCY_STYLE[triage.urgency];
  const emergency = triage.urgency === "emergency";
  return (
    <div className="flex w-full max-w-[92%] flex-col gap-3.5 self-start rounded-[18px] border border-line p-4.5">
      {emergency && (
        <div role="alert" className="rounded-xl bg-[#B42318] px-4 py-3 font-semibold text-white">
          This may be an emergency. Call 999 or go to the nearest hospital emergency department now.
        </div>
      )}
      <p className="text-[15px] whitespace-pre-line">{message.content}</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-2.5">
        <div className="rounded-xl bg-mint p-3">
          <div className="text-xs font-bold tracking-[0.05em] text-mint-ink uppercase">Suggested department</div>
          <div className="font-bold">{deptName(triage.department)}</div>
        </div>
        <div className={cn("rounded-xl p-3", urgency.className)}>
          <div className="text-xs font-bold tracking-[0.05em] uppercase">How soon · {urgency.label}</div>
          <div className="font-bold">{triage.howSoon}</div>
        </div>
      </div>
      {triage.redFlags.length > 0 && (
        <div className="rounded-xl bg-[#FDECEC] px-3.5 py-3 text-sm text-[#7A1F17]">
          <b>Call 999 right away if:</b>
          <ul className="mt-1 list-disc pl-5">
            {triage.redFlags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      )}
      {triage.selfCare.length > 0 && (
        <div className="text-sm text-body">
          <b className="text-ink">While you wait:</b>
          <ul className="mt-1 list-disc pl-5">
            {triage.selfCare.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {message.doctors.length > 0 && (
        <>
          <div className="text-[13px] font-bold tracking-[0.06em] text-muted uppercase">{deptName(triage.department)} specialists on CareSync</div>
          <div className="flex flex-col gap-2">
            {message.doctors.map((d) => (
              <DoctorRow key={d.slug} doctor={d} />
            ))}
          </div>
        </>
      )}
      <p className="text-xs text-muted">General guidance only, not a diagnosis. A doctor will confirm what you need.</p>
    </div>
  );
}

function DoctorRow({ doctor: d }: { doctor: SuggestedDoctor }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-line p-3">
      <DoctorAvatar doctor={d} className="size-11 rounded-xl text-sm" />
      <div className="min-w-0 flex-[1_1_180px]">
        <div className="text-[15px] font-semibold">{d.name}</div>
        <div className="text-[13px] text-muted">
          {d.reviewCount > 0 && `${d.rating.toFixed(1)} ★ · `}
          {d.area}, {d.city} · {d.nextSlot ? slotLabel(d.nextSlot.date, d.nextSlot.startTime) : "No open slot this week"} · {formatTaka(d.fee)}
        </div>
      </div>
      <Link href={`/doctors/${d.slug}`} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
        Book
      </Link>
    </div>
  );
}
