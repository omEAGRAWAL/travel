import { samplePackages } from "../lib/sample-data";
import { seedPackages } from "../lib/repository";

seedPackages(samplePackages, { reset: true });

console.log(`Seeded ${samplePackages.length} travel packages into SQLite.`);
