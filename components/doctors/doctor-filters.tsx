"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type FormEvent } from "react";
import { toast } from "sonner";

import { CITIES, SORT_OPTIONS, type Department } from "@/lib/doctors";
import { cn } from "@/lib/utils";

export const FILTER_FORM_ID = "doctor-filters";

export type FilterValues = {
  search: string;
  location: string;
  department: string;
  minFee: string;
  maxFee: string;
  cities: string[];
  modes: string[];
  sort: string;
};

const FEE_PRESETS = [
  { label: "Under ৳800", min: "", max: "799" },
  { label: "৳800–1,500", min: "800", max: "1500" },
  { label: "৳1,500+", min: "1500", max: "" },
];

const legendClass =
  "pb-2.5 text-[13px] font-bold tracking-[0.06em] text-muted uppercase";
const checkClass = "size-4.5 accent-brand";

/** Submits the filter form, which also owns the header search and sort fields. */
export function submitFilters() {
  (document.getElementById(FILTER_FORM_ID) as HTMLFormElement | null)?.requestSubmit();
}

export function DoctorFilters({
  departments,
  values,
}: {
  departments: Department[];
  values: FilterValues;
}) {
  const router = useRouter();
  const minRef = useRef<HTMLInputElement>(null);
  const maxRef = useRef<HTMLInputElement>(null);
  const total = departments.reduce((sum, d) => sum + d.doctorCount, 0);
  const modeOn = (m: string) => values.modes.length === 0 || values.modes.includes(m);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const min = minRef.current?.value ?? "";
    const max = maxRef.current?.value ?? "";
    if (min && max && Number(min) > Number(max)) {
      toast.error("Minimum fee cannot be higher than maximum fee.");
      return;
    }
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) {
      const v = String(value).trim();
      if (v) params.append(key, v);
    }
    // Both modes ticked is the same as no mode filter.
    if (params.getAll("mode").length === 2) params.delete("mode");
    if (params.get("sort") === "rating") params.delete("sort");
    const qs = params.toString();
    router.push(qs ? `/doctors?${qs}` : "/doctors", { scroll: false });
  }

  function applyPreset(min: string, max: string) {
    if (minRef.current) minRef.current.value = min;
    if (maxRef.current) maxRef.current.value = max;
    submitFilters();
  }

  return (
    <form
      id={FILTER_FORM_ID}
      onSubmit={onSubmit}
      onChange={(e) => {
        // Radios and checkboxes apply at once; text and fee fields wait for Enter or a button.
        const el: EventTarget = e.target;
        if (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox")) {
          e.currentTarget.requestSubmit();
        }
      }}
      aria-label="Filters"
      className="flex flex-col gap-7 rounded-[20px] border border-line bg-card p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Filters</h2>
        <Link
          href="/doctors"
          scroll={false}
          className="py-2 text-sm font-semibold text-brand-ink hover:underline"
        >
          Reset all
        </Link>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className={legendClass}>Department</legend>
        {[{ slug: "", name: "All departments", doctorCount: total }, ...departments].map(
          (d) => (
            <label
              key={d.slug || "all"}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-[10px] px-3 py-2.5 text-[15px] has-focus-visible:outline-2 has-focus-visible:outline-brand-ink",
                values.department === d.slug
                  ? "bg-mint font-semibold text-mint-ink"
                  : "text-ink hover:bg-soft"
              )}
            >
              <input
                type="radio"
                name="department"
                value={d.slug}
                defaultChecked={values.department === d.slug}
                className="sr-only"
              />
              <span>{d.name}</span>
              <span className="text-[13px] font-normal text-muted">{d.doctorCount}</span>
            </label>
          )
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className={legendClass}>Consultation fee (৳)</legend>
        <div className="flex gap-2.5">
          {(
            [
              ["Min", "minFee", minRef, values.minFee],
              ["Max", "maxFee", maxRef, values.maxFee],
            ] as const
          ).map(([label, name, ref, value]) => (
            <label key={name} className="flex flex-1 flex-col gap-1 text-[13px] text-muted">
              {label}
              <input
                ref={ref}
                type="number"
                name={name}
                min={0}
                step={50}
                defaultValue={value}
                placeholder={label === "Min" ? "0" : "Any"}
                className="w-full rounded-[10px] border border-line-strong bg-card px-3 py-2.5 text-[15px] text-ink"
              />
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FEE_PRESETS.map((p) => {
            const active = values.minFee === p.min && values.maxFee === p.max;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.min, p.max)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[13px]",
                  active
                    ? "border-brand-ink bg-mint font-semibold text-mint-ink"
                    : "border-line-strong bg-card text-body hover:bg-soft"
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <button
          type="submit"
          className="rounded-[10px] border border-line-strong py-2 text-sm font-semibold text-ink hover:bg-soft"
        >
          Apply fee range
        </button>
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className={legendClass}>Location</legend>
        {CITIES.map((city) => (
          <label key={city} className="flex items-center gap-2.5 text-[15px]">
            <input
              type="checkbox"
              name="city"
              value={city}
              defaultChecked={values.cities.includes(city)}
              className={checkClass}
            />
            {city}
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className={legendClass}>Consultation mode</legend>
        {[
          ["in-person", "In-person"],
          ["online", "Online (video)"],
        ].map(([value, label]) => (
          <label key={value} className="flex items-center gap-2.5 text-[15px]">
            <input
              type="checkbox"
              name="mode"
              value={value}
              defaultChecked={modeOn(value)}
              className={checkClass}
            />
            {label}
          </label>
        ))}
      </fieldset>
    </form>
  );
}

export function SortSelect({ value }: { value: string }) {
  return (
    <label className="flex items-center gap-2.5 text-sm text-muted">
      Sort by
      <select
        name="sort"
        form={FILTER_FORM_ID}
        defaultValue={value}
        onChange={submitFilters}
        className="rounded-[10px] border border-line-strong bg-card px-3.5 py-2.5 text-[15px] text-ink"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
