import type { TravelPackageInput } from "./types";

const baseCloudinary = "https://res.cloudinary.com/demo/image/upload";

function createPlans(basePrice: number) {
  return [
    {
      id: "classic",
      name: "Classic",
      pricePerPerson: basePrice,
      description: "Best for practical travellers who want the full route at the sharpest price.",
      perks: ["Hotel stay", "Daily breakfast", "Sightseeing transfers"],
      recommended: false,
    },
    {
      id: "comfort",
      name: "Comfort",
      pricePerPerson: basePrice + 3500,
      description: "Extra room comfort, a smoother transfer setup, and better inclusions.",
      perks: ["Premium room category", "Breakfast and dinner", "Private transfers"],
      recommended: true,
    },
    {
      id: "luxury",
      name: "Luxury",
      pricePerPerson: basePrice + 9000,
      description: "Higher-end stays, concierge-style assistance, and premium add-ons.",
      perks: ["Luxury stay upgrade", "All major meals", "Priority support"],
      recommended: false,
    },
  ];
}

export const samplePackages: TravelPackageInput[] = [
  {
    title: "Manali Trip",
    slug: "manali-trip",
    destination: "Manali",
    price: 18999,
    duration: "5 Days / 4 Nights",
    durationDays: 5,
    heroImage: `${baseCloudinary}/samples/landscapes/nature-mountains`,
    gallery: [
      `${baseCloudinary}/samples/landscapes/nature-mountains`,
      `${baseCloudinary}/samples/landscapes/architecture-signs`,
      `${baseCloudinary}/samples/landscapes/beach-boat`,
      `${baseCloudinary}/samples/landscapes/girl-urban-view`,
    ],
    itinerary: [
      {
        day: 1,
        title: "Arrival in Manali",
        description: "Private transfer, hotel check-in, and a relaxed evening along Mall Road.",
      },
      {
        day: 2,
        title: "Local sightseeing",
        description: "Visit Hadimba Temple, Old Manali cafes, and scenic valley viewpoints.",
      },
      {
        day: 3,
        title: "Solang Valley adventure",
        description: "Snow activities, ropeway views, and optional adventure add-ons.",
      },
      {
        day: 4,
        title: "Naggar and riverside leisure",
        description: "Slow-paced exploration with riverside breaks and a cultural village stop.",
      },
      {
        day: 5,
        title: "Departure",
        description: "Breakfast, checkout, and assisted onward transfer.",
      },
    ],
    stay: {
      hotelName: "The Pine Crest Retreat",
      images: [
        `${baseCloudinary}/sample`,
        `${baseCloudinary}/samples/people/jazz`,
      ],
      amenities: ["Mountain view rooms", "Daily breakfast", "Bonfire evening", "Free Wi-Fi"],
    },
    food: ["4 breakfasts", "2 dinners", "Welcome tea and snacks"],
    placesToVisit: [
      {
        name: "Solang Valley",
        image: `${baseCloudinary}/samples/people/bicycle`,
      },
      {
        name: "Hadimba Temple",
        image: `${baseCloudinary}/samples/landscapes/architecture-signs`,
      },
      {
        name: "Old Manali",
        image: `${baseCloudinary}/samples/landscapes/girl-urban-view`,
      },
    ],
    plans: createPlans(18999),
    featured: true,
  },
  {
    title: "Spiti Valley Adventure",
    slug: "spiti-valley-adventure",
    destination: "Spiti Valley",
    price: 32999,
    duration: "7 Days / 6 Nights",
    durationDays: 7,
    heroImage: `${baseCloudinary}/samples/landscapes/beach-boat`,
    gallery: [
      `${baseCloudinary}/samples/landscapes/beach-boat`,
      `${baseCloudinary}/samples/landscapes/nature-mountains`,
      `${baseCloudinary}/samples/landscapes/girl-urban-view`,
      `${baseCloudinary}/samples/people/bicycle`,
    ],
    itinerary: [
      {
        day: 1,
        title: "Shimla to Narkanda",
        description: "Road journey into the Himalayas with acclimatization-friendly pacing.",
      },
      {
        day: 2,
        title: "Kaza arrival",
        description: "Drive through dramatic terrain and settle into the Spiti base camp stay.",
      },
      {
        day: 3,
        title: "Monastery circuit",
        description: "Explore Key Monastery, Kibber, and high-altitude village landscapes.",
      },
      {
        day: 4,
        title: "Chandratal day",
        description: "Scenic lake visit with photography and guided local storytelling.",
      },
      {
        day: 5,
        title: "Adventure day",
        description: "Optional trekking, stargazing prep, and remote valley exploration.",
      },
      {
        day: 6,
        title: "Return journey",
        description: "Begin descent with curated stops at dramatic viewpoints and cafes.",
      },
      {
        day: 7,
        title: "Departure",
        description: "Breakfast and drop-off for onward travel.",
      },
    ],
    stay: {
      hotelName: "Kaza Horizon Camp",
      images: [
        `${baseCloudinary}/samples/people/jazz`,
        `${baseCloudinary}/sample`,
      ],
      amenities: ["Heated rooms", "Oxygen support", "Guided excursions", "Bonfire dinner"],
    },
    food: ["6 breakfasts", "6 dinners", "Packed snacks on excursion days"],
    placesToVisit: [
      {
        name: "Key Monastery",
        image: `${baseCloudinary}/samples/landscapes/nature-mountains`,
      },
      {
        name: "Chandratal Lake",
        image: `${baseCloudinary}/samples/landscapes/beach-boat`,
      },
      {
        name: "Kibber Village",
        image: `${baseCloudinary}/samples/landscapes/girl-urban-view`,
      },
    ],
    plans: createPlans(32999),
    featured: true,
  },
  {
    title: "Bali Vacation",
    slug: "bali-vacation",
    destination: "Bali",
    price: 45999,
    duration: "6 Days / 5 Nights",
    durationDays: 6,
    heroImage: `${baseCloudinary}/samples/people/jazz`,
    gallery: [
      `${baseCloudinary}/samples/people/jazz`,
      `${baseCloudinary}/samples/landscapes/beach-boat`,
      `${baseCloudinary}/sample`,
      `${baseCloudinary}/samples/animals/reindeer`,
    ],
    itinerary: [
      {
        day: 1,
        title: "Arrival in Seminyak",
        description: "Airport transfer, resort check-in, and sunset beach leisure.",
      },
      {
        day: 2,
        title: "Ubud exploration",
        description: "Rice terraces, waterfall stops, and an arts village circuit.",
      },
      {
        day: 3,
        title: "Temple and coastal day",
        description: "Visit iconic sea temples and relax at beach clubs.",
      },
      {
        day: 4,
        title: "Island leisure",
        description: "Flexible day for spa bookings, shopping, or optional watersports.",
      },
      {
        day: 5,
        title: "Nusa Penida excursion",
        description: "Fast boat trip with dramatic cliff viewpoints and beach time.",
      },
      {
        day: 6,
        title: "Departure",
        description: "Breakfast and private airport drop.",
      },
    ],
    stay: {
      hotelName: "Azure Bay Resort",
      images: [
        `${baseCloudinary}/sample`,
        `${baseCloudinary}/samples/people/jazz`,
      ],
      amenities: ["Pool villa upgrade option", "Airport transfer", "Daily breakfast", "Spa access"],
    },
    food: ["5 breakfasts", "1 floating breakfast", "1 candlelight dinner"],
    placesToVisit: [
      {
        name: "Ubud Rice Terrace",
        image: `${baseCloudinary}/samples/landscapes/girl-urban-view`,
      },
      {
        name: "Tanah Lot",
        image: `${baseCloudinary}/samples/landscapes/beach-boat`,
      },
      {
        name: "Nusa Penida",
        image: `${baseCloudinary}/samples/people/jazz`,
      },
    ],
    plans: createPlans(45999),
    featured: true,
  },
  {
    title: "Kerala Backwaters",
    slug: "kerala-backwaters",
    destination: "Kerala",
    price: 24999,
    duration: "5 Days / 4 Nights",
    durationDays: 5,
    heroImage: `${baseCloudinary}/samples/landscapes/beach-boat`,
    gallery: [
      `${baseCloudinary}/samples/landscapes/beach-boat`,
      `${baseCloudinary}/samples/people/bicycle`,
      `${baseCloudinary}/sample`,
      `${baseCloudinary}/samples/landscapes/nature-mountains`,
    ],
    itinerary: [
      {
        day: 1,
        title: "Cochin arrival",
        description: "Meet and greet, city orientation, and boutique stay check-in.",
      },
      {
        day: 2,
        title: "Munnar transfer",
        description: "Tea estate route, viewpoint stops, and evening at leisure.",
      },
      {
        day: 3,
        title: "Alleppey houseboat",
        description: "Private backwater cruise with sunset deck time and local cuisine.",
      },
      {
        day: 4,
        title: "Kumarakom unwind",
        description: "Resort stay, bird sanctuary options, and Ayurvedic downtime.",
      },
      {
        day: 5,
        title: "Departure",
        description: "Breakfast, checkout, and airport or rail transfer.",
      },
    ],
    stay: {
      hotelName: "Lotus Lagoon Houseboat & Spa",
      images: [
        `${baseCloudinary}/sample`,
        `${baseCloudinary}/samples/people/jazz`,
      ],
      amenities: ["Private houseboat night", "Spa access", "Breakfast and dinner", "Lake views"],
    },
    food: ["4 breakfasts", "2 dinners", "1 houseboat lunch"],
    placesToVisit: [
      {
        name: "Alleppey Backwaters",
        image: `${baseCloudinary}/samples/landscapes/beach-boat`,
      },
      {
        name: "Munnar Tea Gardens",
        image: `${baseCloudinary}/samples/people/bicycle`,
      },
      {
        name: "Fort Kochi",
        image: `${baseCloudinary}/samples/landscapes/girl-urban-view`,
      },
    ],
    plans: createPlans(24999),
    featured: false,
  },
];
