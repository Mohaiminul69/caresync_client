import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/home/reveal";
import { SectionHeading } from "@/components/home/section-heading";
import { departmentMeta } from "@/lib/departments";
import type { Department } from "@/lib/doctors";
import { serverGet } from "@/lib/server-api";

export async function Departments() {
  const departments = await serverGet<{ data: Department[] }>("/departments")
    .then((res) => res.data)
    .catch(() => []);
  if (departments.length === 0) return null;

  return (
    <section id="departments" className="bg-card py-16 sm:py-24">
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          eyebrow="Browse by department"
          title="Find care by specialty"
        >
          Not sure where to start? Pick the area closest to your concern, or ask
          the AI Health Assistant.
        </SectionHeading>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {departments.map(({ slug, name, blurb, doctorCount }, index) => {
            const { tint, icon: Icon } = departmentMeta(slug);
            return (
              <Reveal key={slug} index={index} className="grid">
                <Link
                  href={`/doctors?department=${slug}`}
                  className="card-hover flex items-center gap-4.5 rounded-[20px] border border-line bg-[#fbfdfd] p-6 dark:bg-soft"
                >
                  <span
                    style={{ backgroundColor: tint }}
                    className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-navy"
                  >
                    <Icon aria-hidden strokeWidth={1.8} className="size-6.5" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="font-display text-lg font-bold">
                      {name}
                    </span>
                    <span className="text-sm text-muted">{blurb}</span>
                    <span className="text-[13px] font-semibold text-brand-ink">
                      {doctorCount}{" "}
                      {doctorCount === 1 ? "specialist" : "specialists"}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="size-5 shrink-0 text-[#8aa0ac]"
                  />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
