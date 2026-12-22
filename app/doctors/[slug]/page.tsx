import { BadgeCheck, CalendarClock, Sparkles, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { DoctorAvatar } from "@/components/doctors/doctor-avatar";
import { modeLabel, type DoctorDetail } from "@/lib/doctors";
import { serverGet, ServerApiError } from "@/lib/server-api";
import { formatTaka } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

// Shared by generateMetadata and the page, so the API is called once per request.
const getDoctor = cache(async (slug: string) => {
  try {
    return await serverGet<DoctorDetail>(`/doctors/${encodeURIComponent(slug)}`);
  } catch (err) {
    if (err instanceof ServerApiError && err.status === 404) notFound();
    throw err;
  }
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { doctor } = await getDoctor((await params).slug);
  return {
    title: `${doctor.name}, ${doctor.specialty}`,
    description: `Book ${doctor.name} (${doctor.focus}) in ${doctor.area}, ${doctor.city}. Fee ${formatTaka(doctor.fee)}.`,
  };
}

const departmentName = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
function timeAgo(iso: string) {
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 7) return relative.format(-days, "day");
  if (days < 60) return relative.format(-Math.round(days / 7), "week");
  return relative.format(-Math.round(days / 30), "month");
}

const card = "rounded-3xl border border-line bg-card p-7";
const label = "text-xs font-semibold tracking-[0.05em] text-muted uppercase";

export default async function DoctorPage({ params }: { params: Params }) {
  const { doctor, reviews } = await getDoctor((await params).slug);
  const totalReviews = Object.values(reviews.breakdown).reduce((a, b) => a + b, 0);

  return (
    <div className="shell flex flex-col gap-6 pt-7 pb-24">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="text-brand-ink hover:underline">Home</Link> /{" "}
        <Link href="/doctors" className="text-brand-ink hover:underline">Find Specialists</Link> /{" "}
        <Link href={`/doctors?department=${doctor.department}`} className="text-brand-ink hover:underline">
          {departmentName(doctor.department)}
        </Link>{" "}
        / {doctor.name}
      </nav>

      <div className="flex flex-wrap items-start gap-7">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          <section className={`${card} flex flex-wrap gap-6`}>
            <DoctorAvatar doctor={doctor} className="size-28 rounded-[28px] text-4xl font-extrabold" />
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-3xl leading-tight font-extrabold tracking-tight">{doctor.name}</h1>
                <span className="flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 text-[13px] font-bold text-mint-ink">
                  <BadgeCheck aria-hidden className="size-4 fill-brand text-white" />
                  Verified
                </span>
                {doctor.topRated && (
                  <span className="flex items-center gap-1.5 rounded-full bg-[#FDF3DC] px-2.5 py-1 text-[13px] font-bold text-[#8A5A00]">
                    <Star aria-hidden className="size-3.5 fill-star text-star" />
                    Top rated
                  </span>
                )}
              </div>
              <div className="text-[17px] font-semibold text-brand-ink">
                {doctor.specialty} · {doctor.focus}
              </div>
              <div className="text-[15px] text-body">{doctor.degrees}</div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-body">
                <span><b className="text-ink">BMDC Reg.</b> {doctor.bmdcReg}</span>
                <span><b className="text-ink">{doctor.experienceYears} yrs</b> experience</span>
                <span><b className="text-ink">{doctor.patientsCount.toLocaleString("en-IN")}+</b> patients</span>
                <span className="flex items-center gap-1">
                  <Star aria-hidden className="size-4 fill-star text-star" />
                  <b className="text-ink">{doctor.rating.toFixed(1)}</b> ({doctor.reviewCount} reviews)
                </span>
              </div>
            </div>
            <div className="grid flex-[1_1_100%] grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
              <div className="rounded-2xl bg-soft px-4 py-3.5">
                <div className={label}>Clinic affiliation</div>
                <div className="text-[15px] font-semibold">{doctor.clinic.name}</div>
                <div className="text-sm text-muted">{doctor.clinic.address}</div>
              </div>
              <div className="rounded-2xl bg-soft px-4 py-3.5">
                <div className={label}>Consults</div>
                <div className="text-[15px] font-semibold">{doctor.schedule}</div>
                <div className="text-sm text-muted">{modeLabel(doctor.modes)}</div>
              </div>
              <div className="rounded-2xl bg-soft px-4 py-3.5">
                <div className={label}>Fees</div>
                <div className="text-[15px] font-semibold">
                  {formatTaka(doctor.fee)} new · {formatTaka(doctor.followUpFee)} follow-up
                </div>
                <div className="text-sm text-muted">Follow-up within 14 days</div>
              </div>
            </div>
          </section>

          <section className={`${card} flex flex-col gap-4`}>
            <h2 className="text-[21px] font-bold">About</h2>
            <p className="leading-relaxed text-body">{doctor.bio}</p>
            <ul className="flex flex-wrap gap-2">
              {doctor.expertise.map((e) => (
                <li key={e} className="rounded-full bg-soft px-3 py-1.5 text-sm text-body">{e}</li>
              ))}
            </ul>
            <h3 className="mt-3 text-[17px] font-bold">Experience</h3>
            <ul className="flex flex-col gap-3 text-[15px]">
              {doctor.experience.map((x) => (
                <li key={x.place + x.period} className="flex flex-wrap justify-between gap-3">
                  <span><b>{x.role}</b> · {x.place}</span>
                  <span className="text-muted">{x.period}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted">Languages: {doctor.languages.join(", ")}</p>
          </section>

          <section className={`${card} flex flex-col gap-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[21px] font-bold">Patient reviews</h2>
              <span className="text-sm text-muted">From verified, completed consultations only</span>
            </div>
            {totalReviews === 0 ? (
              <p className="text-body">No reviews yet.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-7">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-display text-5xl leading-none font-extrabold">
                      {doctor.rating.toFixed(1)}
                    </span>
                    <span className="text-sm text-muted">{doctor.reviewCount} reviews</span>
                  </div>
                  <dl className="flex flex-[1_1_260px] flex-col gap-1.5 text-[13px] text-muted">
                    {[5, 4, 3, 2, 1].map((s) => {
                      const pct = Math.round(((reviews.breakdown[s] ?? 0) / totalReviews) * 100);
                      return (
                        <div key={s} className="flex items-center gap-2.5">
                          <dt className="w-6">{s}★</dt>
                          <dd className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                            <span className="block h-full bg-brand" style={{ width: `${pct}%` }} />
                          </dd>
                          <dd className="w-9 text-right">{pct}%</dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
                <div className="flex flex-col gap-4">
                  {reviews.latest.map((r) => (
                    <article key={r.id} className="flex flex-col gap-1.5 border-t border-line pt-4">
                      <div className="flex flex-wrap justify-between gap-3">
                        <b className="text-[15px]">
                          {r.patientName}{" "}
                          <span className="font-normal text-star" aria-label={`${r.rating} out of 5`}>
                            {"★".repeat(r.rating)}
                          </span>
                        </b>
                        <span className="text-[13px] text-muted">
                          {r.mode === "online" ? "Online" : "In-person"} · {timeAgo(r.createdAt)}
                        </span>
                      </div>
                      <p className="text-[15px] text-body">{r.comment}</p>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>

        <aside
          aria-label="Book a consultation"
          className="flex w-full min-w-0 flex-[1_1_360px] flex-col gap-5 rounded-3xl border border-line bg-card p-6 shadow-search lg:sticky lg:top-6 lg:max-w-[420px]"
        >
          <h2 className="text-[21px] font-bold">Book a consultation</h2>
          <div className="flex flex-col gap-2.5 rounded-2xl bg-soft p-4 text-[15px]">
            <div className="flex justify-between gap-3">
              <span className="text-muted">Consultation fee</span>
              <b>{formatTaka(doctor.fee)}</b>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted">Follow-up (14 days)</span>
              <span>{formatTaka(doctor.followUpFee)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted">Mode</span>
              <span className="text-right">{modeLabel(doctor.modes)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted">Consults</span>
              <span className="text-right">{doctor.schedule}</span>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-dashed border-line-strong p-4 text-sm text-body">
            <CalendarClock aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-ink" />
            Live slot booking for {doctor.name} is opening shortly. Check back soon to pick a time.
          </div>
          <button
            type="button"
            disabled
            className="flex min-h-13 items-center justify-center rounded-2xl bg-brand font-bold text-white opacity-60"
          >
            Choose a slot
          </button>
          <Link
            href="/ai-assistant"
            className="flex items-center justify-center gap-1.5 text-center text-sm font-semibold text-brand-ink hover:underline"
          >
            <Sparkles aria-hidden className="size-4" />
            Not sure this is the right doctor? Ask CareSync AI
          </Link>
        </aside>
      </div>
    </div>
  );
}
