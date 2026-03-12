import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell flex min-h-screen items-center justify-center py-24">
      <div className="glass-panel max-w-xl p-10 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-surf">Trip not found</p>
        <h1 className="mt-4 font-serif text-4xl text-slate-900">This route is off the map.</h1>
        <p className="mt-4 text-slate-600">
          The package you requested is unavailable or the slug is incorrect.
        </p>
        <Link
          href="/packages"
          className="mt-8 inline-flex rounded-full bg-tide px-6 py-3 text-sm font-semibold text-white transition hover:bg-surf"
        >
          Browse packages
        </Link>
      </div>
    </main>
  );
}

