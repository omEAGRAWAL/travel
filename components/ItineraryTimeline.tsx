"use client";

import { motion } from "framer-motion";
import type { ItineraryItem } from "@/lib/types";

type ItineraryTimelineProps = {
  itinerary: ItineraryItem[];
};

export default function ItineraryTimeline({ itinerary }: ItineraryTimelineProps) {
  return (
    <div className="space-y-6">
      {itinerary.map((item, index) => (
        <motion.div
          key={`${item.day}-${item.title}`}
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.35, delay: index * 0.05 }}
          className="grid gap-4 rounded-[24px] bg-slate-50 p-5 sm:grid-cols-[72px_minmax(0,1fr)]"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-tide text-sm font-semibold text-white">
            Day {item.day}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">{item.description}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

