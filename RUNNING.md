# Running Guide

Panduan menjalankan template di lokal (dev + test) dan deploy ke Vercel.

---

## 1. Prasyarat

- **Node.js 20+** (`node -v`)
- **npm 10+** (`npm -v`)
- Sebuah database **PostgreSQL** untuk mode dev/prod. Pilihan gratis:
  - [Neon](https://neon.tech) — ada connection pooler built-in (rekomen untuk Vercel)
  - [Supabase](https://supabase.com)
  - [Vercel Postgres](https://vercel.com/postgres)
  - Docker lokal: `docker run -d --name pg -e POSTGRES_PASSWORD=pass -p 5432:5432 postgres:16`

Untuk **test** DB tidak perlu — sudah in-process pakai PGlite (WASM Postgres).

---

## 2. Jalankan di Lokal

### 2a. Backend

```powershell
cd master/backend
cp .env.example .env
# edit .env → isi DATABASE_URL dengan connection string Postgres kamu
npm install
npm run prisma:migrate    # buat tabel `item` di DB
npm run dev               # http://localhost:3001
```

Verifikasi:
```powershell
curl http://localhost:3001/api/health          # {"status":"ok"}
curl http://localhost:3001/api/items           # []
```

**Corporate SSL note (Manulife dsb)**: kalau `npm install` gagal saat download engine Prisma karena SSL cert, jalankan sekali:
```powershell
$env:NODE_TLS_REJECT_UNAUTHORIZED="0"; npm install
```
Ini **hanya** buat lokal. Jangan pernah set di production / CI.

### 2b. Frontend

Terminal baru:
```powershell
cd master/frontend
cp .env.example .env.local
# .env.local → API_BASE_URL=http://localhost:3001/api
npm install
npm run dev               # http://localhost:3000
```

Buka `http://localhost:3000` — halaman "Base App" muncul. Proxy `/api/items` otomatis forward ke backend.

### 2c. Test (Backend, tanpa DB eksternal)

```powershell
cd master/backend
npm test
```

Spawn PGlite in-process (Postgres WASM, ~10MB RAM), migrasi tabel, jalanin 7 tes CRUD end-to-end via HTTP. Nggak butuh Docker/service apa pun.

---

## 3. Deploy ke Vercel

Backend dan frontend di-deploy sebagai **2 project Vercel terpisah**. Deploy backend dulu, baru frontend (karena frontend butuh URL backend).

### 3a. Siapkan Postgres production

Bikin Postgres di Neon (paling mudah untuk Vercel):
1. Sign up → New Project → Region: pilih sedekat mungkin dengan region Vercel kamu.
2. Copy connection string yang berlabel **"Pooled connection"** (bukan direct). Bentuknya:
   ```
   postgres://user:pass@ep-xxx-pooler.region.aws.neon.tech/dbname?sslmode=require
   ```
3. Wajib pooled — serverless function bisa spawn ratusan connection, direct connection cepat penuh.

### 3b. Deploy backend

1. Push folder `master/backend/` ke sebuah repo Git (misal `my-app-backend`).
2. Di Vercel: **Add New Project** → import repo.
3. **Framework Preset**: Other. **Root Directory**: kosongkan (atau isi `backend` kalau monorepo).
4. **Build Command**: kosong (`postinstall` sudah generate Prisma otomatis).
5. **Install Command**: default `npm install`.
6. **Environment Variables** — tambahkan:
   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | connection string Neon **pooled** dari step 3a |
   | (opsional) `NODE_ENV` | `production` |
7. Deploy.

**Jalankan migrasi ke DB production** (sekali, dari lokal):
```powershell
cd master/backend
$env:DATABASE_URL="<connection string production>"
npx prisma migrate deploy
```

Verifikasi deploy:
```
https://<backend>.vercel.app/api/health   → {"status":"ok"}
https://<backend>.vercel.app/api/items    → []
```

### 3c. Deploy frontend

1. Push folder `master/frontend/` ke repo Git.
2. Di Vercel: **Add New Project** → import repo.
3. **Framework Preset**: Next.js (auto-detect).
4. **Environment Variables**:
   | Key | Value |
   |-----|-------|
   | `API_BASE_URL` | `https://<backend>.vercel.app/api` |

   ⚠️ Tanpa prefix `NEXT_PUBLIC_` — env ini server-only, jangan bocor ke browser.
5. Deploy.

Buka `https://<frontend>.vercel.app` — halaman muncul, `/api/items` di-proxy ke backend.

---

## 4. Alur end-to-end (production)

```
browser
  │ https://<frontend>.vercel.app/api/items
  ▼
Next.js Route Handler (server, di Vercel)
  │ https://<backend>.vercel.app/api/items
  ▼
Express serverless function (di Vercel)
  │
  ▼
Prisma Client
  │ postgres://...pooler.neon.tech
  ▼
Neon Postgres (pooled)
```

Backend URL nggak pernah kelihatan di browser — semua request lewat proxy di Next.

---

## 5. Nambah resource baru

### Backend
1. Tambah model di [prisma/schema.prisma](backend/prisma/schema.prisma).
2. `npm run prisma:migrate` di lokal → `prisma migrate deploy` di production.
3. Duplikat 3 file: `models/item.model.js` → `<name>.model.js`, `controllers/items.controller.js` → `<name>s.controller.js`, `routes/items.routes.js` → `<name>s.routes.js`. Rename referensi.
4. Mount router di [src/server.js](backend/src/server.js).
5. Tambah test: copy `test/items.crud.test.js`, sesuaikan endpoint + DDL di `test/pg-server.js`.

### Frontend
1. Duplikat `app/api/items/` → `app/api/<name>/`.
2. Tambah helper client di [utils/api.js](frontend/utils/api.js).

---

## 6. Troubleshooting

| Gejala | Penyebab & fix |
|--------|----------------|
| `Can't reach database server` | `DATABASE_URL` salah / DB belum jalan / firewall. Cek `psql "<url>"` dari lokal. |
| `PrismaClientInitializationError` saat build Vercel | Prisma engine binary target salah. Cek `binaryTargets = ["native", "rhel-openssl-3.0.x"]` ada di `schema.prisma`. |
| Terlalu banyak connection ke Postgres | Pakai connection string **pooled** (Neon pooler / Supabase pgbouncer). Serverless function butuh pooling. |
| `unable to get local issuer certificate` saat `npm install` | Corporate MITM proxy. Set `NODE_TLS_REJECT_UNAUTHORIZED=0` hanya di lokal, atau konfig `NODE_EXTRA_CA_CERTS` ke CA bundle perusahaan. |
| Frontend dapat 500 dari `/api/items` | Cek log Vercel function backend. Client dapat pesan generic (`Internal server error`) — detail cuma di server log. |
| Vercel 504 timeout | Function timeout habis (10s hobby / 60s pro). Cek query lambat atau backend URL salah. |
| CORS error di browser | Backend `cors()` sekarang open, kalau di-restrict pastikan origin frontend Vercel di-whitelist. |

---

## 7. Ringkasan env var

| App | Env | Local (`.env` / `.env.local`) | Vercel dashboard |
|-----|-----|-------------------------------|------------------|
| backend | `DATABASE_URL` | Postgres lokal / Neon direct | Neon **pooled** |
| backend | `PORT` | `3001` (opsional) | — (di-set Vercel otomatis) |
| frontend | `API_BASE_URL` | `http://localhost:3001/api` | `https://<backend>.vercel.app/api` |
