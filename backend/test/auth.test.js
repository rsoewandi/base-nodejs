import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { startTestPostgres } from "./pg-server.js";

let pg;
let app;

before(async () => {
  pg = await startTestPostgres({ port: 55433 });
  process.env.DATABASE_URL = pg.url;
  process.env.JWT_SECRET = "test-secret";
  process.env.VERCEL = "1";
  ({ default: app } = await import("../src/server.js"));
});

after(async () => {
  await pg.stop();
});

beforeEach(async () => {
  await pg.reset();
});

const creds = { email: "user@example.com", password: "hunter22" };

test("POST /api/auth/register creates user + returns token", async () => {
  const res = await request(app).post("/api/auth/register").send(creds);
  assert.equal(res.status, 201);
  assert.ok(res.body.token, "token should be present");
  assert.equal(res.body.user.email, creds.email);
  assert.ok(!("password_hash" in res.body.user), "must not leak hash");
});

test("register rejects short passwords", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ email: "a@b.co", password: "12" });
  assert.equal(res.status, 400);
});

test("duplicate email -> 409", async () => {
  await request(app).post("/api/auth/register").send(creds);
  const res = await request(app).post("/api/auth/register").send(creds);
  assert.equal(res.status, 409);
});

test("login with wrong password -> 401 generic", async () => {
  await request(app).post("/api/auth/register").send(creds);
  const res = await request(app)
    .post("/api/auth/login")
    .send({ ...creds, password: "wrong" });
  assert.equal(res.status, 401);
  assert.equal(res.body.error, "Invalid credentials");
});

test("login unknown user -> same 401 (no user enumeration)", async () => {
  const res = await request(app).post("/api/auth/login").send(creds);
  assert.equal(res.status, 401);
  assert.equal(res.body.error, "Invalid credentials");
});

test("full auth flow: register -> login -> /me", async () => {
  await request(app).post("/api/auth/register").send(creds);

  const login = await request(app).post("/api/auth/login").send(creds);
  assert.equal(login.status, 200);
  const token = login.body.token;

  const me = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.email, creds.email);
});

test("GET /api/auth/me without token -> 401", async () => {
  const res = await request(app).get("/api/auth/me");
  assert.equal(res.status, 401);
});

test("GET /api/auth/me with bad token -> 401", async () => {
  const res = await request(app)
    .get("/api/auth/me")
    .set("Authorization", "Bearer nonsense");
  assert.equal(res.status, 401);
});

test("items stay public — GET/POST works without token", async () => {
  const list = await request(app).get("/api/items");
  assert.equal(list.status, 200);

  const created = await request(app)
    .post("/api/items")
    .send({ name: "public-item" });
  assert.equal(created.status, 201);
});
