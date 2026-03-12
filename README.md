# Atlas Trails MVP

Simple travel agency MVP built with Next.js App Router, Tailwind CSS, Framer Motion, and Neon Postgres.

## Stack

- Next.js App Router
- Tailwind CSS
- Framer Motion
- Neon Postgres via `pg`
- Cloudinary image URLs

## Run

```bash
npm install
set DATABASE_URL=postgresql://username:password@host/database?sslmode=require
npm run seed
npm run dev
```

Open:

- `/` for the public landing page
- `/packages` for the package catalogue
- `/admin` for the admin dashboard

## Cloudinary Uploads

The admin dashboard supports signed image uploads to Cloudinary through a server-side API route for:

- hero images
- package gallery images
- stay gallery images

Configure these environment variables before using uploads:

```bash
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
CLOUDINARY_UPLOAD_FOLDER=atlas-trails
```

## API

- `GET /api/packages`
- `GET /api/packages/[slug]`
- `GET /api/bookings`
- `POST /api/bookings`
- `GET /api/admin/packages`
- `POST /api/admin/packages`
- `PUT /api/admin/packages/[id]`
- `DELETE /api/admin/packages/[id]`
- `POST /api/leads` for legacy lead compatibility

## Project Structure

```text
app/
  api/
    admin/
    bookings/
    leads/
    packages/
  admin/
  packages/
components/
lib/
scripts/
```
