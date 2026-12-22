import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  children,
  className,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex max-w-155 flex-col gap-2.5", className)}>
      <span className="text-sm font-bold tracking-[0.08em] text-brand-ink uppercase">
        {eyebrow}
      </span>
      <h2 className="text-3xl leading-[1.15] font-extrabold tracking-[-0.02em] sm:text-[40px]">
        {title}
      </h2>
      {children && <p className="text-[17px] text-body">{children}</p>}
    </div>
  );
}
