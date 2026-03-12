"use client";

import { type FormEvent, useEffect, useState } from "react";
import CloudinaryUploader from "@/components/CloudinaryUploader";
import PackageCard from "@/components/PackageCard";
import { formatPrice } from "@/lib/format";
import { FALLBACK_IMAGE_SRC, isAllowedImageSrc } from "@/lib/images";
import type {
  BookingRecord,
  TravelPackage,
  TravelPackageInput,
  TravelPackageSummary,
} from "@/lib/types";

type PlanEditorState = {
  id: string;
  name: string;
  pricePerPerson: string;
  description: string;
  perks: string;
  recommended: boolean;
};

type PackageEditorState = {
  title: string;
  slug: string;
  destination: string;
  duration: string;
  durationDays: string;
  heroImage: string;
  gallery: string;
  stayHotelName: string;
  stayImages: string;
  stayAmenities: string;
  food: string;
  itinerary: string;
  placesToVisit: string;
  featured: boolean;
  plans: PlanEditorState[];
};

type AdminDashboardProps = {
  initialPackages: TravelPackage[];
  initialBookings: BookingRecord[];
};

type FeedbackState = {
  tone: "idle" | "success" | "error";
  message: string;
};

type FieldGroupProps = {
  label: string;
  hint?: string;
  children: React.ReactNode;
};

function createEmptyPlan(): PlanEditorState {
  return {
    id: "",
    name: "",
    pricePerPerson: "",
    description: "",
    perks: "",
    recommended: false,
  };
}

function createEmptyEditorState(): PackageEditorState {
  return {
    title: "",
    slug: "",
    destination: "",
    duration: "",
    durationDays: "",
    heroImage: "",
    gallery: "",
    stayHotelName: "",
    stayImages: "",
    stayAmenities: "",
    food: "",
    itinerary: "Day 1 | Arrival | Check in and local exploration",
    placesToVisit: "Main Attraction | https://example.com/image.jpg",
    featured: false,
    plans: [
      {
        id: "classic",
        name: "Classic",
        pricePerPerson: "19999",
        description: "Standard setup for value-first travellers.",
        perks: "Hotel stay\nBreakfast\nTransfers",
        recommended: true,
      },
    ],
  };
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function mergeLineValues(currentValue: string, nextValues: string[]) {
  return [...splitLines(currentValue), ...nextValues].join("\n");
}

function assertImageSrc(value: string, fieldName: string) {
  if (!isAllowedImageSrc(value)) {
    throw new Error(`${fieldName} must be a Cloudinary URL or start with /`);
  }
}

function assertImageList(values: string[], fieldName: string) {
  for (const value of values) {
    assertImageSrc(value, fieldName);
  }
}

function requireValue(value: string, fieldName: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    throw new Error(`${fieldName} is required`);
  }

  return trimmedValue;
}

function requireList(values: string[], fieldName: string) {
  if (values.length === 0) {
    throw new Error(`${fieldName} must have at least one item`);
  }

  return values;
}

function sortPackages(items: TravelPackage[]) {
  return [...items].sort((left, right) => {
    if (left.featured !== right.featured) {
      return Number(right.featured) - Number(left.featured);
    }

    return left.price - right.price;
  });
}

