import Image from "next/image";
import { notFound } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import ItineraryTimeline from "@/components/ItineraryTimeline";
import PackageGallery from "@/components/PackageGallery";
import SectionReveal from "@/components/SectionReveal";
import { formatPrice } from "@/lib/format";
import { getPackageBySlug } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PackageDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PackageDetailPage({ params }: PackageDetailPageProps) {
  const { slug } = await params;
  const travelPackage = await getPackageBySlug(slug);

  if (!travelPackage) {
    notFound();
  }

  return (
    <main className="pb-20">
      <section className="relative min-h-[75vh] overflow-hidden">
        <Image
          src={travelPackage.heroImage}
          alt={travelPackage.title}
          fill
          priority
          className="object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="page-shell relative flex min-h-[75vh] items-end py-16">
          <SectionReveal className="max-w-3xl text-white">
            <p className="text-sm uppercase tracking-[0.4em] text-orange-200">
              {travelPackage.destination}
            </p>
            <h1 className="mt-5 font-serif text-5xl sm:text-7xl">{travelPackage.title}</h1>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-100">
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
                {travelPackage.duration}
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
                Starts from {formatPrice(travelPackage.price)}
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
                {travelPackage.plans.length} plan options
              </span>
            </div>
          </SectionReveal>
        </div>
      </section>

      <div className="page-shell mt-16 grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-8">
          <SectionReveal className="glass-panel p-6 sm:p-8">
            <p className="text-sm uppercase tracking-[0.35em] text-surf">Gallery</p>
            <h2 className="mt-3 font-serif text-3xl text-slate-900">Preview the journey.</h2>
            <div className="mt-8">
              <PackageGallery images={travelPackage.gallery} title={travelPackage.title} />
            </div>
          </SectionReveal>

          <SectionReveal className="glass-panel p-6 sm:p-8">
            <p className="text-sm uppercase tracking-[0.35em] text-surf">Itinerary</p>
            <h2 className="mt-3 font-serif text-3xl text-slate-900">Day-by-day plan.</h2>
            <div className="mt-8">
              <ItineraryTimeline itinerary={travelPackage.itinerary} />
            </div>
          </SectionReveal>

          <SectionReveal className="glass-panel p-6 sm:p-8">
            <p className="text-sm uppercase tracking-[0.35em] text-surf">Stay</p>
            <div className="mt-3 flex flex-col gap-6 lg:flex-row">
              <div className="lg:w-2/5">
                <h2 className="font-serif text-3xl text-slate-900">
                  {travelPackage.stay.hotelName}
                </h2>
                <ul className="mt-6 space-y-3 text-sm text-slate-600">
                  {travelPackage.stay.amenities.map((amenity) => (
                    <li key={amenity} className="rounded-2xl bg-slate-50 px-4 py-3">
                      {amenity}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:w-3/5">
                {travelPackage.stay.images.map((image, index) => (
                  <div key={image} className="relative aspect-[4/3] overflow-hidden rounded-[24px]">
                    <Image
                      src={image}
                      alt={`${travelPackage.stay.hotelName} ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </SectionReveal>

          <SectionReveal className="grid gap-8 lg:grid-cols-2">
            <div className="glass-panel p-6 sm:p-8">
              <p className="text-sm uppercase tracking-[0.35em] text-surf">Food</p>
              <h2 className="mt-3 font-serif text-3xl text-slate-900">Meals included.</h2>
              <ul className="mt-6 space-y-3 text-sm text-slate-600">
                {travelPackage.food.map((meal) => (
                  <li key={meal} className="rounded-2xl bg-slate-50 px-4 py-3">
                    {meal}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel p-6 sm:p-8">
              <p className="text-sm uppercase tracking-[0.35em] text-surf">Book now</p>
              <h2 className="mt-3 font-serif text-3xl text-slate-900">Choose a plan and date.</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Compare available package plans, enter the number of travellers, and submit a
                dated booking request directly into the SQLite-backed admin dashboard.
              </p>
              <div className="mt-6">
                <BookingForm
                  packageId={travelPackage.id}
                  packageTitle={travelPackage.title}
                  plans={travelPackage.plans}
                />
              </div>
            </div>
          </SectionReveal>

          <SectionReveal className="glass-panel p-6 sm:p-8">
            <p className="text-sm uppercase tracking-[0.35em] text-surf">Places to visit</p>
            <h2 className="mt-3 font-serif text-3xl text-slate-900">Highlights on this route.</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {travelPackage.placesToVisit.map((place) => (
                <div key={place.name} className="overflow-hidden rounded-[24px] bg-slate-50">
                  <div className="relative aspect-[4/3]">
                    <Image src={place.image} alt={place.name} fill className="object-cover" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-slate-900">{place.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          </SectionReveal>
        </div>

        <SectionReveal className="glass-panel h-fit p-6 sm:p-8">
          <p className="text-sm uppercase tracking-[0.35em] text-surf">Trip snapshot</p>
          <h2 className="mt-3 font-serif text-3xl text-slate-900">{travelPackage.destination}</h2>
          <div className="mt-6 space-y-4 text-sm text-slate-600">
            <div className="rounded-2xl bg-slate-50 px-4 py-4">
              <span className="block text-xs uppercase tracking-[0.3em] text-slate-400">Price</span>
              <span className="mt-2 block text-lg font-semibold text-slate-900">
                {formatPrice(travelPackage.price)}
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 px-4 py-4">
              <span className="block text-xs uppercase tracking-[0.3em] text-slate-400">Top plan</span>
              <span className="mt-2 block text-lg font-semibold text-slate-900">
                {travelPackage.plans.find((plan) => plan.recommended)?.name ?? travelPackage.plans[0]?.name}
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 px-4 py-4">
              <span className="block text-xs uppercase tracking-[0.3em] text-slate-400">
                Duration
              </span>
              <span className="mt-2 block text-lg font-semibold text-slate-900">
                {travelPackage.duration}
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 px-4 py-4">
              <span className="block text-xs uppercase tracking-[0.3em] text-slate-400">
                Stay
              </span>
              <span className="mt-2 block text-lg font-semibold text-slate-900">
                {travelPackage.stay.hotelName}
              </span>
            </div>
          </div>
        </SectionReveal>
      </div>
    </main>
  );
}
