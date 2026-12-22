"use client";

import {
  CalendarDays,
  ChartColumn,
  Clock,
  CreditCard,
  Heart,
  Home,
  LayoutGrid,
  LifeBuoy,
  Layers,
  LogOut,
  Moon,
  Sun,
  ShieldCheck,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/logo";
import { signOut, useSession } from "@/lib/auth-client";
import { initials } from "@/lib/doctors";
import { cn } from "@/lib/utils";

type Item = { label: string; href: string; icon: LucideIcon };

const PROFILE: Item = { label: "Profile Settings", href: "/dashboard/profile", icon: UserCog };

const MENUS: Record<string, Item[]> = {
  user: [
    { label: "My Appointments", href: "/dashboard/patient", icon: CalendarDays },
    { label: "Payment History", href: "/dashboard/patient#payments", icon: CreditCard },
    { label: "Saved Specialists", href: "/dashboard/patient/saved", icon: Heart },
    PROFILE,
  ],
  operator: [
    { label: "Schedule & Slots", href: "/dashboard/operator#slots", icon: Clock },
    { label: "Patient Queue", href: "/dashboard/operator#queue", icon: Users },
    { label: "Analytics & Earnings", href: "/dashboard/operator#analytics", icon: ChartColumn },
    PROFILE,
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin#overview", icon: LayoutGrid },
    { label: "Doctor Verification", href: "/dashboard/admin#doctors", icon: ShieldCheck },
    { label: "Users & Roles", href: "/dashboard/admin#users", icon: Users },
    { label: "Departments", href: "/dashboard/admin#departments", icon: Layers },
    { label: "Transactions", href: "/dashboard/admin#transactions", icon: Wallet },
    { label: "All Bookings", href: "/dashboard/admin#bookings", icon: CalendarDays },
    { label: "Support Tickets", href: "/dashboard/admin#tickets", icon: LifeBuoy },
    PROFILE,
  ],
};

const ROLE_LABEL: Record<string, string> = { user: "Patient", operator: "Doctor", admin: "Admin" };

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [hash, setHash] = useState("");
  const { resolvedTheme, setTheme } = useTheme();
  const role = session?.user.role ?? "user";
  const name = session?.user.name ?? "";

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const logout = async () => {
    await signOut();
    toast.success("You have been logged out.");
    router.push("/");
    router.refresh();
  };

  return (
    <aside className="flex flex-col gap-6 bg-navy px-4 py-5 text-[#B7C8D1] print:hidden lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:gap-7 lg:py-6">
      <div className="flex items-center justify-between gap-3 px-2">
        <Logo onDark />
        <button
          type="button"
          onClick={logout}
          aria-label="Log out"
          className="rounded-lg p-2 text-[#FFB4A8] hover:bg-navy-soft lg:hidden"
        >
          <LogOut aria-hidden className="size-5" />
        </button>
      </div>

      <div className="hidden items-center gap-3 rounded-2xl bg-navy-soft p-3.5 lg:flex">
        {session?.user.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- profile photos come from any host
          <img src={session.user.image} alt="" className="size-10.5 shrink-0 rounded-xl object-cover" />
        ) : (
          <span className="flex size-10.5 shrink-0 items-center justify-center rounded-xl bg-[#DDF1EE] text-[15px] font-bold text-mint-ink">
            {role === "admin" ? "AD" : initials(name)}
          </span>
        )}
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-[15px] font-semibold text-white">{name}</span>
          <span className="mt-1 self-start rounded-full bg-aqua px-2 py-px text-[11px] font-bold text-navy">
            {ROLE_LABEL[role]}
          </span>
        </span>
      </div>

      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        <span className="hidden px-3 pb-2 text-xs font-semibold tracking-[0.08em] text-[#8FA6B2] uppercase lg:block">
          Menu
        </span>
        {MENUS[role].map((item, index) => {
          const [path, anchor] = item.href.split("#");
          // With no #section in the URL, the first entry of the page is the active one.
          const active = pathname === path && (hash ? hash === `#${anchor}` : index === 0);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setHash(anchor ? `#${anchor}` : "")}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl p-3 text-[15px] whitespace-nowrap",
                active ? "bg-navy-soft font-semibold text-white" : "font-medium hover:text-white"
              )}
            >
              <item.icon aria-hidden className="size-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden flex-col gap-1 border-t border-[#1E4257] pt-4 lg:flex">
        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="flex items-center gap-3 rounded-xl p-3 text-left text-[15px] hover:text-white"
        >
          <Moon aria-hidden className="size-5 dark:hidden" />
          <Sun aria-hidden className="hidden size-5 dark:block" />
          <span className="dark:hidden">Dark mode</span>
          <span className="hidden dark:inline">Light mode</span>
        </button>
        <Link href="/" className="flex items-center gap-3 rounded-xl p-3 text-[15px] hover:text-white">
          <Home aria-hidden className="size-5" />
          Back to website
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 rounded-xl p-3 text-left text-[15px] font-semibold text-[#FFB4A8] hover:bg-navy-soft"
        >
          <LogOut aria-hidden className="size-5" />
          Logout
        </button>
      </div>
    </aside>
  );
}
