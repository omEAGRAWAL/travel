import type { PackagePlan, TravelPackageInput } from "./types";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requireString(value: unknown, fieldName: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${fieldName} is required`);
  }

  return value.trim();
}

function optionalString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function requireNumber(value: unknown, fieldName: string) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${fieldName} must be a valid number`);
  }

  return parsed;
}

function requireStringArray(value: unknown, fieldName: string) {
  if (!Array.isArray(value)) {
    throw new Error(`${fieldName} must be a list`);
  }

  const items = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);

  if (items.length === 0) {
    throw new Error(`${fieldName} must have at least one item`);
  }

  return items;
}

function parsePlans(value: unknown): PackagePlan[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("plans must have at least one plan");
  }

  return value.map((plan, index) => {
    if (!isObject(plan)) {
      throw new Error(`plan ${index + 1} is invalid`);
    }

    return {
      id: optionalString(plan.id),
      name: requireString(plan.name, `plan ${index + 1} name`),
      pricePerPerson: requireNumber(plan.pricePerPerson, `plan ${index + 1} price`),
      description: requireString(plan.description, `plan ${index + 1} description`),
      perks: requireStringArray(plan.perks, `plan ${index + 1} perks`),
      recommended: Boolean(plan.recommended),
    };
  });
}

export function parseTravelPackageInput(body: unknown): TravelPackageInput {
  if (!isObject(body)) {
    throw new Error("Invalid package payload");
  }

  if (!isObject(body.stay)) {
    throw new Error("stay is required");
  }

  const itinerary = Array.isArray(body.itinerary)
    ? body.itinerary.map((item, index) => {
        if (!isObject(item)) {
          throw new Error(`itinerary item ${index + 1} is invalid`);
        }

        return {
          day: requireNumber(item.day, `itinerary item ${index + 1} day`),
          title: requireString(item.title, `itinerary item ${index + 1} title`),
          description: requireString(
            item.description,
            `itinerary item ${index + 1} description`,
          ),
        };
      })
    : [];

  if (itinerary.length === 0) {
    throw new Error("itinerary must have at least one day");
  }

  const placesToVisit = Array.isArray(body.placesToVisit)
    ? body.placesToVisit.map((place, index) => {
        if (!isObject(place)) {
          throw new Error(`place ${index + 1} is invalid`);
        }

        return {
          name: requireString(place.name, `place ${index + 1} name`),
          image: requireString(place.image, `place ${index + 1} image`),
        };
      })
    : [];

  if (placesToVisit.length === 0) {
    throw new Error("placesToVisit must have at least one place");
  }

  return {
    title: requireString(body.title, "title"),
    slug: requireString(body.slug, "slug"),
    destination: requireString(body.destination, "destination"),
    price: requireNumber(body.price, "price"),
    duration: requireString(body.duration, "duration"),
    durationDays: requireNumber(body.durationDays, "durationDays"),
    heroImage: requireString(body.heroImage, "heroImage"),
    gallery: requireStringArray(body.gallery, "gallery"),
    itinerary,
    stay: {
      hotelName: requireString(body.stay.hotelName, "stay.hotelName"),
      images: requireStringArray(body.stay.images, "stay.images"),
      amenities: requireStringArray(body.stay.amenities, "stay.amenities"),
    },
    food: requireStringArray(body.food, "food"),
    placesToVisit,
    plans: parsePlans(body.plans),
    featured: Boolean(body.featured),
  };
}
