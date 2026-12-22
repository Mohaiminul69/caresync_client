"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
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
            <AuthLinks onNavigate={close} />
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

function AuthLinks({ onNavigate }: { onNavigate: () => void }) {
  const base =
    "flex-1 whitespace-nowrap rounded-xl border px-5 py-2.5 text-center text-[15px] font-semibold";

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
