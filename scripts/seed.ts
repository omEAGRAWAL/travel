import { samplePackages } from "../lib/sample-data";
import { seedPackages } from "../lib/repository";

async function main() {
  await seedPackages(samplePackages, { reset: true });
  console.log(`Seeded ${samplePackages.length} travel packages into Neon/Postgres.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
