# Atlas Trails MVP

Simple travel agency MVP built with Next.js App Router, Tailwind CSS, Framer Motion, and SQLite.

## Stack

- Next.js App Router
- Tailwind CSS
- Framer Motion
- SQLite via Node `node:sqlite`
- Cloudinary image URLs

## Run

```bash
npm install
npm run seed
npm run dev
```

Open:

- `/` for the public landing page
- `/packages` for the package catalogue
- `/admin` for the admin dashboard

## Cloudinary Uploads

The admin dashboard supports direct image uploads to Cloudinary for:

- hero images
- package gallery images
- stay gallery images

Configure these environment variables before using uploads:

```bash
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
NEXT_PUBLIC_CLOUDINARY_UPLOAD_FOLDER=atlas-trails
```

Create an unsigned upload preset in Cloudinary and use that preset name here.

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
data/
```
