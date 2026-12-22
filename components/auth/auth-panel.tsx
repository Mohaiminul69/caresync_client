"use client";

import { Check, Loader2, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { GoogleIcon } from "@/components/auth/google-icon";
import { dashboardPath, safeRedirect, signIn, signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";
type SignupRole = "user" | "operator";

const perks = [
  "350+ BMDC-verified specialists",
  "Guaranteed slots, no double booking",
  "Secure payments through SSLCommerz",
];

const inputClass =
  "min-h-12 w-full rounded-xl border border-line-strong bg-card px-3.5 text-[15px] font-normal text-ink placeholder:text-muted focus:border-brand-ink focus:outline-none";
const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";

function passwordRules(pw: string) {
  return [
    { ok: pw.length >= 6, text: "At least 6 characters" },
    { ok: /[A-Z]/.test(pw), text: "One uppercase letter" },
    { ok: /[a-z]/.test(pw), text: "One lowercase letter" },
  ];
}

export function AuthPanel({ mode, redirectTo }: { mode: Mode; redirectTo?: string }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<SignupRole>("user");
  const [password, setPassword] = useState("");

  const rules = passwordRules(password);
  const passwordOk = rules.every((r) => r.ok);
  const query = redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : "";

  function finish(userRole?: string | null) {
    router.push(safeRedirect(redirectTo) ?? dashboardPath(userRole));
    router.refresh();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();

    if (!isLogin && !passwordOk) {
      toast.error("Please choose a stronger password.");
      return;
    }

    setBusy(true);
    const { data, error } = isLogin
      ? await signIn.email({ email, password })
      : await signUp.email({
          name: String(form.get("name") ?? "").trim(),
          email,
          password,
          role,
          image: String(form.get("image") ?? "").trim() || undefined,
        });
    setBusy(false);

    if (error) {
      toast.error(error.message ?? "Something went wrong. Please try again.");
      return;
    }
    toast.success(isLogin ? "Welcome back!" : "Your account is ready.");
    finish(data?.user.role);
  }

  async function onGoogle() {
    setBusy(true);
    const target = safeRedirect(redirectTo) ?? "/";
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: target,
      newUserCallbackURL: target,
      errorCallbackURL: "/login",
    });
    if (error) {
      setBusy(false);
      toast.error(error.message ?? "Google sign-in is not available right now.");
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-77px)] flex-wrap">
      <section className="flex min-w-0 flex-[1_1_480px] flex-col justify-center bg-navy px-6 py-12 text-white sm:px-14">
        <div className="flex max-w-[480px] flex-col gap-6">
          <h2 className="text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-[44px]">
            Your health, booked in minutes.
          </h2>
          <p className="text-lg leading-relaxed text-mist">
            One account for appointments, payments, prescriptions and your AI health
            assistant.
          </p>
          <ul className="flex flex-col gap-3.5">
            {perks.map((perk) => (
              <li key={perk} className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy-soft">
                  <Check aria-hidden className="size-3.5 text-[#7FE0C8]" strokeWidth={3} />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex min-w-0 flex-[1_1_520px] items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-[460px] flex-col gap-6">
          <nav
            aria-label="Account"
            className="grid grid-cols-2 gap-1.5 rounded-2xl bg-soft p-1.5"
          >
            {(["login", "register"] as const).map((tab) => (
              <Link
                key={tab}
                href={`/${tab}${query}`}
                aria-current={mode === tab ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-center rounded-[10px] font-semibold text-ink",
                  mode === tab && "bg-card shadow-[0_2px_8px_rgb(11_37_54/0.10)]"
                )}
              >
                {tab === "login" ? "Login" : "Register"}
              </Link>
            ))}
          </nav>

          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div>
              <h1 className="text-[30px] font-extrabold tracking-tight">
                {isLogin ? "Welcome back" : "Create your account"}
              </h1>
              <p className="mt-1 text-body">
                {isLogin
                  ? "Log in to manage your appointments."
                  : "It takes less than a minute."}
              </p>
            </div>

            {!isLogin && (
              <fieldset className="flex flex-col gap-2">
                <legend className="pb-2 text-sm font-semibold">I am a</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  <RoleButton
                    active={role === "user"}
                    onClick={() => setRole("user")}
                    title="Patient"
                    hint="Book and manage care"
                  />
                  <RoleButton
                    active={role === "operator"}
                    onClick={() => setRole("operator")}
                    title="Doctor / Clinic"
                    hint="Offer consultations"
                  />
                </div>
                {role === "operator" && (
                  <span className="text-[13px] text-muted">
                    Doctor accounts are reviewed by our team. You can upload your BMDC
                    licence after sign-up.
                  </span>
                )}
              </fieldset>
            )}

            {!isLogin && (
              <label className={labelClass}>
                Full name
                <input
                  name="name"
                  required
                  minLength={2}
                  autoComplete="name"
                  placeholder="e.g. Rakib Hasan"
                  className={inputClass}
                />
              </label>
            )}

            <label className={labelClass}>
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Password
              <input
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder={isLogin ? "Your password" : "Create a password"}
                aria-describedby={isLogin ? undefined : "password-rules"}
                className={cn(
                  inputClass,
                  !isLogin &&
                    password &&
                    (passwordOk ? "border-success-ink" : "border-[#C2410C]")
                )}
              />
            </label>

            {!isLogin && (
              <ul id="password-rules" className="-mt-1.5 flex flex-col gap-1 text-[13px]">
                {rules.map((r) => (
                  <li
                    key={r.text}
                    className={cn(
                      "flex items-center gap-2",
                      r.ok ? "text-success-ink" : password ? "text-[#B42318]" : "text-muted"
                    )}
                  >
                    {r.ok ? (
                      <Check aria-hidden className="size-4" strokeWidth={3} />
                    ) : (
                      <X aria-hidden className="size-4" strokeWidth={3} />
                    )}
                    {r.text}
                  </li>
                ))}
              </ul>
            )}

            {!isLogin && (
              <label className={labelClass}>
                Profile image URL
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-mint"
                  >
                    <UserRound className="size-5.5 text-brand-ink" />
                  </span>
                  <input
                    name="image"
                    type="url"
                    placeholder="https://i.ibb.co/your-photo.jpg"
                    className={inputClass}
                  />
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-1 flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand font-bold text-white hover:bg-brand-dark disabled:opacity-70"
            >
              {busy && <Loader2 aria-hidden className="size-4 animate-spin" />}
              {isLogin ? "Log in" : "Create account"}
            </button>
          </form>

          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={onGoogle}
            disabled={busy}
            className="flex min-h-13 items-center justify-center gap-2.5 rounded-2xl border border-line-strong bg-card font-semibold text-ink hover:bg-soft disabled:opacity-70"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          {!isLogin && (
            <p className="-mt-3 text-center text-[13px] text-muted">
              Google sign-up creates a patient account.
            </p>
          )}

          <p className="text-center text-sm text-muted">
            {isLogin ? "New to CareSync? " : "Already have an account? "}
            <Link
              href={`/${isLogin ? "register" : "login"}${query}`}
              className="font-semibold text-brand-ink hover:underline"
            >
              {isLogin ? "Create an account" : "Log in"}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

function RoleButton({
  active,
  onClick,
  title,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-2xl border-2 p-3.5 text-left text-ink",
        active ? "border-brand-ink bg-mint" : "border-line-strong bg-card"
      )}
    >
      <b className="block text-[15px]">{title}</b>
      <span className="text-[13px] text-muted">{hint}</span>
    </button>
  );
}
