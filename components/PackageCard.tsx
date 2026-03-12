"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { formatPrice } from "@/lib/format";
import type { TravelPackageSummary } from "@/lib/types";

type PackageCardProps = {
  travelPackage: TravelPackageSummary;
  index?: number;
};

export default function PackageCard({ travelPackage, index = 0 }: PackageCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      whileHover={{ y: -8 }}
      className="overflow-hidden rounded-[28px] border border-white/60 bg-white shadow-card"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <Image
          src={travelPackage.heroImage}
          alt={travelPackage.title}
          fill
          className="object-cover transition duration-500 hover:scale-105"
        />
      </div>
      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-surf">
              {travelPackage.destination}
            </p>
            <h3 className="mt-3 font-serif text-3xl leading-tight text-slate-900">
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
            <p className="mt-2 text-lg font-semibold text-slate-900">
              {formatPrice(travelPackage.price)}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">
              {travelPackage.plans.length} plans available
            </p>
          </div>
          <Link
            href={`/packages/${travelPackage.slug}`}
            className="inline-flex rounded-full bg-tide px-5 py-3 text-sm font-semibold text-white transition hover:bg-surf"
          >
            View Trip
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
