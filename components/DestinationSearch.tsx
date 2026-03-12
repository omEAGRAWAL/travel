"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export default function DestinationSearch() {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = destination.trim();
    const href = query ? `/packages?destination=${encodeURIComponent(query)}` : "/packages";

    startTransition(() => {
      router.push(href);
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel flex flex-col gap-3 p-3 sm:flex-row sm:items-center"
    >
      <input
        type="text"
        value={destination}
        onChange={(event) => setDestination(event.target.value)}
        placeholder="Search destination, for example Bali or Manali"
        className="min-h-14 flex-1 rounded-full border border-slate-200 bg-white px-5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-surf"
      />
      <button
        type="submit"
        disabled={isPending}
        className="min-h-14 rounded-full bg-ember px-6 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Searching..." : "Find trips"}
      </button>
    </form>
  );
}

