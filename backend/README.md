# Backend Base

Express + Prisma (PostgreSQL) skeleton. One sample table (`item`) and a full CRUD wiring you can duplicate for new resources.

## Structure

```
src/
  server.js                # entry — mounts routes
  config/
    db.js                  # raw pg pool (optional)
    prisma.js              # Prisma client + BigInt serializer
  routes/
    items.routes.js        # sample resource routes
  controllers/
    items.controller.js
  models/
    item.model.js
prisma/
  schema.prisma            # sample `item` model
```

## Quick start

```powershell
cp .env.example .env       # fill DATABASE_URL
npm install
npx prisma db push --accept-data-loss
npm run prisma:migrate     # creates the `item` table
npm run dev                # http://localhost:3001/api/health
```

## Add a new resource

1. Add the model in `prisma/schema.prisma` → `npm run prisma:migrate`.
2. Copy `models/item.model.js`, `controllers/items.controller.js`, `routes/items.routes.js` and rename.
3. Mount the router in `src/server.js`.
