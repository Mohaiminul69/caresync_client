import { CircleAlert, Sparkles } from "lucide-react";
import Link from "next/link";

export function AiPromo() {
  return (
    <section className="pb-16 sm:pb-24">
      <div className="shell">
        <div className="flex flex-col gap-12 rounded-4xl bg-navy p-6 sm:p-14 lg:flex-row lg:items-center dark:border dark:border-line">
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            <span className="flex items-center gap-2 self-start rounded-full bg-navy-soft px-3.5 py-1.5 text-sm font-semibold text-[#9fe3da]">
              <Sparkles aria-hidden className="size-4" />
              CareSync AI Health Assistant
            </span>
            <h2 className="text-3xl leading-[1.15] font-extrabold tracking-[-0.02em] text-white sm:text-[38px]">
              Not sure which doctor you need? Describe how you feel.
            </h2>
            <p className="text-[17px] leading-[1.6] text-mist">
              The assistant asks a few follow-up questions, suggests the right
              department and shows specialists with open slots today.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/ai-assistant"
                className="rounded-xl bg-aqua px-5.5 py-3.5 font-bold text-navy hover:bg-[#4cc9bc]"
              >
                Start a free check
              </Link>
              <Link
                href="/#how"
                className="rounded-xl border border-[#36566a] px-5.5 py-3.5 font-semibold text-white hover:bg-navy-soft"
              >
                How it works
              </Link>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-3xl bg-card p-5">
            <div className="flex items-center gap-2.5 border-b border-line pb-3.5">
              <span className="flex size-9 items-center justify-center rounded-[10px] bg-mint text-brand-ink">
                <Sparkles aria-hidden className="size-4.5" />
              </span>
              <div>
                <div className="text-[15px] font-bold">CareSync AI</div>
                <div className="text-xs text-success-ink">● Online</div>
              </div>
            </div>
            <div className="max-w-[80%] self-end rounded-2xl rounded-br-sm bg-brand px-4 py-3 text-[15px] text-white">
              I get a tight feeling in my chest when I climb stairs, and I feel
              short of breath.
            </div>
            <div className="max-w-[86%] self-start rounded-2xl rounded-bl-sm bg-soft px-4 py-3 text-[15px]">
              Thanks for sharing. Chest tightness with exertion should be checked
              soon. Based on your symptoms, consulting a <b>Cardiologist</b> is
              recommended.
            </div>
            <div className="flex items-center gap-3 self-start rounded-[14px] border border-line p-3 sm:w-[86%]">
              <div
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fde7d8] text-sm font-bold text-navy"
              >
                NJ
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">
                  Dr. Nusrat Jahan · Cardiologist
                </div>
                <div className="text-[13px] text-muted">Today 6:30 PM · ৳1,200</div>
              </div>
              <Link
                href="/doctors/nusrat-jahan"
                className="text-sm font-semibold text-brand-ink hover:underline"
              >
                Book
              </Link>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-[#fff6e5] px-3 py-2.5 text-[13px] leading-[1.45] text-[#6b4a0e]">
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                AI guidance does not replace professional medical advice. If you
                have severe chest pain, call 999 now.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