function FieldGroup({ label, hint, children }: FieldGroupProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-900">{label}</span>
      {children}
      {hint ? <span className="mt-2 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

function createPreviewPackageSummary(state: PackageEditorState): TravelPackageSummary {
  const plans = state.plans
    .map((plan, index) => ({
      id: slugify(plan.id || plan.name || `plan-${index + 1}`) || `plan-${index + 1}`,
      name: plan.name.trim() || `Plan ${index + 1}`,
      pricePerPerson: Math.max(0, Number(plan.pricePerPerson) || 0),
      description: plan.description.trim() || "Package plan.",
      perks: splitLines(plan.perks),
      recommended: plan.recommended,
    }))
    .filter((plan) => plan.name);

  const validPrices = plans
    .map((plan) => plan.pricePerPerson)
    .filter((price) => Number.isFinite(price) && price > 0);

  return {
    id: 0,
    title: state.title.trim() || "Untitled Journey",
    slug: slugify(state.slug || state.title) || "preview-package",
    destination: state.destination.trim() || "Destination",
    price: validPrices.length > 0 ? Math.min(...validPrices) : 0,
    duration: state.duration.trim() || "Trip duration",
    heroImage: isAllowedImageSrc(state.heroImage) ? state.heroImage.trim() : FALLBACK_IMAGE_SRC,
    plans:
      plans.length > 0
        ? plans
        : [
            {
              id: "classic",
              name: "Classic",
              pricePerPerson: 0,
              description: "Package plan.",
              perks: [],
              recommended: true,
            },
          ],
  };
}

function travelPackageToEditorState(travelPackage: TravelPackage): PackageEditorState {
  return {
    title: travelPackage.title,
    slug: travelPackage.slug,
    destination: travelPackage.destination,
    duration: travelPackage.duration,
    durationDays: String(travelPackage.durationDays),
    heroImage: travelPackage.heroImage,
    gallery: travelPackage.gallery.join("\n"),
    stayHotelName: travelPackage.stay.hotelName,
    stayImages: travelPackage.stay.images.join("\n"),
    stayAmenities: travelPackage.stay.amenities.join("\n"),
    food: travelPackage.food.join("\n"),
    itinerary: travelPackage.itinerary
      .map((item) => `Day ${item.day} | ${item.title} | ${item.description}`)
      .join("\n"),
    placesToVisit: travelPackage.placesToVisit
      .map((place) => `${place.name} | ${place.image}`)
      .join("\n"),
    featured: travelPackage.featured,
    plans: travelPackage.plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      pricePerPerson: String(plan.pricePerPerson),
      description: plan.description,
      perks: plan.perks.join("\n"),
      recommended: plan.recommended,
    })),
  };
}

function editorStateToPayload(state: PackageEditorState): TravelPackageInput {
  const title = requireValue(state.title, "Title");
  const destination = requireValue(state.destination, "Destination");
  const duration = requireValue(state.duration, "Duration");
  const durationDays = Number(state.durationDays);
  const heroImage = requireValue(state.heroImage, "Hero image");
  const stayHotelName = requireValue(state.stayHotelName, "Stay name");
  const itinerary = splitLines(state.itinerary).map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    const dayMatch = parts[0]?.match(/\d+/);

    if (!dayMatch || !parts[1] || !parts[2]) {
      throw new Error(`Itinerary line ${index + 1} must be "Day X | Title | Description"`);
    }

    return {
      day: Number(dayMatch[0]),
      title: parts[1],
      description: parts.slice(2).join(" | "),
    };
  });

  const placesToVisit = splitLines(state.placesToVisit).map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    const name = parts[0];
    const image = parts.slice(1).join(" | ").trim() || heroImage;

    if (!name) {
      throw new Error(`Place line ${index + 1} must include a place name`);
    }

    return {
      name,
      image,
    };
  });

  const plans = state.plans.map((plan, index) => {
    const planName = plan.name.trim();
    const pricePerPerson = Number(plan.pricePerPerson);

    if (!planName) {
      throw new Error(`Plan ${index + 1} name is required`);
    }

    if (!Number.isFinite(pricePerPerson) || pricePerPerson <= 0) {
      throw new Error(`Plan ${index + 1} price must be greater than 0`);
    }

    const perks = splitLines(plan.perks);

    if (perks.length === 0) {
      throw new Error(`Plan ${index + 1} perks cannot be empty`);
    }

    return {
      id: slugify(plan.id || planName),
      name: planName,
      pricePerPerson,
      description: plan.description.trim(),
      perks,
      recommended: plan.recommended,
    };
  });

  if (!Number.isInteger(durationDays) || durationDays <= 0) {
    throw new Error("Duration days must be a whole number greater than 0");
  }

  const gallery = requireList(splitLines(state.gallery), "Gallery images");
  const stayImages = requireList(splitLines(state.stayImages), "Stay images");
  const stayAmenities = requireList(splitLines(state.stayAmenities), "Stay amenities");
  const food = requireList(splitLines(state.food), "Meals");
  const price = Math.min(...plans.map((plan) => plan.pricePerPerson));

  assertImageSrc(heroImage, "Hero image");
  assertImageList(gallery, "Gallery images");
  assertImageList(stayImages, "Stay images");
  for (const place of placesToVisit) {
    assertImageSrc(place.image, `Place image for ${place.name}`);
  }

  return {
    title,
    slug: slugify(state.slug || title),
    destination,
    price,
    duration,
    durationDays,
    heroImage,
    gallery,
    itinerary,
    stay: {
      hotelName: stayHotelName,
      images: stayImages,
      amenities: stayAmenities,
    },
    food,
    placesToVisit,
    plans,
    featured: state.featured,
  };
}

