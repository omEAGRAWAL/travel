"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PackageFilterOptions } from "@/lib/types";

type PackageFiltersProps = {
  initialFilters: {
    destination?: string;
    duration?: string;
    maxPrice?: string;
  };
  options: PackageFilterOptions;
};

export default function PackageFilters({ initialFilters, options }: PackageFiltersProps) {
  const router = useRouter();
  const [destination, setDestination] = useState(initialFilters.destination ?? "");
  const [duration, setDuration] = useState(initialFilters.duration ?? "");
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice ?? "");
  const [isPending, startTransition] = useTransition();

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const searchParams = new URLSearchParams();

    if (destination.trim()) {
      searchParams.set("destination", destination.trim());
    }

    if (duration) {
      searchParams.set("duration", duration);
    }

    if (maxPrice) {
      searchParams.set("maxPrice", maxPrice);
    }

    startTransition(() => {
      router.push(`/packages${searchParams.toString() ? `?${searchParams.toString()}` : ""}`);
    });
  };

  const resetFilters = () => {
    setDestination("");
    setDuration("");
    setMaxPrice("");

    startTransition(() => {
      router.push("/packages");
    });
  };

  return (
    <aside className="glass-panel h-fit p-6">
      <p className="text-sm uppercase tracking-[0.35em] text-surf">Filters</p>
      <h2 className="mt-3 font-serif text-3xl text-slate-900">Plan by preference.</h2>
      <form onSubmit={applyFilters} className="mt-8 space-y-5">
        <div>
          <label htmlFor="destination" className="mb-2 block text-sm font-medium text-slate-700">
            Destination
          </label>
          <input
            id="destination"
            type="text"
            list="destinations"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Search destination"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
          />
          <datalist id="destinations">
            {options.destinations.map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="duration" className="mb-2 block text-sm font-medium text-slate-700">
            Duration
          </label>
          <select
            id="duration"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
          >
            <option value="">All durations</option>
            {options.durations.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="maxPrice" className="mb-2 block text-sm font-medium text-slate-700">
            Price range
          </label>
          <select
            id="maxPrice"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
          >
            <option value="">All budgets</option>
            {options.priceCeilings.map((value) => (
              <option key={value} value={value}>
                Up to INR {value.toLocaleString("en-IN")}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 rounded-full bg-tide px-5 py-3 text-sm font-semibold text-white transition hover:bg-surf disabled:opacity-70"
          >
            {isPending ? "Applying..." : "Apply"}
          </button>
          <button
            type="button"
            onClick={resetFilters}
            disabled={isPending}
            className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-surf hover:text-surf disabled:opacity-70"
          >
            Reset
          </button>
        </div>
      </form>
    </aside>
  );
}
