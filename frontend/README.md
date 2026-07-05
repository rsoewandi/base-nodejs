# Frontend Base

Next.js 15 (App Router) + Tailwind v4 skeleton. Comes with a proxy pattern: browser hits `/api/items` (Next Route Handler), which forwards to the backend at `NEXT_PUBLIC_API_BASE_URL`.

## Structure

```
app/
  layout.js
  page.js
  globals.css
  api/
    items/
      route.js          # GET (list) + POST (create)
      [id]/
        route.js        # GET/PUT/DELETE by id
utils/
  api.js                # client-side fetch helpers
```

## Quick start

```powershell
cp .env.example .env.local   # set NEXT_PUBLIC_API_BASE_URL
npm install
npm run dev                  # http://localhost:3000
```

## Add a new resource

1. Duplicate `app/api/items/` → `app/api/<name>/` and rename references.
2. Add matching helpers to `utils/api.js`.
3. Consume from a client component with the helpers.
