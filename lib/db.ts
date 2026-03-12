import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";

declare global {
  var travelAgencyPool: Pool | undefined;
  var travelAgencyDbInit: Promise<void> | undefined;
}

function getDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set.");
  }

  return databaseUrl;
}

function createPool() {
  return new Pool({
    connectionString: getDatabaseUrl(),
    max: 10,
  });
}

function getPool() {
  if (!globalThis.travelAgencyPool) {
    globalThis.travelAgencyPool = createPool();
  }

  return globalThis.travelAgencyPool;
}

async function initializeSchema() {
  const pool = getPool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS packages (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      destination TEXT NOT NULL,
      price INTEGER NOT NULL,
      duration TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      hero_image TEXT NOT NULL,
      gallery JSONB NOT NULL,
      itinerary JSONB NOT NULL,
      stay_hotel_name TEXT NOT NULL,
      stay_images JSONB NOT NULL,
      stay_amenities JSONB NOT NULL,
      food JSONB NOT NULL,
      places_to_visit JSONB NOT NULL,
      plans JSONB NOT NULL DEFAULT '[]'::jsonb,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT,
      package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      travelers INTEGER NOT NULL,
      start_date DATE NOT NULL,
      plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      total_price INTEGER NOT NULL,
      notes TEXT,
      package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_packages_featured_price
    ON packages(featured DESC, price ASC);

    CREATE INDEX IF NOT EXISTS idx_packages_destination
    ON packages(destination);

    CREATE INDEX IF NOT EXISTS idx_packages_duration_days
    ON packages(duration_days);

    CREATE INDEX IF NOT EXISTS idx_bookings_package_id_created_at
    ON bookings(package_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_bookings_created_at
    ON bookings(created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_leads_package_id_created_at
    ON leads(package_id, created_at DESC);
  `);
}

async function ensureInitialized() {
  if (!globalThis.travelAgencyDbInit) {
    globalThis.travelAgencyDbInit = initializeSchema();
  }

  return globalThis.travelAgencyDbInit;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<QueryResult<T>> {
  await ensureInitialized();
  return getPool().query<T>(text, params);
}

export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>,
) {
  await ensureInitialized();
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
