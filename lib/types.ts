export type ItineraryItem = {
  day: number;
  title: string;
  description: string;
};

export type StayInfo = {
  hotelName: string;
  images: string[];
  amenities: string[];
};

export type PlaceToVisit = {
  name: string;
  image: string;
};

export type TravelPackage = {
  id: number;
  title: string;
  slug: string;
  destination: string;
  price: number;
  duration: string;
  durationDays: number;
  heroImage: string;
  gallery: string[];
  itinerary: ItineraryItem[];
  stay: StayInfo;
  food: string[];
  placesToVisit: PlaceToVisit[];
  featured: boolean;
};

export type TravelPackageInput = Omit<TravelPackage, "id">;

export type TravelPackageSummary = Pick<
  TravelPackage,
  "id" | "title" | "slug" | "destination" | "price" | "duration" | "heroImage"
>;

export type PackageFilters = {
  destination?: string;
  duration?: string;
  maxPrice?: number;
};

export type PackageFilterOptions = {
  destinations: string[];
  durations: string[];
  priceCeilings: number[];
};

export type LeadInput = {
  name: string;
  phone: string;
  email: string;
  message: string;
  packageId: number;
};

