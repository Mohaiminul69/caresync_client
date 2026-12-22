"use client";

import { Heart } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import { setSaved, useSavedIds } from "@/lib/saved";
import { cn } from "@/lib/utils";

export function SaveDoctorButton({ id, name, className }: { id: string; name: string; className?: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const isPatient = session?.user.role === "user";
  const saved = useSavedIds(isPatient)?.has(id) ?? false;

  const toggle = async () => {
    if (!session) {
      toast.info("Log in as a patient to save specialists.", {
        action: { label: "Log in", onClick: () => router.push(`/login?redirect=${encodeURIComponent(pathname)}`) },
      });
      return;
    }
    if (!isPatient) {
      toast.info("Only patient accounts can save specialists.");
      return;
    }
    try {
      await setSaved(id, !saved);
      toast.success(saved ? `${name} removed from saved specialists.` : `${name} saved. Find them under Saved Specialists.`);
    } catch {
      toast.error("Could not update your saved specialists. Please try again.");
    }
  };

  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      aria-pressed={saved}
      onClick={toggle}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl border bg-card",
        saved ? "border-[#F5C2C7] text-[#D6455D]" : "border-line text-muted hover:text-brand-ink",
        className
      )}
    >
      <Heart aria-hidden className={cn("size-4.5", saved && "fill-current")} />
    </button>
  );
}
