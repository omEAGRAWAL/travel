import { getDb } from "./db";
import { samplePackages } from "./sample-data";
import type {
  LeadInput,
  PackageFilterOptions,
  PackageFilters,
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
  featured: number;
};

function parseJson<T>(value: string): T {
  return JSON.parse(value) as T;
}

function mapPackage(row: PackageRow): TravelPackage {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    destination: row.destination,
    price: row.price,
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
    featured: Boolean(row.featured),
  };
}

function ensureSeedData() {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) as count FROM packages").get() as { count: number };

  if (row.count === 0) {
    seedPackages(samplePackages, { reset: false });
  }
}

export function seedPackages(
  packages: TravelPackageInput[],
  options: { reset?: boolean } = {},
) {
  const db = getDb();

  if (options.reset) {
    db.exec("DELETE FROM leads; DELETE FROM packages;");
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
      featured = excluded.featured
  `);

  try {
    db.exec("BEGIN");

    for (const travelPackage of packages) {
      insert.run({
        title: travelPackage.title,
        slug: travelPackage.slug,
        destination: travelPackage.destination,
        price: travelPackage.price,
        duration: travelPackage.duration,
        durationDays: travelPackage.durationDays,
        heroImage: travelPackage.heroImage,
        gallery: JSON.stringify(travelPackage.gallery),
        itinerary: JSON.stringify(travelPackage.itinerary),
        stayHotelName: travelPackage.stay.hotelName,
        stayImages: JSON.stringify(travelPackage.stay.images),
        stayAmenities: JSON.stringify(travelPackage.stay.amenities),
        food: JSON.stringify(travelPackage.food),
        placesToVisit: JSON.stringify(travelPackage.placesToVisit),
        featured: travelPackage.featured ? 1 : 0,
      });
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

export async function createLead(input: LeadInput) {
  ensureSeedData();
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO leads (name, phone, email, message, packageId)
      VALUES (@name, @phone, @email, @message, @packageId)
    `,
    )
    .run(input);

  return Number(result.lastInsertRowid);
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