function formatDateLabel(value: string) {
  try {
    const normalizedValue = value.includes("T") ? value : value.replace(" ", "T");

    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(`${normalizedValue}Z`));
  } catch {
    return value;
  }
}

export default function AdminDashboard({
  initialPackages,
  initialBookings,
}: AdminDashboardProps) {
  const [packages, setPackages] = useState(initialPackages);
  const [bookings, setBookings] = useState(initialBookings);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formState, setFormState] = useState<PackageEditorState>(createEmptyEditorState);
  const [feedback, setFeedback] = useState<FeedbackState>({ tone: "idle", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshingBookings, setIsRefreshingBookings] = useState(false);

  useEffect(() => {
    setPackages(initialPackages);
    setBookings(initialBookings);
  }, [initialBookings, initialPackages]);

  const totalPlans = packages.reduce((count, travelPackage) => count + travelPackage.plans.length, 0);
  const previewPackage = createPreviewPackageSummary(formState);
  const previewAmenities = splitLines(formState.stayAmenities).slice(0, 3);
  const previewPlaces = splitLines(formState.placesToVisit).slice(0, 3);
  const previewRecommendedPlan =
    previewPackage.plans.find((plan) => plan.recommended) ?? previewPackage.plans[0];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback({ tone: "idle", message: "" });

    try {
      const payload = editorStateToPayload(formState);
      const endpoint = editingId ? `/api/admin/packages/${editingId}` : "/api/admin/packages";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { data?: TravelPackage; error?: string };

      if (!response.ok || !data.data) {
        throw new Error(data.error ?? "Unable to save package");
      }

      const nextPackages = editingId
        ? packages.map((travelPackage) =>
            travelPackage.id === editingId ? data.data! : travelPackage,
          )
        : [data.data, ...packages];

      setPackages(sortPackages(nextPackages));
      setEditingId(data.data.id);
      setFormState(travelPackageToEditorState(data.data));
      setFeedback({
        tone: "success",
        message: editingId ? "Package updated successfully." : "Package created successfully.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to save package",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(packageId: number) {
    const existingPackage = packages.find((travelPackage) => travelPackage.id === packageId);

    if (!existingPackage) {
      return;
    }

    const confirmed = window.confirm(`Delete ${existingPackage.title}?`);

    if (!confirmed) {
      return;
    }

    setIsSubmitting(true);
    setFeedback({ tone: "idle", message: "" });

    try {
      const response = await fetch(`/api/admin/packages/${packageId}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to delete package");
      }

      setPackages((current) => current.filter((travelPackage) => travelPackage.id !== packageId));
      setBookings((current) => current.filter((booking) => booking.packageId !== packageId));

      if (editingId === packageId) {
        setEditingId(null);
        setFormState(createEmptyEditorState());
      }

      setFeedback({ tone: "success", message: "Package deleted." });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to delete package",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function beginCreate() {
    setEditingId(null);
    setFormState(createEmptyEditorState());
    setFeedback({ tone: "idle", message: "" });
  }

  function beginEdit(travelPackage: TravelPackage) {
    setEditingId(travelPackage.id);
    setFormState(travelPackageToEditorState(travelPackage));
    setFeedback({ tone: "idle", message: "" });
  }

  function updateFormField<K extends keyof PackageEditorState>(field: K, value: PackageEditorState[K]) {
    setFormState((current) => ({ ...current, [field]: value }));
  }

  function updatePlan(index: number, field: keyof PlanEditorState, value: string | boolean) {
    setFormState((current) => ({
      ...current,
      plans: current.plans.map((plan, planIndex) => {
        if (planIndex !== index) {
          return field === "recommended" && value ? { ...plan, recommended: false } : plan;
        }

        if (field === "recommended") {
          return {
            ...plan,
            recommended: Boolean(value),
          };
        }

        return {
          ...plan,
          [field]: value,
        };
      }),
    }));
  }

  function addPlan() {
    setFormState((current) => ({
      ...current,
      plans: [
        ...current.plans,
        {
          ...createEmptyPlan(),
          recommended: current.plans.length === 0,
        },
      ],
    }));
  }

  function removePlan(index: number) {
    setFormState((current) => {
      if (current.plans.length === 1) {
        return current;
      }

      const nextPlans = current.plans.filter((_, planIndex) => planIndex !== index);

      if (!nextPlans.some((plan) => plan.recommended)) {
        nextPlans[0].recommended = true;
      }

      return {
        ...current,
        plans: nextPlans,
      };
    });
  }

  function setHeroImage(urls: string[]) {
    const [firstUrl] = urls;

    if (!firstUrl) {
      return;
    }

    updateFormField("heroImage", firstUrl);
  }

  function appendGalleryImages(urls: string[]) {
    updateFormField("gallery", mergeLineValues(formState.gallery, urls));
  }

  function appendStayImages(urls: string[]) {
    updateFormField("stayImages", mergeLineValues(formState.stayImages, urls));
  }

  async function refreshBookings() {
    setIsRefreshingBookings(true);

    try {
      const response = await fetch("/api/bookings");
      const data = (await response.json()) as { data?: BookingRecord[]; error?: string };

      if (!response.ok || !data.data) {
        throw new Error(data.error ?? "Unable to refresh bookings");
      }

      setBookings(data.data);
      setFeedback({ tone: "success", message: "Booking inbox refreshed." });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to refresh bookings",
      });
    } finally {
      setIsRefreshingBookings(false);
    }
  }

  return (
    <div className="space-y-10">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-surf">Packages</p>
          <p className="mt-3 font-serif text-4xl text-slate-900">{packages.length}</p>
          <p className="mt-2 text-sm text-slate-500">Live travel packages in the catalogue</p>
        </div>
        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-surf">Plans</p>
          <p className="mt-3 font-serif text-4xl text-slate-900">{totalPlans}</p>
          <p className="mt-2 text-sm text-slate-500">Tiered options across all packages</p>
        </div>
        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-surf">Bookings</p>
          <p className="mt-3 font-serif text-4xl text-slate-900">{bookings.length}</p>
          <p className="mt-2 text-sm text-slate-500">Requests captured from the booking form</p>
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-surf">Manage packages</p>
              <h2 className="mt-2 font-serif text-3xl text-slate-900">Catalog</h2>
            </div>
            <button
              type="button"
              onClick={beginCreate}
              className="rounded-full bg-tide px-4 py-2 text-sm font-semibold text-white transition hover:bg-surf"
            >
              New package
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {packages.length > 0 ? packages.map((travelPackage) => {
              const bookingCount = bookings.filter(
                (booking) => booking.packageId === travelPackage.id,
              ).length;

              return (
                <article
                  key={travelPackage.id}
                  className={`rounded-[24px] border p-5 transition ${
                    editingId === travelPackage.id
                      ? "border-surf bg-teal-50/70"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                        {travelPackage.destination}
                      </p>
                      <h3 className="mt-2 font-semibold text-slate-900">{travelPackage.title}</h3>
                    </div>
                    {travelPackage.featured ? (
                      <span className="rounded-full bg-ember px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                        Featured
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-sm text-slate-600">
                    <div className="rounded-2xl bg-slate-50 px-3 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">From</p>
                      <p className="mt-2 font-semibold text-slate-900">
                        {formatPrice(travelPackage.price)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-3 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Plans</p>
                      <p className="mt-2 font-semibold text-slate-900">
                        {travelPackage.plans.length}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-3 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Bookings</p>
                      <p className="mt-2 font-semibold text-slate-900">{bookingCount}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() => beginEdit(travelPackage)}
                      className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-surf hover:text-surf"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(travelPackage.id)}
                      disabled={isSubmitting}
                      className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            }) : (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">
                No packages yet. Create the first package from the editor on the right.
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-surf">Package editor</p>
              <h2 className="mt-2 font-serif text-3xl text-slate-900">
                {editingId ? "Update package" : "Create package"}
              </h2>
            </div>
            {editingId ? (
              <button
                type="button"
                onClick={beginCreate}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-surf hover:text-surf"
              >
                Create another
              </button>
            ) : null}
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
          <form onSubmit={handleSubmit} className="space-y-8">
            <section className="grid gap-4 md:grid-cols-2">
              <FieldGroup label="Package title">
                <input
                  value={formState.title}
                  onChange={(event) => updateFormField("title", event.target.value)}
                  placeholder="Package title"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </FieldGroup>
              <FieldGroup
                label="Slug"
                hint={`Route preview: /packages/${slugify(formState.slug || formState.title || "package-name")}`}
              >
                <input
                  value={formState.slug}
                  onChange={(event) => updateFormField("slug", event.target.value)}
                  placeholder="Slug"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </FieldGroup>
              <FieldGroup label="Destination">
                <input
                  value={formState.destination}
                  onChange={(event) => updateFormField("destination", event.target.value)}
                  placeholder="Destination"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </FieldGroup>
              <FieldGroup label="Duration">
                <input
                  value={formState.duration}
                  onChange={(event) => updateFormField("duration", event.target.value)}
                  placeholder="5 Days / 4 Nights"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </FieldGroup>
              <FieldGroup label="Duration days">
                <input
                  type="number"
                  min={1}
                  value={formState.durationDays}
                  onChange={(event) => updateFormField("durationDays", event.target.value)}
                  placeholder="Duration days"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </FieldGroup>
              <FieldGroup label="Listing status">
                <span className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={formState.featured}
                    onChange={(event) => updateFormField("featured", event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-surf focus:ring-surf"
                  />
                  Mark as featured
                </span>
              </FieldGroup>
              <FieldGroup label="Hero image URL" hint="Use a Cloudinary URL or a local `/image-path`.">
                <input
                  value={formState.heroImage}
                  onChange={(event) => updateFormField("heroImage", event.target.value)}
                  placeholder="Hero image URL"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </FieldGroup>
              <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Quick summary</p>
                <div className="mt-4 grid gap-3 text-sm text-slate-600">
                  <div className="rounded-2xl bg-white px-4 py-3">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Plans</span>
                    <p className="mt-2 font-semibold text-slate-900">{formState.plans.length}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Starting at</span>
                    <p className="mt-2 font-semibold text-slate-900">
                      {formState.plans.some((plan) => Number(plan.pricePerPerson) > 0)
                        ? formatPrice(
                            Math.min(
                              ...formState.plans
                                .map((plan) => Number(plan.pricePerPerson))
                                .filter((price) => Number.isFinite(price) && price > 0),
                            ),
                          )
                        : "Add a plan price"}
                    </p>
                  </div>
                </div>
              </div>
              <div className="md:col-span-2">
                <CloudinaryUploader
                  buttonLabel="Upload hero image"
                  helperText="Uploads one image to Cloudinary and fills the hero image field."
                  onUploaded={setHeroImage}
                />
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-900">
                    Gallery image URLs
                  </span>
                  <textarea
                    rows={5}
                    value={formState.gallery}
                    onChange={(event) => updateFormField("gallery", event.target.value)}
                    placeholder="One URL per line"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                  />
                </label>
                <CloudinaryUploader
                  buttonLabel="Upload gallery images"
                  helperText="Uploads one or more images and appends the Cloudinary URLs below."
                  multiple
                  onUploaded={appendGalleryImages}
                />
              </div>
              <div className="space-y-3">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-900">
                    Stay image URLs
                  </span>
                  <textarea
                    rows={5}
                    value={formState.stayImages}
                    onChange={(event) => updateFormField("stayImages", event.target.value)}
                    placeholder="One URL per line"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                  />
                </label>
                <CloudinaryUploader
                  buttonLabel="Upload stay images"
                  helperText="Uploads one or more stay images and appends them to the stay gallery."
                  multiple
                  onUploaded={appendStayImages}
                />
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-3">
              <FieldGroup label="Hotel or stay name">
                <input
                  value={formState.stayHotelName}
                  onChange={(event) => updateFormField("stayHotelName", event.target.value)}
                  placeholder="Hotel or stay name"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </FieldGroup>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-900">
                  Stay amenities
                </span>
                <textarea
                  rows={5}
                  value={formState.stayAmenities}
                  onChange={(event) => updateFormField("stayAmenities", event.target.value)}
                  placeholder="One amenity per line"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-900">Meals</span>
                <textarea
                  rows={5}
                  value={formState.food}
                  onChange={(event) => updateFormField("food", event.target.value)}
                  placeholder="One meal inclusion per line"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-900">
                  Places to visit
                </span>
                <textarea
                  rows={5}
                  value={formState.placesToVisit}
                  onChange={(event) => updateFormField("placesToVisit", event.target.value)}
                  placeholder="Name or Name | Image URL"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
                <span className="mt-2 block text-xs text-slate-500">
                  If you skip the image URL, the hero image will be used.
                </span>
              </label>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-900">Itinerary</span>
                <textarea
                  rows={7}
                  value={formState.itinerary}
                  onChange={(event) => updateFormField("itinerary", event.target.value)}
                  placeholder='Day 1 | Arrival | Check in and local exploration'
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                />
              </label>
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-7 text-slate-600">
                <p className="font-semibold text-slate-900">Formatting guide</p>
                <p className="mt-3">Use one line per item in every textarea field.</p>
                <p>Itinerary format: `Day 2 | Sightseeing | Full sentence description`</p>
                <p>Places format: `Solang Valley` or `Solang Valley | https://...`</p>
                <p>Slug will auto-generate from the title if you leave it blank.</p>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-surf">Plan tiers</p>
                  <h3 className="mt-2 font-serif text-2xl text-slate-900">Create pricing options</h3>
                </div>
                <button
                  type="button"
                  onClick={addPlan}
                  className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-surf hover:text-surf"
                >
                  Add plan
                </button>
              </div>

              <div className="space-y-4">
                {formState.plans.map((plan, index) => (
                  <div key={`${plan.id}-${index}`} className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                      <input
                        value={plan.name}
                        onChange={(event) => updatePlan(index, "name", event.target.value)}
                        placeholder="Plan name"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                      />
                      <input
                        value={plan.id}
                        onChange={(event) => updatePlan(index, "id", event.target.value)}
                        placeholder="Plan id"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                      />
                      <input
                        type="number"
                        min={1}
                        value={plan.pricePerPerson}
                        onChange={(event) => updatePlan(index, "pricePerPerson", event.target.value)}
                        placeholder="Price per person"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                      />
                      <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={plan.recommended}
                          onChange={(event) => updatePlan(index, "recommended", event.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-surf focus:ring-surf"
                        />
                        Recommended plan
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      value={plan.description}
                      onChange={(event) => updatePlan(index, "description", event.target.value)}
                      placeholder="Short description"
                      className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                    />
                    <textarea
                      rows={4}
                      value={plan.perks}
                      onChange={(event) => updatePlan(index, "perks", event.target.value)}
                      placeholder="One perk per line"
                      className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-surf"
                    />
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removePlan(index)}
                        disabled={formState.plans.length === 1}
                        className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Remove plan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-4">
              {feedback.message ? (
                <p
                  className={`text-sm ${
                    feedback.tone === "success"
                      ? "text-palm"
                      : feedback.tone === "error"
                        ? "text-red-600"
                        : "text-slate-500"
                  }`}
                >
                  {feedback.message}
                </p>
              ) : (
                <span className="text-sm text-slate-500">
                  Saves directly to the Neon-backed catalogue.
                </span>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-full bg-ember px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Saving..." : editingId ? "Update package" : "Create package"}
              </button>
            </div>
          </form>

          <aside className="hidden xl:block">
            <div className="sticky top-28 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-surf">Live preview</p>
                  <h3 className="mt-2 font-serif text-2xl text-slate-900">Mobile view</h3>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  390px
                </span>
              </div>

              <div className="mx-auto w-[300px] rounded-[38px] bg-slate-950 p-3 shadow-[0_24px_70px_rgba(15,23,42,0.35)]">
                <div className="overflow-hidden rounded-[30px] bg-[#f7f2e9]">
                  <div className="flex items-center justify-between bg-slate-950 px-5 py-3 text-[11px] font-semibold text-white">
                    <span>9:41</span>
                    <span>Preview</span>
                    <span>5G</span>
                  </div>

                  <div className="max-h-[640px] overflow-y-auto px-3 py-3">
                    <PackageCard
                      travelPackage={previewPackage}
                      index={0}
                      href={null}
                      ctaLabel="Preview"
                      interactive={false}
                      compact
                    />

                    <div className="mt-3 space-y-3">
                      <div className="rounded-[24px] border border-white/70 bg-white/90 p-4 shadow-card">
                        <p className="text-[11px] uppercase tracking-[0.25em] text-surf">
                          Snapshot
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-slate-600">
                          <div className="rounded-2xl bg-slate-50 px-3 py-3">
                            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                              Stay
                            </p>
                            <p className="mt-2 font-semibold text-slate-900">
                              {formState.stayHotelName.trim() || "Hotel name"}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-slate-50 px-3 py-3">
                            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                              Top plan
                            </p>
                            <p className="mt-2 font-semibold text-slate-900">
                              {previewRecommendedPlan?.name ?? "Plan"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[24px] border border-white/70 bg-white/90 p-4 shadow-card">
                        <p className="text-[11px] uppercase tracking-[0.25em] text-surf">
                          Highlights
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {previewPlaces.length > 0 ? (
                            previewPlaces.map((line) => (
                              <span
                                key={line}
                                className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                              >
                                {line.split("|")[0]?.trim() || line}
                              </span>
                            ))
                          ) : (
                            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-500">
                              Add places to visit
                            </span>
                          )}
                        </div>
                        <div className="mt-4 space-y-2">
                          {previewAmenities.length > 0 ? (
                            previewAmenities.map((amenity) => (
                              <div
                                key={amenity}
                                className="rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-600"
                              >
                                {amenity}
                              </div>
                            ))
                          ) : (
                            <div className="rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-500">
                              Add stay amenities
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
          </div>
        </div>
      </section>

      <section className="glass-panel p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-surf">Recent bookings</p>
            <h2 className="mt-2 font-serif text-3xl text-slate-900">Booking inbox</h2>
          </div>
          <button
            type="button"
            onClick={refreshBookings}
            disabled={isRefreshingBookings}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-surf hover:text-surf disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isRefreshingBookings ? "Refreshing..." : "Refresh inbox"}
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Package</th>
                <th className="pb-3 font-medium">Plan</th>
                <th className="pb-3 font-medium">Travellers</th>
                <th className="pb-3 font-medium">Start date</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Received</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? (
                bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-slate-100 align-top">
                    <td className="py-4">
                      <p className="font-semibold text-slate-900">{booking.name}</p>
                      <p className="text-slate-500">{booking.phone}</p>
                      <p className="text-slate-500">{booking.email}</p>
                    </td>
                    <td className="py-4 text-slate-700">{booking.packageTitle}</td>
                    <td className="py-4 text-slate-700">{booking.planName}</td>
                    <td className="py-4 text-slate-700">{booking.travelers}</td>
                    <td className="py-4 text-slate-700">{booking.startDate}</td>
                    <td className="py-4 font-semibold text-slate-900">
                      {formatPrice(booking.totalPrice)}
                    </td>
                    <td className="py-4 text-slate-500">{formatDateLabel(booking.createdAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
