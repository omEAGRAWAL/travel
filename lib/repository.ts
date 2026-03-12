import { getDb } from "./db";
import { samplePackages } from "./sample-data";
import type {
  BookingInput,
  BookingRecord,
  PackageFilterOptions,
  PackageFilters,
  PackagePlan,
  TravelPackage,
  TravelPackageInput,
} from "./types";

type PackageRow = {
  id: number;
  title: string;
  slug: string;
  destination: string;
  price: number;
  duration: string;
  durationDays: number;
  heroImage: string;
  gallery: string;
  itinerary: string;
  stayHotelName: string;
  stayImages: string;
  stayAmenities: string;
  food: string;
  placesToVisit: string;
  plans: string;
  featured: number;
};

type BookingRow = {
  id: number;
  name: string;
  phone: string;
  email: string;
  travelers: number;
  startDate: string;
  planId: string;
  planName: string;
  totalPrice: number;
  notes: string;
  packageId: number;
  packageTitle: string;
  packageSlug: string;
  createdAt: string;
};

function parseJson<T>(value: string): T {
  return JSON.parse(value) as T;
}

function normalizePlanId(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizePlans(plans: PackagePlan[], fallbackPrice: number): PackagePlan[] {
  const cleanedPlans = plans
    .map((plan, index) => {
      const name = plan.name.trim();
      const planId = normalizePlanId(plan.id || name || `plan-${index + 1}`);

      return {
        id: planId || `plan-${index + 1}`,
        name: name || `Plan ${index + 1}`,
        pricePerPerson: Number(plan.pricePerPerson) || fallbackPrice,
        description: plan.description.trim(),
        perks: plan.perks.map((perk) => perk.trim()).filter(Boolean),
        recommended: Boolean(plan.recommended),
      };
    })
    .filter((plan) => plan.name);

  if (cleanedPlans.length === 0) {
    return [
      {
        id: "classic",
        name: "Classic",
        pricePerPerson: fallbackPrice,
        description: "Standard package plan.",
        perks: ["Hotel stay", "Sightseeing support"],
        recommended: true,
      },
    ];
  }

  if (!cleanedPlans.some((plan) => plan.recommended)) {
    cleanedPlans[0].recommended = true;
  }

  return cleanedPlans;
}

function getStartingPrice(plans: PackagePlan[], fallbackPrice = 0) {
  const prices = plans.map((plan) => plan.pricePerPerson).filter((price) => price > 0);
  return prices.length > 0 ? Math.min(...prices) : fallbackPrice;
}

function mapPackage(row: PackageRow): TravelPackage {
  const parsedPlans = row.plans ? parseJson<PackagePlan[]>(row.plans) : [];
  const plans = normalizePlans(parsedPlans, row.price).sort(
    (left, right) => left.pricePerPerson - right.pricePerPerson,
  );

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    destination: row.destination,
    price: getStartingPrice(plans, row.price),
    duration: row.duration,
    durationDays: row.durationDays,
    heroImage: row.heroImage,
    gallery: parseJson<string[]>(row.gallery),
    itinerary: parseJson<TravelPackage["itinerary"]>(row.itinerary),
    stay: {
      hotelName: row.stayHotelName,
      images: parseJson<string[]>(row.stayImages),
      amenities: parseJson<string[]>(row.stayAmenities),
    },
    food: parseJson<string[]>(row.food),
    placesToVisit: parseJson<TravelPackage["placesToVisit"]>(row.placesToVisit),
    plans,
    featured: Boolean(row.featured),
  };
}

function mapBooking(row: BookingRow): BookingRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    travelers: row.travelers,
    startDate: row.startDate,
    planId: row.planId,
    planName: row.planName,
    totalPrice: row.totalPrice,
    notes: row.notes ?? "",
    packageId: row.packageId,
    packageTitle: row.packageTitle,
    packageSlug: row.packageSlug,
    createdAt: row.createdAt,
  };
}

