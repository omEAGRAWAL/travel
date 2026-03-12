"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { formatPrice } from "@/lib/format";
import type { TravelPackageSummary } from "@/lib/types";

type PackageCardProps = {
  travelPackage: TravelPackageSummary;
  index?: number;
  href?: string | null;
  ctaLabel?: string;
  interactive?: boolean;
  compact?: boolean;
  className?: string;
};

export default function PackageCard({
  travelPackage,
  index = 0,
  href,
  ctaLabel = "View Trip",
  interactive = true,
  compact = false,
  className = "",
}: PackageCardProps) {
  const linkHref = href === undefined ? `/packages/${travelPackage.slug}` : href;

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      whileHover={interactive ? { y: -8 } : undefined}
      className={`overflow-hidden rounded-[28px] border border-white/60 bg-white shadow-card ${className}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <Image
          src={travelPackage.heroImage}
          alt={travelPackage.title}
          fill
          className={`object-cover transition duration-500 ${interactive ? "hover:scale-105" : ""}`}
        />
      </div>
      <div className={`space-y-4 ${compact ? "p-4" : "p-6"}`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-surf">
              {travelPackage.destination}
            </p>
            <h3
              className={`mt-3 font-serif leading-tight text-slate-900 ${
                compact ? "text-2xl" : "text-3xl"
              }`}
            >
              {travelPackage.title}
            </h3>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
            {travelPackage.duration}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Starting from</p>
            <p className={`mt-2 font-semibold text-slate-900 ${compact ? "text-base" : "text-lg"}`}>
              {formatPrice(travelPackage.price)}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">
              {travelPackage.plans.length} plans available
            </p>
          </div>
          {linkHref ? (
            <Link
              href={linkHref}
              className={`inline-flex rounded-full bg-tide font-semibold text-white transition hover:bg-surf ${
                compact ? "px-4 py-2 text-xs" : "px-5 py-3 text-sm"
              }`}
            >
              {ctaLabel}
            </Link>
          ) : (
            <span
              className={`inline-flex rounded-full bg-slate-100 font-semibold text-slate-600 ${
                compact ? "px-4 py-2 text-xs" : "px-5 py-3 text-sm"
              }`}
            >
              {ctaLabel}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
