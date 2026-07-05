// Local dev Postgres backed by PGlite (WASM). Runs in-process, no Docker,
// no daemon. Data lives in ./.pgdata so it survives restarts of this script.
//
// Usage:  npm run dev:db
// Then in another terminal:  npm run dev

import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "..", ".pgdata");
const port = Number(process.env.DEV_DB_PORT) || 55432;

const db = new PGlite(dataDir);
await db.waitReady;

// Bootstrap schema (idempotent). Mirrors prisma/schema.prisma.
await db.exec(`
  CREATE TABLE IF NOT EXISTS "item" (
    "id"         BIGSERIAL PRIMARY KEY,
    "name"       VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS "user" (
    "id"            BIGSERIAL PRIMARY KEY,
    "email"         VARCHAR(255) NOT NULL UNIQUE,
    "password_hash" VARCHAR(255) NOT NULL,
    "created_at"    TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP
  );
`);

const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1" });
await server.start();

const url = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?schema=public`;
console.log(`\n  Dev Postgres ready (PGlite, data in ${dataDir})`);
console.log(`  DATABASE_URL=${url}\n`);

// Keep the process alive.
process.on("SIGINT", async () => {
  await server.stop();
  await db.close();
  process.exit(0);
});
