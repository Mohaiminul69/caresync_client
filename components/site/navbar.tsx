"use client";

import { CalendarDays, ChevronDown, LayoutDashboard, LogOut, Menu, UserCog, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { dashboardPath, signOut, useSession } from "@/lib/auth-client";
import { initials } from "@/lib/doctors";
import { cn } from "@/lib/utils";

const links = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/doctors" },
  { label: "Clinics & Departments", href: "/#departments" },
  { label: "How It Works", href: "/#how" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="relative z-30 border-b border-line bg-card">
      <nav
        aria-label="Main"
        className="shell flex flex-wrap items-center justify-between gap-x-5 py-4"
      >
        <Logo />

        <div
          id="main-menu"
          className={cn(
            "order-last w-full flex-col gap-1 pt-4 text-[15px] lg:order-none lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6.5 lg:pt-0",
            open ? "flex" : "hidden"
          )}
        >
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "py-2.5 hover:text-brand-ink lg:py-0",
                  active ? "font-semibold text-brand-ink" : "font-medium text-body"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="flex gap-2.5 pt-3 sm:hidden">
            <AuthLinks onNavigate={close} />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <div className="hidden gap-2.5 sm:flex">
            <AuthLinks onNavigate={close} compact />
          </div>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="main-menu"
            onClick={() => setOpen(!open)}
            className="flex size-11 items-center justify-center rounded-xl border border-line text-ink lg:hidden"
          >
            {open ? (
              <X aria-hidden className="size-5" />
            ) : (
              <Menu aria-hidden className="size-5" />
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}

function AuthLinks({
  onNavigate,
  compact = false,
}: {
  onNavigate: () => void;
  /** Desktop bar: icon-only logout so the row fits on one line. */
  compact?: boolean;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const base =
    "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-5 py-2.5 text-center text-[15px] font-semibold";

  if (isPending) {
    return <span aria-hidden className="h-11 w-48 animate-pulse rounded-xl bg-soft" />;
  }

  if (session) {
    async function logout() {
      onNavigate();
      await signOut();
      toast.success("You have been logged out.");
      router.push("/");
      router.refresh();
    }
    return <UserMenu user={session.user} compact={compact} onNavigate={onNavigate} onLogout={logout} />;
  }

  return (
    <>
      <Link
        href="/login"
        onClick={onNavigate}
        className={cn(base, "border-line-strong text-ink hover:bg-soft")}
      >
        Login
      </Link>
      <Link
        href="/register"
        onClick={onNavigate}
        className={cn(base, "border-brand bg-brand text-white hover:bg-brand-dark")}
      >
        Register
      </Link>
    </>
  );
}

const ROLE_BADGE: Record<string, string> = { user: "Patient", operator: "Doctor", admin: "Admin" };

/** Second menu entry: where each role's bookings live. */
const BOOKINGS_LINK: Record<string, { label: string; href: string }> = {
  user: { label: "My Appointments", href: "/dashboard/patient" },
  operator: { label: "Schedule Queue", href: "/dashboard/operator#queue" },
  admin: { label: "All Bookings", href: "/dashboard/admin#bookings" },
};

type MenuUser = { name: string; email: string; image?: string | null; role?: string | null };

function Avatar({ user, className }: { user: MenuUser; className?: string }) {
  if (user.image) {
    // eslint-disable-next-line @next/next/no-img-element -- avatar URLs come from any host
    return <img src={user.image} alt="" className={cn("shrink-0 rounded-full object-cover", className)} />;
  }
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-full bg-mint font-bold text-mint-ink", className)}>
      {initials(user.name)}
    </span>
  );
}

function UserMenu({
  user,
  compact,
  onNavigate,
  onLogout,
}: {
  user: MenuUser;
  compact: boolean;
  onNavigate: () => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const role = user.role ?? "user";
  const items = [
    { label: "Dashboard", href: dashboardPath(role), icon: LayoutDashboard },
    { ...BOOKINGS_LINK[role], icon: CalendarDays },
    { label: "Profile Settings", href: "/dashboard/profile", icon: UserCog },
  ];

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const header = (
    <div className="flex items-center gap-3">
      <Avatar user={user} className="size-10 text-sm" />
      <div className="flex min-w-0 flex-col items-start leading-tight">
        <span className="max-w-44 truncate font-semibold text-ink">{user.name}</span>
        <span className="truncate text-xs text-muted">{user.email}</span>
        <span className="mt-1 rounded-full bg-aqua px-2 py-px text-[11px] font-bold text-navy">{ROLE_BADGE[role]}</span>
      </div>
    </div>
  );

  const entries = (close: () => void) => (
    <>
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          role={compact ? "menuitem" : undefined}
          onClick={() => {
            close();
            onNavigate();
          }}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-body hover:bg-soft hover:text-ink"
        >
          <item.icon aria-hidden className="size-4.5" />
          {item.label}
        </Link>
      ))}
      <button
        type="button"
        role={compact ? "menuitem" : undefined}
        onClick={() => {
          close();
          onLogout();
        }}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold text-[#C0362C] hover:bg-soft"
      >
        <LogOut aria-hidden className="size-4.5" />
        Log out
      </button>
    </>
  );

  // Mobile menu: the same entries as a plain list.
  if (!compact) {
    return (
      <div className="flex w-full flex-col gap-1 rounded-2xl border border-line p-3">
        <div className="px-1 pb-2">{header}</div>
        {entries(() => {})}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-11 items-center gap-2 rounded-xl border border-line-strong py-1 pr-2.5 pl-1.5 hover:bg-soft"
      >
        <Avatar user={user} className="size-8 text-xs" />
        <span className="hidden max-w-28 truncate text-[15px] font-semibold xl:inline">{user.name.split(" ").slice(0, 2).join(" ")}</span>
        <span className="hidden rounded-full bg-aqua px-2 py-px text-[11px] font-bold text-navy xl:inline">{ROLE_BADGE[role]}</span>
        <ChevronDown aria-hidden className={cn("size-4 text-muted transition", open && "rotate-180")} />
        <span className="sr-only">Account menu</span>
      </button>
      {open && (
        <div role="menu" className="absolute top-full right-0 z-40 mt-2 flex w-72 flex-col gap-1 rounded-2xl border border-line bg-card p-2 shadow-float">
          <div className="border-b border-line px-2 pt-1 pb-3">{header}</div>
          {entries(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
