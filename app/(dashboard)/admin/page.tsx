import AdminDashboard from "@/components/AdminDashboard";
import SectionReveal from "@/components/SectionReveal";
import { getAllBookings, getAllPackages } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [packages, bookings] = await Promise.all([getAllPackages(), getAllBookings()]);

  return (
    <main className="page-shell py-16">
      <SectionReveal>
        <p className="text-sm uppercase tracking-[0.35em] text-surf">Admin dashboard</p>
        <h1 className="section-title mt-3">Create plans, manage packages, review bookings.</h1>
        <p className="section-copy mt-4">
          Use this screen to maintain package content, add tiered pricing plans, and monitor
          booking requests submitted from the public site.
        </p>
      </SectionReveal>

      <div className="mt-10">
        <AdminDashboard initialPackages={packages} initialBookings={bookings} />
      </div>
    </main>
  );
}
