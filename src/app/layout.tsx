import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Nav } from "@/components/nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Strategieumsetzung",
  description: "Strategy-to-Execution: Jahresziele, Must-Win Battles (OKR), KPIs und Meilensteine im Blick.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-surface-page text-ink-primary">
        <div className="flex min-h-screen flex-col md:flex-row">
          <aside className="hidden shrink-0 border-r border-border-hairline bg-surface md:flex md:w-64 md:flex-col">
            <Brand />
            <div className="mt-2 flex-1 overflow-y-auto pb-4">
              <Nav />
            </div>
            <div className="border-t border-border-hairline px-5 py-3 text-[11px] leading-snug text-ink-muted">
              Finanzdaten aus SAP-Export (CSV-Upload).
              <br />
              Fortschritt: monatliches Check-in.
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex items-center justify-between border-b border-border-hairline bg-surface px-4 py-3 md:hidden">
              <Brand compact />
            </header>
            <div className="border-b border-border-hairline bg-surface md:hidden">
              <Nav variant="mobile" />
            </div>
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/dashboard"
      className={compact ? "flex items-center gap-2" : "flex items-center gap-2.5 px-5 py-5"}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-bold text-white">
        S2E
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold text-ink-primary">Strategieumsetzung</span>
        {!compact && <span className="text-[11px] text-ink-muted">Strategy to Execution</span>}
      </span>
    </Link>
  );
}
