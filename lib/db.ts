import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

declare global {
  var travelAgencyDb: DatabaseSync | undefined;
}

function hasColumn(db: DatabaseSync, tableName: string, columnName: string) {
  const columns = db
    .prepare(`PRAGMA table_info(${tableName})`)
    .all() as Array<{ name: string }>;

  return columns.some((column) => column.name === columnName);
}

function resolveDatabasePath() {
  const configuredPath = process.env.DATABASE_URL;

  if (!configuredPath || configuredPath === ":memory:") {
    return path.join(process.cwd(), "data", "travel-agency.db");
  }

  return path.isAbsolute(configuredPath)
    ? configuredPath
    : path.join(process.cwd(), configuredPath.replace(/^\.\//, ""));
}

function createDatabase() {
  const databasePath = resolveDatabasePath();
  mkdirSync(path.dirname(databasePath), { recursive: true });

  const db = new DatabaseSync(databasePath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      destination TEXT NOT NULL,
      price INTEGER NOT NULL,
      duration TEXT NOT NULL,
      durationDays INTEGER NOT NULL,
      heroImage TEXT NOT NULL,
      gallery TEXT NOT NULL,
      itinerary TEXT NOT NULL,
      stayHotelName TEXT NOT NULL,
      stayImages TEXT NOT NULL,
      stayAmenities TEXT NOT NULL,
      food TEXT NOT NULL,
      placesToVisit TEXT NOT NULL,
      plans TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT,
      packageId INTEGER NOT NULL,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (packageId) REFERENCES packages(id)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      travelers INTEGER NOT NULL,
      startDate TEXT NOT NULL,
      planId TEXT NOT NULL,
      planName TEXT NOT NULL,
      totalPrice INTEGER NOT NULL,
      notes TEXT,
      packageId INTEGER NOT NULL,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (packageId) REFERENCES packages(id)
    );
  `);

  if (!hasColumn(db, "packages", "plans")) {
    db.exec("ALTER TABLE packages ADD COLUMN plans TEXT NOT NULL DEFAULT '[]';");

    const legacyRows = db
      .prepare("SELECT id, price FROM packages WHERE plans = '[]' OR plans IS NULL")
      .all() as Array<{ id: number; price: number }>;
    const updatePlans = db.prepare("UPDATE packages SET plans = ? WHERE id = ?");

    for (const row of legacyRows) {
      updatePlans.run(
        JSON.stringify([
          {
            id: "classic",
            name: "Classic",
            pricePerPerson: row.price,
            description: "Default plan imported from the original package price.",
            perks: ["Hotel stay", "Transfers", "Trip support"],
            recommended: true,
          },
        ]),
        row.id,
      );
    }
  }

  return db;
}

export function getDb() {
  if (!globalThis.travelAgencyDb) {
    globalThis.travelAgencyDb = createDatabase();
  }

  return globalThis.travelAgencyDb;
}
