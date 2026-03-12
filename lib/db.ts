import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

declare global {
  var travelAgencyDb: DatabaseSync | undefined;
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
  `);

  return db;
}

export function getDb() {
  if (!globalThis.travelAgencyDb) {
    globalThis.travelAgencyDb = createDatabase();
  }

  return globalThis.travelAgencyDb;
}
