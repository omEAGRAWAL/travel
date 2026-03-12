import { query, withTransaction } from "./db";
import { FALLBACK_IMAGE_SRC, sanitizeImageList, sanitizeImageSrc } from "./images";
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

type JsonField<T> = T | string;

type PackageRow = {
  id: number;
  title: string;
  slug: string;
  destination: string;
  price: number;
  duration: string;
  durationDays: number;
  heroImage: string;
  gallery: JsonField<string[]>;
  itinerary: JsonField<TravelPackage["itinerary"]>;
  stayHotelName: string;
  stayImages: JsonField<string[]>;
  stayAmenities: JsonField<string[]>;
  food: JsonField<string[]>;
  placesToVisit: JsonField<TravelPackage["placesToVisit"]>;
  plans: JsonField<PackagePlan[]>;
  featured: boolean;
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
  notes: string | null;
  packageId: number;
  packageTitle: string;
  packageSlug: string;
  createdAt: string;
};

function parseJson<T>(value: JsonField<T>): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

function normalizePlanId(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeSlug(value: string) {
  return normalizePlanId(value);
}

function normalizePlans(plans: PackagePlan[], fallbackPrice: number): PackagePlan[] {
  const usedIds = new Set<string>();
  let recommendedAssigned = false;

  const cleanedPlans = plans
    .map((plan, index) => {
      const name = plan.name.trim();
      const basePlanId =
        normalizePlanId(plan.id || name || `plan-${index + 1}`) || `plan-${index + 1}`;
      let planId = basePlanId;
      let duplicateCount = 1;

      while (usedIds.has(planId)) {
        duplicateCount += 1;
        planId = `${basePlanId}-${duplicateCount}`;
      }

      usedIds.add(planId);

      const recommended = Boolean(plan.recommended) && !recommendedAssigned;
      recommendedAssigned = recommendedAssigned || recommended;

      return {
        id: planId,
        name: name || `Plan ${index + 1}`,
        pricePerPerson: Number(plan.pricePerPerson) || fallbackPrice,
        description: plan.description.trim() || "Package plan.",
        perks: plan.perks.map((perk) => perk.trim()).filter(Boolean),
        recommended,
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
  const heroImage = sanitizeImageSrc(row.heroImage, FALLBACK_IMAGE_SRC);
  const gallery = sanitizeImageList(parseJson<string[]>(row.gallery), heroImage);
  const stayImages = sanitizeImageList(parseJson<string[]>(row.stayImages), heroImage);
  const placesToVisit = parseJson<TravelPackage["placesToVisit"]>(row.placesToVisit).map(
    (place) => ({
      ...place,
      image: sanitizeImageSrc(place.image, heroImage),
    }),
  );

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    destination: row.destination,
    price: getStartingPrice(plans, row.price),
    duration: row.duration,
    durationDays: row.durationDays,
    heroImage,
    gallery,
    itinerary: parseJson<TravelPackage["itinerary"]>(row.itinerary),
    stay: {
      hotelName: row.stayHotelName,
      images: stayImages,
      amenities: parseJson<string[]>(row.stayAmenities),
    },
    food: parseJson<string[]>(row.food),
    placesToVisit,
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

async function ensureSeedData() {
  const result = await query<{ count: string }>("SELECT COUNT(*)::text AS count FROM packages");
  const count = Number(result.rows[0]?.count ?? "0");

  if (count === 0) {
    await seedPackages(samplePackages, { reset: false });
  }
}

function serializePackage(travelPackage: TravelPackageInput) {
  const plans = normalizePlans(travelPackage.plans, travelPackage.price).sort(
    (left, right) => left.pricePerPerson - right.pricePerPerson,
  );
  const price = getStartingPrice(plans, travelPackage.price);
  const slug = normalizeSlug(travelPackage.slug);

  if (!slug) {
    throw new Error("slug is required");
  }

  return {
    title: travelPackage.title.trim(),
    slug,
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
    featured: travelPackage.featured,
  };
}

function mapRepositoryError(error: unknown) {
  if (error instanceof Error && error.message.includes("packages_slug_key")) {
    return new Error("A package with this slug already exists.");
  }

  return error;
}

const packageSelect = `
  SELECT
    id,
    title,
    slug,
    destination,
    price,
    duration,
    duration_days AS "durationDays",
    hero_image AS "heroImage",
    gallery,
    itinerary,
    stay_hotel_name AS "stayHotelName",
    stay_images AS "stayImages",
    stay_amenities AS "stayAmenities",
    food,
    places_to_visit AS "placesToVisit",
    plans,
    featured
  FROM packages
`;

export async function seedPackages(
  packages: TravelPackageInput[],
  options: { reset?: boolean } = {},
) {
  await withTransaction(async (client) => {
    if (options.reset) {
      await client.query("TRUNCATE TABLE bookings, leads, packages RESTART IDENTITY CASCADE");
    }

    const statement = `
      INSERT INTO packages (
        title,
        slug,
        destination,
        price,
        duration,
        duration_days,
        hero_image,
        gallery,
        itinerary,
        stay_hotel_name,
        stay_images,
        stay_amenities,
        food,
        places_to_visit,
        plans,
        featured
      ) VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8::jsonb,
        $9::jsonb,
        $10,
        $11::jsonb,
        $12::jsonb,
        $13::jsonb,
        $14::jsonb,
        $15::jsonb,
        $16
      )
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        destination = EXCLUDED.destination,
        price = EXCLUDED.price,
        duration = EXCLUDED.duration,
        duration_days = EXCLUDED.duration_days,
        hero_image = EXCLUDED.hero_image,
        gallery = EXCLUDED.gallery,
        itinerary = EXCLUDED.itinerary,
        stay_hotel_name = EXCLUDED.stay_hotel_name,
        stay_images = EXCLUDED.stay_images,
        stay_amenities = EXCLUDED.stay_amenities,
        food = EXCLUDED.food,
        places_to_visit = EXCLUDED.places_to_visit,
        plans = EXCLUDED.plans,
        featured = EXCLUDED.featured
    `;

    for (const travelPackage of packages) {
      const payload = serializePackage(travelPackage);

      await client.query(statement, [
        payload.title,
        payload.slug,
        payload.destination,
        payload.price,
        payload.duration,
        payload.durationDays,
        payload.heroImage,
        payload.gallery,
        payload.itinerary,
        payload.stayHotelName,
        payload.stayImages,
        payload.stayAmenities,
        payload.food,
        payload.placesToVisit,
        payload.plans,
        payload.featured,
      ]);
    }
  });
}

export async function getAllPackages(filters: PackageFilters = {}): Promise<TravelPackage[]> {
  await ensureSeedData();

  const params: unknown[] = [];
  const conditions: string[] = [];

  if (filters.destination) {
    params.push(`%${filters.destination.trim()}%`);
    conditions.push(`destination ILIKE $${params.length}`);
  }

  if (filters.duration) {
    params.push(filters.duration);
    conditions.push(`duration = $${params.length}`);
  }

  if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    params.push(filters.maxPrice);
    conditions.push(`price <= $${params.length}`);
  }

  const result = await query<PackageRow>(
    `
      ${packageSelect}
      ${conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""}
      ORDER BY featured DESC, price ASC
    `,
    params,
  );

  return result.rows.map(mapPackage);
}

export async function getFeaturedPackages(limit = 4): Promise<TravelPackage[]> {
  await ensureSeedData();
  const result = await query<PackageRow>(
    `
      ${packageSelect}
      WHERE featured = TRUE
      ORDER BY price ASC
      LIMIT $1
    `,
    [limit],
  );

  return result.rows.map(mapPackage);
}

export async function getPackageBySlug(slug: string): Promise<TravelPackage | null> {
  await ensureSeedData();
  const result = await query<PackageRow>(
    `
      ${packageSelect}
      WHERE slug = $1
      LIMIT 1
    `,
    [slug],
  );

  return result.rows[0] ? mapPackage(result.rows[0]) : null;
}

export async function getPackageById(id: number): Promise<TravelPackage | null> {
  await ensureSeedData();
  const result = await query<PackageRow>(
    `
      ${packageSelect}
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );

  return result.rows[0] ? mapPackage(result.rows[0]) : null;
}

export async function createPackage(input: TravelPackageInput): Promise<TravelPackage | null> {
  await ensureSeedData();
  const payload = serializePackage(input);

  try {
    const result = await query<PackageRow>(
      `
        INSERT INTO packages (
          title,
          slug,
          destination,
          price,
          duration,
          duration_days,
          hero_image,
          gallery,
          itinerary,
          stay_hotel_name,
          stay_images,
          stay_amenities,
          food,
          places_to_visit,
          plans,
          featured
        ) VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8::jsonb,
          $9::jsonb,
          $10,
          $11::jsonb,
          $12::jsonb,
          $13::jsonb,
          $14::jsonb,
          $15::jsonb,
          $16
        )
        RETURNING
          id,
          title,
          slug,
          destination,
          price,
          duration,
          duration_days AS "durationDays",
          hero_image AS "heroImage",
          gallery,
          itinerary,
          stay_hotel_name AS "stayHotelName",
          stay_images AS "stayImages",
          stay_amenities AS "stayAmenities",
          food,
          places_to_visit AS "placesToVisit",
          plans,
          featured
      `,
      [
        payload.title,
        payload.slug,
        payload.destination,
        payload.price,
        payload.duration,
        payload.durationDays,
        payload.heroImage,
        payload.gallery,
        payload.itinerary,
        payload.stayHotelName,
        payload.stayImages,
        payload.stayAmenities,
        payload.food,
        payload.placesToVisit,
        payload.plans,
        payload.featured,
      ],
    );

    return result.rows[0] ? mapPackage(result.rows[0]) : null;
  } catch (error) {
    throw mapRepositoryError(error);
  }
}

export async function updatePackage(
  id: number,
  input: TravelPackageInput,
): Promise<TravelPackage | null> {
  await ensureSeedData();
  const payload = serializePackage(input);

  try {
    const result = await query<PackageRow>(
      `
        UPDATE packages
        SET
          title = $2,
          slug = $3,
          destination = $4,
          price = $5,
          duration = $6,
          duration_days = $7,
          hero_image = $8,
          gallery = $9::jsonb,
          itinerary = $10::jsonb,
          stay_hotel_name = $11,
          stay_images = $12::jsonb,
          stay_amenities = $13::jsonb,
          food = $14::jsonb,
          places_to_visit = $15::jsonb,
          plans = $16::jsonb,
          featured = $17
        WHERE id = $1
        RETURNING
          id,
          title,
          slug,
          destination,
          price,
          duration,
          duration_days AS "durationDays",
          hero_image AS "heroImage",
          gallery,
          itinerary,
          stay_hotel_name AS "stayHotelName",
          stay_images AS "stayImages",
          stay_amenities AS "stayAmenities",
          food,
          places_to_visit AS "placesToVisit",
          plans,
          featured
      `,
      [
        id,
        payload.title,
        payload.slug,
        payload.destination,
        payload.price,
        payload.duration,
        payload.durationDays,
        payload.heroImage,
        payload.gallery,
        payload.itinerary,
        payload.stayHotelName,
        payload.stayImages,
        payload.stayAmenities,
        payload.food,
        payload.placesToVisit,
        payload.plans,
        payload.featured,
      ],
    );

    return result.rows[0] ? mapPackage(result.rows[0]) : null;
  } catch (error) {
    throw mapRepositoryError(error);
  }
}

export async function deletePackage(id: number): Promise<boolean> {
  await ensureSeedData();
  const result = await query<{ id: number }>(
    "DELETE FROM packages WHERE id = $1 RETURNING id",
    [id],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function createBooking(input: BookingInput): Promise<number> {
  await ensureSeedData();
  const result = await query<{ id: number }>(
    `
      INSERT INTO bookings (
        name,
        phone,
        email,
        travelers,
        start_date,
        plan_id,
        plan_name,
        total_price,
        notes,
        package_id
      ) VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8,
        $9,
        $10
      )
      RETURNING id
    `,
    [
      input.name,
      input.phone,
      input.email,
      input.travelers,
      input.startDate,
      input.planId,
      input.planName,
      input.totalPrice,
      input.notes,
      input.packageId,
    ],
  );

  return Number(result.rows[0]?.id ?? 0);
}

export async function getAllBookings(): Promise<BookingRecord[]> {
  await ensureSeedData();
  const result = await query<BookingRow>(
    `
      SELECT
        bookings.id,
        bookings.name,
        bookings.phone,
        bookings.email,
        bookings.travelers,
        bookings.start_date::text AS "startDate",
        bookings.plan_id AS "planId",
        bookings.plan_name AS "planName",
        bookings.total_price AS "totalPrice",
        bookings.notes,
        bookings.package_id AS "packageId",
        packages.title AS "packageTitle",
        packages.slug AS "packageSlug",
        TO_CHAR(bookings.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') AS "createdAt"
      FROM bookings
      INNER JOIN packages ON packages.id = bookings.package_id
      ORDER BY bookings.created_at DESC
    `,
  );

  return result.rows.map(mapBooking);
}

export async function getPackageFilterOptions(): Promise<PackageFilterOptions> {
  await ensureSeedData();

  const [destinationRows, durationRows, priceRows] = await Promise.all([
    query<{ destination: string }>(
      "SELECT DISTINCT destination FROM packages ORDER BY destination ASC",
    ),
    query<{ duration: string; durationDays: number }>(
      `
        SELECT DISTINCT duration, duration_days AS "durationDays"
        FROM packages
        ORDER BY duration_days ASC
      `,
    ),
    query<{ price: number }>("SELECT DISTINCT price FROM packages ORDER BY price ASC"),
  ]);

  return {
    destinations: destinationRows.rows.map((row) => row.destination),
    durations: durationRows.rows.map((row) => row.duration),
    priceCeilings: priceRows.rows.map((row) => row.price),
  };
}
