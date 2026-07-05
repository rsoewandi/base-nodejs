# Master Base

Base template turunan dari `bewo-main` (backend) dan `warol-main` (frontend). Skeleton kosong — tinggal pasang route baru, controller, model, dan komponen sesuai kebutuhan.

## Isi

- [backend/](backend/README.md) — Express + Prisma (PostgreSQL). Contoh 1 tabel `item` + CRUD lengkap + tes end-to-end.
- [frontend/](frontend/README.md) — Next.js 15 (App Router) + Tailwind v4. Contoh proxy route `/api/items` → backend.

## Dokumentasi

📖 **[RUNNING.md](RUNNING.md)** — panduan lengkap: setup lokal, jalanin tes, deploy ke Vercel, env var, troubleshooting.

## Alur

```
[browser] → Next Route Handler (/app/api/items) → Express (/api/items) → Prisma → PostgreSQL
```

## Quick start

Backend:
```powershell
cd backend
cp .env.example .env       # isi DATABASE_URL
npm install
npm run prisma:migrate
npm run dev
```

Frontend (terminal lain):
```powershell
cd frontend
cp .env.example .env.local # NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
npm install
npm run dev
```

Tes: buka `http://localhost:3001/api/health` dan `http://localhost:3000`.

## Nambah resource baru

1. **Backend**: tambah model di `prisma/schema.prisma` → migrate → duplikat trio `models` + `controllers` + `routes` → mount di `src/server.js`.
2. **Frontend**: duplikat `app/api/items/` → `app/api/<nama>/` → tambah helper di `utils/api.js`.
