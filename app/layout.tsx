import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const headingFont = Cormorant_Garamond({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const bodyFont = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Atlas Trails",
  description: "Travel agency MVP built with Next.js, Tailwind, Framer Motion, and SQLite.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${headingFont.variable} ${bodyFont.variable} font-sans`}
      >
        <header className="sticky top-0 z-40 border-b border-white/60 bg-sand/85 backdrop-blur">
          <div className="page-shell flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-4">
              <Link href="/" className="font-serif text-2xl text-slate-900">
                Atlas Trails
              </Link>
              <span className="rounded-full border border-white/60 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500 sm:hidden">
                Travel CRM
              </span>
            </div>
            <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700">
              <Link
                href="/"
                className="rounded-full px-4 py-2 transition hover:bg-white hover:text-slate-900"
              >
                Home
              </Link>
              <Link
                href="/packages"
                className="rounded-full px-4 py-2 transition hover:bg-white hover:text-slate-900"
              >
                Packages
              </Link>
              <Link
                href="/admin"
                className="rounded-full bg-tide px-4 py-2 text-white transition hover:bg-surf"
              >
                Admin
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
