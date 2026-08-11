"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: DashboardIcon },
  { href: "/goals", label: "Jahresziele", icon: TargetIcon },
  { href: "/battles", label: "Must-Win Battles", icon: FlagIcon },
  { href: "/milestones", label: "Meilensteine", icon: MilestoneIcon },
  { href: "/kpis", label: "KPIs", icon: ChartIcon },
  { href: "/finance", label: "Finanzen (SAP-Upload)", icon: UploadIcon },
];

export function Nav({ variant = "sidebar" }: { variant?: "sidebar" | "mobile" }) {
  const pathname = usePathname();

  return (
    <nav
      className={clsx(
        variant === "sidebar" ? "flex flex-col gap-0.5 px-3" : "flex gap-1 overflow-x-auto px-3 py-2"
      )}
    >
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              "flex items-center gap-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
              variant === "sidebar" ? "px-3 py-2" : "px-3 py-1.5 text-[13px]",
              active
                ? "bg-accent-soft text-accent"
                : "text-ink-secondary hover:bg-status-neutral-soft hover:text-ink-primary"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DashboardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <rect x="3" y="3" width="6" height="7" rx="1.2" />
      <rect x="11" y="3" width="6" height="4" rx="1.2" />
      <rect x="11" y="9" width="6" height="8" rx="1.2" />
      <rect x="3" y="12" width="6" height="5" rx="1.2" />
    </svg>
  );
}

function TargetIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="10" cy="10" r="6.5" />
      <circle cx="10" cy="10" r="3.3" />
      <circle cx="10" cy="10" r="0.6" fill="currentColor" />
    </svg>
  );
}

function FlagIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" {...props}>
      <path d="M4.5 3v14" strokeLinecap="round" />
      <path d="M4.5 3.8h9.2l-2.1 3.1 2.1 3.1H4.5z" />
    </svg>
  );
}

function MilestoneIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M3 10h3.5L9 4l2 12 2.5-6H17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...props}>
      <path d="M3.5 16.5v-11M3.5 16.5h13" />
      <path d="M6 14v-4M9.5 14V7M13 14v-6.5M16.5 14V9" />
    </svg>
  );
}

function UploadIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M10 13V4M6.5 7.5 10 4l3.5 3.5" />
      <path d="M4 14v1.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V14" />
    </svg>
  );
}
