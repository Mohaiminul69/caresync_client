import { HeartPulse } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-xl",
          onDark ? "bg-aqua text-navy" : "bg-brand text-white"
        )}
      >
        <HeartPulse aria-hidden className="size-6" />
      </span>
      <span
        className={cn(
          "font-display text-[22px] font-extrabold tracking-[-0.02em]",
          onDark ? "text-white" : "text-ink"
        )}
      >
        CareSync
      </span>
    </Link>
  );
}
