import PackageCard from "@/components/PackageCard";
import PackageFilters from "@/components/PackageFilters";
import SectionReveal from "@/components/SectionReveal";
import { getAllPackages, getPackageFilterOptions } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PackagesPageProps = {
  searchParams: Promise<{
    destination?: string;
    duration?: string;
    maxPrice?: string;
  }>;
};

export default async function PackagesPage({ searchParams }: PackagesPageProps) {
  const filters = await searchParams;
  const [packages, filterOptions] = await Promise.all([
    getAllPackages({
      destination: filters.destination,
      duration: filters.duration,
      maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
    }),
    getPackageFilterOptions(),
  ]);

  return (
    <main className="page-shell py-16">
      <SectionReveal>
        <p className="text-sm uppercase tracking-[0.35em] text-surf">Travel catalogue</p>
        <h1 className="section-title mt-3">Browse every package in the MVP.</h1>
        <p className="section-copy mt-4">
          Filter by destination, duration, and budget to narrow the catalogue before opening a full
          itinerary.
        </p>
      </SectionReveal>

      <div className="mt-10 grid gap-8 xl:grid-cols-[300px_minmax(0,1fr)]">
        <PackageFilters initialFilters={filters} options={filterOptions} />

        <section>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              {packages.length} {packages.length === 1 ? "package" : "packages"} found
            </p>
          </div>

          {packages.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {packages.map((travelPackage, index) => (
                <PackageCard key={travelPackage.id} travelPackage={travelPackage} index={index} />
              ))}
            </div>
          ) : (
            <div className="glass-panel p-10 text-center text-slate-600">
              No packages match the current filters. Adjust the criteria and try again.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

