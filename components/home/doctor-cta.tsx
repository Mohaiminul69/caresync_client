import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function DoctorCta() {
  return (
    <section className="py-16 sm:py-24">
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-mint px-6 py-10 sm:px-14 sm:py-12">
          <div className="flex max-w-160 flex-col gap-2.5">
            <h2 className="text-[28px] leading-[1.2] font-extrabold tracking-[-0.02em] sm:text-[32px]">
              Are you a specialist or clinic?
            </h2>
            <p className="text-[17px] text-body">
              Set your own slots and fees, see your patient queue in one place,
              and get paid straight after each consultation.
            </p>
          </div>
          <Link
            href="/register?role=operator"
            className="flex items-center gap-2 rounded-[14px] bg-navy px-6 py-4 font-semibold text-white hover:bg-navy-soft dark:bg-brand dark:hover:bg-brand-dark"
          >
            Join as a specialist
            <ArrowRight aria-hidden className="size-4.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