function ensureSeedData() {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) as count FROM packages").get() as { count: number };

  if (row.count === 0) {
    seedPackages(samplePackages, { reset: false });
  }
}

function serializePackage(travelPackage: TravelPackageInput) {
  const plans = normalizePlans(travelPackage.plans, travelPackage.price).sort(
    (left, right) => left.pricePerPerson - right.pricePerPerson,
  );
  const price = getStartingPrice(plans, travelPackage.price);

  return {
    title: travelPackage.title.trim(),
    slug: travelPackage.slug.trim(),
    destination: travelPackage.destination.trim(),
    price,
    duration: travelPackage.duration.trim(),
    durationDays: travelPackage.durationDays,
    heroImage: travelPackage.heroImage.trim(),
    gallery: JSON.stringify(travelPackage.gallery),
    itinerary: JSON.stringify(travelPackage.itinerary),
    stayHotelName: travelPackage.stay.hotelName.trim(),
    stayImages: JSON.stringify(travelPackage.stay.images),
    stayAmenities: JSON.stringify(travelPackage.stay.amenities),
    food: JSON.stringify(travelPackage.food),
    placesToVisit: JSON.stringify(travelPackage.placesToVisit),
    plans: JSON.stringify(plans),
    featured: travelPackage.featured ? 1 : 0,
  };
}

