"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";

export function SaveDoctorButton({ name }: { name: string }) {
  return (
    <button
      type="button"
      aria-label={`Save ${name}`}
      onClick={() => toast.info("Log in as a patient to save specialists.")}
      className="flex size-11 items-center justify-center rounded-xl border border-line bg-card text-muted hover:text-brand-ink"
    >
      <Heart aria-hidden className="size-4.5" />
    </button>
  );
}
