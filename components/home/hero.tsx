import { Check, MapPin, Search, Sparkles, Stethoscope, Video } from "lucide-react";
import Link from "next/link";

const popular = [
  { label: "Cardiologist", href: "/doctors?specialty=Cardiologist" },
  { label: "Child Specialist", href: "/doctors?specialty=Pediatrician" },
  { label: "Dermatologist", href: "/doctors?specialty=Dermatologist" },
  { label: "Chattogram", href: "/doctors?city=Chattogram" },
  { label: "Sylhet", href: "/doctors?city=Sylhet" },
];

export function Hero() {
  return (
    <section className="overflow-hidden bg-card">
      <div className="shell flex flex-wrap items-center gap-14 pt-12 pb-16 sm:pt-18 sm:pb-22">
        <div className="flex min-w-0 flex-[1_1_100%] animate-rise flex-col gap-6 lg:flex-[1_1_520px]">
          <span className="flex items-center gap-2 self-start rounded-full bg-mint py-1.5 pr-3.5 pl-2 text-sm font-semibold text-mint-ink">
            <span className="flex size-5.5 items-center justify-center rounded-full bg-brand text-white">
              <Check aria-hidden strokeWidth={3} className="size-3.25" />
            </span>
            350+ BMDC-verified specialists
          </span>

          <h1 className="text-[40px] leading-[1.06] font-extrabold tracking-[-0.03em] sm:text-[58px]">
            See the right specialist,{" "}
            <span className="text-brand-ink">without the waiting room.</span>
          </h1>

          <p className="max-w-135 text-[19px] leading-[1.6] text-body">
            Book verified doctors across Bangladesh for in-person or video
            consultations. Pay securely and get a confirmed slot instantly.
          </p>

          <form
            action="/doctors"
            className="flex flex-wrap gap-2 rounded-[20px] border border-line-strong bg-card p-2.5 shadow-search"
          >
            <SearchField
              label="Specialty"
              name="specialty"
              placeholder="e.g. Cardiologist"
              icon={<Stethoscope aria-hidden className="size-5 text-brand-ink" />}
            />
            <SearchField
              label="City"
              name="city"
              placeholder="Dhaka"
              icon={<MapPin aria-hidden className="size-5 text-brand-ink" />}
            />
            <button
              type="submit"
              className="flex min-h-14 flex-auto items-center justify-center gap-2 rounded-[14px] bg-brand px-6.5 font-semibold text-white hover:bg-brand-dark sm:flex-none"
            >
              <Search aria-hidden className="size-4.5" />
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-1 text-muted">Popular:</span>
            {popular.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-full border border-line-strong px-3 py-1.5 text-body hover:border-brand-ink hover:text-brand-ink"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <HeroPreview />
      </div>
    </section>
  );
}

function SearchField({
  label,
  name,
  placeholder,
  icon,
}: {
  label: string;
  name: string;
  placeholder: string;
  icon: React.ReactNode;
}) {
  return (
    <label className="flex flex-[1_1_170px] items-center gap-3 rounded-[14px] bg-soft px-3.5 py-2 focus-within:ring-2 focus-within:ring-brand-ink">
      {icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
          {label}
        </span>
        <input
          type="text"
          name={name}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-muted"
        />
      </span>
    </label>
  );
}

/** Decorative product preview; hidden from assistive tech and small phones. */
function HeroPreview() {
  return (
    <div
      aria-hidden
      className="relative mx-auto hidden h-130 max-w-135 min-w-0 flex-[1_1_440px] sm:block"
    >
      <div className="absolute inset-y-6 right-0 left-10 overflow-hidden rounded-4xl bg-[#ddf1ee] dark:bg-mint">
        <svg
          width="100%"
          height="120"
          viewBox="0 0 500 120"
          preserveAspectRatio="none"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute inset-x-0 bottom-9 stroke-[#9fd6cf] dark:stroke-brand"
        >
          <path d="M0 70h140l18-40 22 80 20-60 14 20h286" />
        </svg>
      </div>

      <div className="absolute top-29 right-9 left-19 flex flex-col gap-4.5 rounded-3xl bg-card p-6 shadow-panel">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold tracking-[0.06em] text-muted uppercase">
            Upcoming consultation
          </span>
          <span className="rounded-full bg-success-bg px-2.5 py-1 text-[13px] font-semibold text-success-ink">
            Confirmed
          </span>
        </div>
        <div className="flex items-center gap-3.5">
          <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-[#fde7d8] text-[17px] font-bold text-navy">
            NJ
          </div>
          <div>
            <div className="font-display text-[17px] font-bold">Dr. Nusrat Jahan</div>
            <div className="text-sm text-muted">
              Cardiologist · MBBS, MD (Cardiology)
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-soft p-3">
            <div className="text-xs text-muted">Date &amp; time</div>
            <div className="text-[15px] font-semibold">Thu, 24 Dec · 6:30 PM</div>
          </div>
          <div className="rounded-xl bg-soft p-3">
            <div className="text-xs text-muted">Mode</div>
            <div className="text-[15px] font-semibold">Video call</div>
          </div>
        </div>
        <div className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-navy text-[15px] font-semibold text-white dark:bg-brand">
          <Video className="size-4.5" />
          Join video call
        </div>
      </div>

      <div className="absolute top-7.5 left-0 flex w-67.5 animate-floaty gap-3 rounded-[18px] bg-card p-4 shadow-float">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-mint text-brand-ink">
          <Sparkles className="size-4.5" />
        </span>
        <div>
          <div className="text-[13px] font-bold text-brand-ink">CareSync AI</div>
          <div className="text-sm leading-[1.45] text-body">
            Based on your symptoms, consulting a <b>Cardiologist</b> is
            recommended.
          </div>
        </div>
      </div>

      <div className="absolute right-0 bottom-4.5 flex w-60 animate-floaty-slow items-center gap-3 rounded-[18px] bg-card p-4 shadow-float">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-bg text-success-ink">
          <Check strokeWidth={2.4} className="size-5" />
        </span>
        <div>
          <div className="text-sm font-bold">Payment confirmed</div>
          <div className="text-[13px] text-muted">৳1,200 · SSLCommerz</div>
        </div>
      </div>
    </div>
  );
}
