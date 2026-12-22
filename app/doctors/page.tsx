import { MapPin, Search, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { DoctorCard } from "@/components/doctors/doctor-card";
import {
  DoctorFilters,
  FILTER_FORM_ID,
  SortSelect,
  type FilterValues,
} from "@/components/doctors/doctor-filters";
import { Pagination } from "@/components/doctors/pagination";
import type { Department, Doctor, Page } from "@/lib/doctors";
import { serverGet, ServerApiError } from "@/lib/server-api";
import { formatTaka } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Find a specialist",
  description: "Search verified doctors across Bangladesh by department, fee, location and consultation mode.",
};

type SearchParams = Record<string, string | string[] | undefined>;

const KEYS = ["search", "location", "department", "minFee", "maxFee", "city", "mode", "sort", "page"];
const PAGE_SIZE = 9;

const all = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

/** Only the known filter params, in a stable order. */
function toParams(sp: SearchParams) {
  const params = new URLSearchParams();
  for (const key of KEYS) for (const v of all(sp[key])) if (v) params.append(key, v);
  return params;
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = toParams(await searchParams);
  const apiParams = new URLSearchParams(params);
  apiParams.set("limit", String(PAGE_SIZE));

  const [result, departments] = await Promise.all([
    serverGet<Page<Doctor>>(`/doctors?${apiParams}`).catch((e: Error) => e),
    serverGet<{ data: Department[] }>("/departments")
      .then((r) => r.data)
      .catch(() => [] as Department[]),
  ]);

  const values: FilterValues = {
    search: params.get("search") ?? "",
    location: params.get("location") ?? "",
    department: params.get("department") ?? "",
    minFee: params.get("minFee") ?? "",
    maxFee: params.get("maxFee") ?? "",
    cities: params.getAll("city"),
    modes: params.getAll("mode"),
    sort: params.get("sort") ?? "rating",
  };

  const hrefWith = (change: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    change(next);
    const qs = next.toString();
    return qs ? `/doctors?${qs}` : "/doctors";
  };

  const dept = departments.find((d) => d.slug === values.department);
  const total = departments.reduce((sum, d) => sum + d.doctorCount, 0);

  // Active filters shown as removable chips.
  const chips: { label: string; href: string }[] = [];
  const drop = (...keys: string[]) =>
    hrefWith((p) => {
      keys.forEach((k) => p.delete(k));
      p.delete("page");
    });
  if (values.search) chips.push({ label: `“${values.search}”`, href: drop("search") });
  if (dept) chips.push({ label: dept.name, href: drop("department") });
  if (values.location) chips.push({ label: values.location, href: drop("location") });
  for (const city of values.cities) {
    chips.push({
      label: city,
      href: hrefWith((p) => {
        p.delete("city");
        values.cities.filter((c) => c !== city).forEach((c) => p.append("city", c));
        p.delete("page");
      }),
    });
  }
  if (values.minFee || values.maxFee) {
    const label = values.minFee && values.maxFee
      ? `${formatTaka(+values.minFee)} – ${formatTaka(+values.maxFee)}`
      : values.minFee ? `From ${formatTaka(+values.minFee)}` : `Up to ${formatTaka(+values.maxFee)}`;
    chips.push({ label, href: drop("minFee", "maxFee") });
  }
  if (values.modes.length === 1) {
    chips.push({ label: values.modes[0] === "online" ? "Online" : "In-person", href: drop("mode") });
  }

  return (
    <>
      <section className="border-b border-line bg-card">
        <div className="shell flex flex-col gap-5 py-10">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/" className="text-brand-ink hover:underline">Home</Link> / Find Specialists
          </nav>
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-[40px]">
              Find a specialist
            </h1>
            <p className="text-[17px] text-body">
              {total > 0
                ? `${total} verified doctors across ${departments.length} departments. Book in-person or online.`
                : "Verified doctors across Bangladesh. Book in-person or online."}
            </p>
          </div>
          <div role="search" className="flex flex-wrap gap-2.5">
            <label className="flex min-h-13 flex-[2_1_320px] items-center gap-2.5 rounded-2xl border border-line-strong bg-card px-4">
              <Search aria-hidden className="size-4.5 shrink-0 text-muted" />
              <span className="sr-only">Search doctors</span>
              <input
                name="search"
                form={FILTER_FORM_ID}
                defaultValue={values.search}
                key={`s-${values.search}`}
                maxLength={80}
                placeholder="Doctor name, specialty or condition (e.g. migraine)"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
              />
            </label>
            <label className="flex min-h-13 flex-[1_1_200px] items-center gap-2.5 rounded-2xl border border-line-strong bg-card px-4">
              <MapPin aria-hidden className="size-4.5 shrink-0 text-muted" />
              <span className="sr-only">Location</span>
              <input
                name="location"
                form={FILTER_FORM_ID}
                defaultValue={values.location}
                key={`l-${values.location}`}
                maxLength={60}
                placeholder="City or area"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
              />
            </label>
            <button
              type="submit"
              form={FILTER_FORM_ID}
              className="min-h-13 rounded-2xl bg-brand px-7 font-semibold text-white hover:bg-brand-dark"
            >
              Search
            </button>
          </div>
        </div>
      </section>

      <section className="shell flex flex-wrap items-start gap-8 pt-10 pb-24">
        <aside className="w-full lg:max-w-[300px] lg:flex-[1_1_260px]">
          {/* Remount on every URL change so the inputs show the current filters. */}
          <DoctorFilters key={params.toString()} departments={departments} values={values} />
        </aside>

        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          {result instanceof Error ? (
            <div className="flex flex-col items-start gap-3 rounded-[20px] border border-line bg-card p-8 text-body">
              {result instanceof ServerApiError && result.status === 400 ? (
                <>
                  <h2 className="text-lg font-bold text-ink">Check your filters</h2>
                  <p>{result.message}</p>
                  <Link href="/doctors" className="font-semibold text-brand-ink hover:underline">
                    Clear all filters
                  </Link>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-ink">We couldn’t load doctors</h2>
                  <p>Please refresh the page or try again in a moment.</p>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[15px] text-body" aria-live="polite">
                  {result.meta.total === 0
                    ? "No specialists found"
                    : `Showing ${(result.meta.page - 1) * result.meta.limit + 1}–${
                        (result.meta.page - 1) * result.meta.limit + result.data.length
                      } of ${result.meta.total} ${dept ? `${dept.name} ` : ""}specialists`}
                </p>
                <SortSelect key={values.sort} value={values.sort} />
              </div>

              {chips.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {chips.map((chip) => (
                    <li key={chip.label}>
                      <Link
                        href={chip.href}
                        scroll={false}
                        aria-label={`Remove filter ${chip.label}`}
                        className="flex items-center gap-1.5 rounded-full bg-mint py-1.5 pr-2 pl-3 text-[13px] font-semibold text-mint-ink hover:brightness-95"
                      >
                        {chip.label}
                        <X aria-hidden className="size-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {result.data.length === 0 ? (
                <div className="flex flex-col items-start gap-3 rounded-[20px] border border-line bg-card p-8">
                  <h2 className="text-lg font-bold">No specialists match these filters</h2>
                  <p className="text-body">
                    Try a wider fee range, another city, or ask the AI Health Assistant which department fits your symptoms.
                  </p>
                  <Link href="/doctors" className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
                    Clear all filters
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
                  {result.data.map((doctor) => (
                    <DoctorCard key={doctor.id} doctor={doctor} />
                  ))}
                </div>
              )}

              <Pagination
                page={result.meta.page}
                totalPages={result.meta.totalPages}
                hrefFor={(page) => hrefWith((p) => (page === 1 ? p.delete("page") : p.set("page", String(page))))}
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}
