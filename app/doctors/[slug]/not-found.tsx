import Link from "next/link";

export default function DoctorNotFound() {
  return (
    <section className="shell flex flex-col items-start gap-4 py-24">
      <h1 className="text-3xl font-extrabold tracking-tight">Doctor not found</h1>
      <p className="max-w-xl text-body">
        This profile doesn’t exist or isn’t available for booking right now.
      </p>
      <Link href="/doctors" className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
        Browse all specialists
      </Link>
    </section>
  );
}
