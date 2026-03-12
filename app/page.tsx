import Image from "next/image";
import Link from "next/link";
import DestinationSearch from "@/components/DestinationSearch";
import PackageCard from "@/components/PackageCard";
import SectionReveal from "@/components/SectionReveal";
import { getFeaturedPackages } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredPackages = await getFeaturedPackages(4);

  return (
    <main className="pb-24">
      <section className="relative min-h-[88vh] overflow-hidden">
        <Image
          src="https://res.cloudinary.com/demo/image/upload/samples/landscapes/nature-mountains"
          alt="Mountain landscape"
          fill
          priority
          className="object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="page-shell relative flex min-h-[88vh] items-center py-16">
          <SectionReveal className="max-w-3xl text-white">
            <p className="text-sm uppercase tracking-[0.45em] text-orange-200">Atlas Trails</p>
            <h1 className="mt-6 font-serif text-5xl leading-tight sm:text-7xl">
              Curated journeys that feel effortless from takeoff to touchdown.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
              Browse handpicked escapes, compare destinations, and send booking enquiries from a
              single streamlined MVP.
            </p>
            <div className="mt-10 max-w-2xl">
              <DestinationSearch />
            </div>
            <div className="mt-8 flex flex-wrap gap-4 text-sm text-slate-200">
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
                Cloudinary-hosted imagery
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
                Plan-based booking engine
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
                Admin package dashboard
              </span>
            </div>
          </SectionReveal>
        </div>
      </section>

      <section className="page-shell mt-[-80px]">
        <SectionReveal className="glass-panel grid gap-8 p-8 sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-surf">Fast MVP</p>
            <h2 className="mt-3 font-serif text-3xl text-slate-900">Minimal stack, clear flow.</h2>
          </div>
          <div className="text-sm leading-7 text-slate-600">
            Destination browsing, rich package detail pages, plan-based pricing, and booking
            capture are covered without a separate backend service.
          </div>
          <div className="text-sm leading-7 text-slate-600">
            Seeded packages make the app usable immediately, and the included admin dashboard lets
            operators create packages and pricing tiers directly in the app.
          </div>
        </SectionReveal>
      </section>

      <section className="page-shell mt-24">
        <SectionReveal className="flex items-end justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-surf">Featured packages</p>
            <h2 className="section-title mt-3">Trips built for quick discovery.</h2>
            <p className="section-copy mt-4">
              Start with the highlighted itineraries below or open the full catalogue to filter by
              destination, duration, and price.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-surf hover:text-surf"
          >
            View all packages
          </Link>
        </SectionReveal>

        <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
          {featuredPackages.map((travelPackage, index) => (
            <PackageCard key={travelPackage.id} travelPackage={travelPackage} index={index} />
          ))}
        </div>
      </section>
    </main>
  );
}
