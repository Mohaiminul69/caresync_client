import Link from "next/link";

import { Logo } from "@/components/site/logo";

const platformLinks = [
  { label: "Find Specialists", href: "/doctors" },
  { label: "Clinics & Departments", href: "/#departments" },
  { label: "How It Works", href: "/#how" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
];

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Join as a Specialist", href: "/register?role=operator" },
  { label: "Support Center", href: "/contact#support" },
];

const helpLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const socials = [
  {
    label: "X",
    href: "https://x.com",
    icon: (
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    ),
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com",
    icon: (
      <path
        {...strokeProps}
        d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
      />
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com",
    icon: (
      <g {...strokeProps}>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </g>
    ),
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com",
    icon: (
      <g {...strokeProps}>
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </g>
    ),
  },
];

export function Footer() {
  return (
    <footer className="bg-navy text-mist">
      <div className="shell flex flex-col gap-10 pt-16 pb-8">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="flex max-w-100 flex-[1_1_320px] flex-col gap-4">
            <Logo onDark />
            <p className="text-sm leading-[1.6]">
              CareSync connects patients with independent, verified healthcare
              providers. Information on this site and from the AI Health
              Assistant is for general guidance only and does not replace
              professional medical advice, diagnosis or treatment. In an
              emergency, call 999 or go to the nearest hospital.
            </p>
            <div className="flex gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`CareSync on ${social.label}`}
                  className="flex size-11 items-center justify-center rounded-xl bg-navy-soft text-white hover:bg-brand"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-4.5">
                    {social.icon}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-14 gap-y-8 text-[15px]">
            <FooterColumn title="Platform" links={platformLinks} />
            <FooterColumn title="Company" links={companyLinks} />
            <FooterColumn title="Help" links={helpLinks}>
              <a href="tel:09610123456" className="hover:text-white">
                Support: 09610-123456
              </a>
              <a href="tel:999" className="hover:text-white">
                Emergency: 999
              </a>
            </FooterColumn>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-[#1e4257] pt-6 text-sm">
          <span>© 2026 CareSync Health. All rights reserved.</span>
          <span>Payments secured by SSLCommerz</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  children,
}: {
  title: string;
  links: { label: string; href: string }[];
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-bold text-white">{title}</span>
      {children}
      {links.map((link) => (
        <Link key={link.label} href={link.href} className="hover:text-white">
          {link.label}
        </Link>
      ))}
    </div>
  );
}
