import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { startTestPostgres } from "./pg-server.js";

let pg;
let app;

before(async () => {
  pg = await startTestPostgres();
  // DATABASE_URL must be set BEFORE importing anything that reads it
  // (prisma client, dotenv, etc.).
  process.env.DATABASE_URL = pg.url;
  // Prevent server.js from binding a real TCP port during test —
  // supertest attaches to the express app on an ephemeral port itself.
  process.env.VERCEL = "1";

  ({ default: app } = await import("../src/server.js"));
});

after(async () => {
  await pg.stop();
});

beforeEach(async () => {
  await pg.reset();
});

test("GET /api/health -> ok", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: "ok" });
});

test("GET /api/items on empty DB -> []", async () => {
  const res = await request(app).get("/api/items");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, []);
});

test("POST /api/items creates a row", async () => {
  const res = await request(app)
    .post("/api/items")
    .send({ name: "widget" });

  assert.equal(res.status, 201);
  assert.equal(res.body.name, "widget");
  assert.ok(res.body.id, "id should be present");
  assert.ok(res.body.created_at, "created_at should be present");
});

test("full CRUD lifecycle", async () => {
  // CREATE
  const created = await request(app)
    .post("/api/items")
    .send({ name: "first" });
  assert.equal(created.status, 201);
  const id = created.body.id;

  // READ (list)
  const list = await request(app).get("/api/items");
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 1);
  assert.equal(list.body[0].name, "first");

  // READ (single)
  const one = await request(app).get(`/api/items/${id}`);
  assert.equal(one.status, 200);
  assert.equal(one.body.name, "first");

  // UPDATE
  const updated = await request(app)
    .put(`/api/items/${id}`)
    .send({ name: "renamed" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.name, "renamed");

  // DELETE
  const del = await request(app).delete(`/api/items/${id}`);
  assert.equal(del.status, 200);
  assert.deepEqual(del.body, { message: "Deleted" });

  // Verify gone
  const after = await request(app).get(`/api/items/${id}`);
  assert.equal(after.status, 404);
});

test("GET /api/items/:id (unknown) -> 404", async () => {
  const res = await request(app).get("/api/items/99999");
  assert.equal(res.status, 404);
});

test("POST /api/items with bad body -> 400 (generic message, no leak)", async () => {
  const res = await request(app).post("/api/items").send({});
  assert.equal(res.status, 400);
  assert.equal(res.body.error, "Bad request");
  // Confirm we don't leak the underlying Prisma error text.
  assert.ok(!/prisma|column|argument/i.test(JSON.stringify(res.body)));
});
