# Atlas Trails MVP

Simple travel agency MVP built with Next.js App Router, Tailwind CSS, Framer Motion, and SQLite.

## Stack

- Next.js App Router
- Tailwind CSS
- Framer Motion
- SQLite via `better-sqlite3`
- Cloudinary image URLs

## Run

```bash
npm install
npm run seed
npm run dev
```

## API

- `GET /api/packages`
- `GET /api/packages/[slug]`
- `POST /api/leads`

## Project Structure

```text
app/
  api/
    leads/
    packages/
  packages/
components/
lib/
scripts/
data/
```