export function seedPackages(
  packages: TravelPackageInput[],
  options: { reset?: boolean } = {},
) {
  const db = getDb();

  if (options.reset) {
    db.exec("DELETE FROM bookings; DELETE FROM leads; DELETE FROM packages;");
  }

  const insert = db.prepare(`
    INSERT INTO packages (
      title,
      slug,
      destination,
      price,
      duration,
      durationDays,
      heroImage,
      gallery,
      itinerary,
      stayHotelName,
      stayImages,
      stayAmenities,
      food,
      placesToVisit,
      plans,
      featured
    ) VALUES (
      @title,
      @slug,
      @destination,
      @price,
      @duration,
      @durationDays,
      @heroImage,
      @gallery,
      @itinerary,
      @stayHotelName,
      @stayImages,
      @stayAmenities,
      @food,
      @placesToVisit,
      @plans,
      @featured
    )
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      destination = excluded.destination,
      price = excluded.price,
      duration = excluded.duration,
      durationDays = excluded.durationDays,
      heroImage = excluded.heroImage,
      gallery = excluded.gallery,
      itinerary = excluded.itinerary,
      stayHotelName = excluded.stayHotelName,
      stayImages = excluded.stayImages,
      stayAmenities = excluded.stayAmenities,
      food = excluded.food,
      placesToVisit = excluded.placesToVisit,
      plans = excluded.plans,
      featured = excluded.featured
  `);

  try {
    db.exec("BEGIN");

    for (const travelPackage of packages) {
      insert.run(serializePackage(travelPackage));
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export async function getAllPackages(filters: PackageFilters = {}) {
  ensureSeedData();
  const db = getDb();

  const conditions: string[] = [];
  const params: Record<string, string | number> = {};

  if (filters.destination) {
    conditions.push("LOWER(destination) LIKE LOWER(@destination)");
    params.destination = `%${filters.destination}%`;
  }

  if (filters.duration) {
    conditions.push("duration = @duration");
    params.duration = filters.duration;
  }

  if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    conditions.push("price <= @maxPrice");
    params.maxPrice = filters.maxPrice;
  }

  const query = `
    SELECT * FROM packages
    ${conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""}
    ORDER BY featured DESC, price ASC
  `;

  const rows = db.prepare(query).all(params) as PackageRow[];
  return rows.map(mapPackage);
}

export async function getFeaturedPackages(limit = 4) {
  ensureSeedData();
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM packages WHERE featured = 1 ORDER BY price ASC LIMIT ?")
    .all(limit) as PackageRow[];

  return rows.map(mapPackage);
}

export async function getPackageBySlug(slug: string) {
  ensureSeedData();
  const db = getDb();
  const row = db.prepare("SELECT * FROM packages WHERE slug = ?").get(slug) as PackageRow | undefined;
  return row ? mapPackage(row) : null;
}

export async function getPackageById(id: number) {
  ensureSeedData();
  const db = getDb();
  const row = db.prepare("SELECT * FROM packages WHERE id = ?").get(id) as PackageRow | undefined;
  return row ? mapPackage(row) : null;
}

export async function createPackage(input: TravelPackageInput) {
  ensureSeedData();
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO packages (
        title,
        slug,
        destination,
        price,
        duration,
        durationDays,
        heroImage,
        gallery,
        itinerary,
        stayHotelName,
        stayImages,
        stayAmenities,
        food,
        placesToVisit,
        plans,
        featured
      ) VALUES (
        @title,
        @slug,
        @destination,
        @price,
        @duration,
        @durationDays,
        @heroImage,
        @gallery,
        @itinerary,
        @stayHotelName,
        @stayImages,
        @stayAmenities,
        @food,
        @placesToVisit,
        @plans,
        @featured
      )
    `,
    )
    .run(serializePackage(input));

  return getPackageById(Number(result.lastInsertRowid));
}

export async function updatePackage(id: number, input: TravelPackageInput) {
  ensureSeedData();
  const db = getDb();
  const result = db
    .prepare(
      `
      UPDATE packages
      SET
        title = @title,
        slug = @slug,
        destination = @destination,
        price = @price,
        duration = @duration,
        durationDays = @durationDays,
        heroImage = @heroImage,
        gallery = @gallery,
        itinerary = @itinerary,
        stayHotelName = @stayHotelName,
        stayImages = @stayImages,
        stayAmenities = @stayAmenities,
        food = @food,
        placesToVisit = @placesToVisit,
        plans = @plans,
        featured = @featured
      WHERE id = @id
    `,
    )
    .run({ id, ...serializePackage(input) });

  if (result.changes === 0) {
    return null;
  }

  return getPackageById(id);
}

export async function deletePackage(id: number) {
  ensureSeedData();
  const db = getDb();
  db.prepare("DELETE FROM bookings WHERE packageId = ?").run(id);
  db.prepare("DELETE FROM leads WHERE packageId = ?").run(id);
  const result = db.prepare("DELETE FROM packages WHERE id = ?").run(id);
  return result.changes > 0;
}

export async function createBooking(input: BookingInput) {
  ensureSeedData();
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO bookings (
        name,
        phone,
        email,
        travelers,
        startDate,
        planId,
        planName,
        totalPrice,
        notes,
        packageId
      ) VALUES (
        @name,
        @phone,
        @email,
        @travelers,
        @startDate,
        @planId,
        @planName,
        @totalPrice,
        @notes,
        @packageId
      )
    `,
    )
    .run(input);

  return Number(result.lastInsertRowid);
}

export async function getAllBookings() {
  ensureSeedData();
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT
        bookings.*,
        packages.title AS packageTitle,
        packages.slug AS packageSlug
      FROM bookings
      INNER JOIN packages ON packages.id = bookings.packageId
      ORDER BY bookings.createdAt DESC
    `,
    )
    .all() as BookingRow[];

  return rows.map(mapBooking);
}

export async function getPackageFilterOptions(): Promise<PackageFilterOptions> {
  ensureSeedData();
  const db = getDb();
  const destinationRows = db
    .prepare("SELECT DISTINCT destination FROM packages ORDER BY destination ASC")
    .all() as { destination: string }[];
  const durationRows = db
    .prepare("SELECT DISTINCT duration, durationDays FROM packages ORDER BY durationDays ASC")
    .all() as { duration: string; durationDays: number }[];
  const priceRows = db.prepare("SELECT DISTINCT price FROM packages ORDER BY price ASC").all() as {
    price: number;
  }[];

  return {
    destinations: destinationRows.map((row) => row.destination),
    durations: durationRows.map((row) => row.duration),
    priceCeilings: priceRows.map((row) => row.price),
  };
}
