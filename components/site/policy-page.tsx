/** Layout shared by the privacy policy and terms of service. */
export function PolicyPage({ title, updated, sections }: { title: string; updated: string; sections: { heading: string; body: string }[] }) {
  return (
    <section className="shell flex max-w-200 flex-col gap-8 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-[40px] leading-tight font-extrabold tracking-tight">{title}</h1>
        <p className="text-muted">Last updated {updated}</p>
      </header>
      {sections.map((s, i) => (
        <div key={s.heading} className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">
            {i + 1}. {s.heading}
          </h2>
          <p className="leading-relaxed text-body">{s.body}</p>
        </div>
      ))}
      <p className="rounded-2xl bg-card p-5 text-body">
        Questions? Email support@caresync.com or call 09612-345678.
      </p>
    </section>
  );
}
