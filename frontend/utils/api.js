// Client-side fetch helpers hitting the internal /app/api proxy routes.
// Throws on non-2xx so the UI can render an error state.

import { getToken } from "./auth";

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle(res) {
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) msg = body.error;
    } catch {
      /* ignore non-JSON body */
    }
    throw new Error(msg);
  }
  return res.json();
}

export async function fetchItems(params = {}) {
  const search = new URLSearchParams(params).toString();
  const res = await fetch(`/api/items${search ? `?${search}` : ""}`, {
    cache: "no-store",
    headers: { ...authHeaders() },
  });
  return handle(res);
}

export async function createItem(body) {
  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  });
  return handle(res);
}

export async function updateItem(id, body) {
  const res = await fetch(`/api/items/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  });
  return handle(res);
}

export async function deleteItem(id) {
  const res = await fetch(`/api/items/${id}`, {
    method: "DELETE",
    headers: { ...authHeaders() },
  });
  return handle(res);
}

// --- auth ---

export async function register(email, password) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handle(res);
}

export async function login(email, password) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handle(res);
}

export async function fetchMe() {
  const res = await fetch("/api/auth/me", {
    cache: "no-store",
    headers: { ...authHeaders() },
  });
  return handle(res);
}
