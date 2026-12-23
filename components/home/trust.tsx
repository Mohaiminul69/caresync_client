import { CountUp } from "@/components/home/count-up";
import { Testimonials } from "@/components/home/testimonials";
import { metrics } from "@/lib/home-data";

export function Trust() {
  return (
    <section className="bg-card py-16 sm:py-24">
      <div className="shell flex flex-col gap-14">
        <dl className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col-reverse justify-end gap-1 bg-mint p-8"
            >
              <dt className="text-[15px] text-body">{metric.label}</dt>
              <dd className="font-display text-[40px] leading-[1.5] font-extrabold tracking-[-0.02em] text-brand-ink">
                <CountUp value={metric.value} />
              </dd>
            </div>
          ))}
        </dl>
        <Testimonials />
      </div>
    </section>
  );
}
