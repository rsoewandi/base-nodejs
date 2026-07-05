"use client";

// Simple browser-side token storage. Kept in localStorage so it survives
// reloads. For a stricter setup, swap to httpOnly cookies + a session route.

const KEY = "auth.token";
const USER_KEY = "auth.user";

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(KEY);
}

export function getUser() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function setSession({ token, user }) {
  window.localStorage.setItem(KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("auth-change"));
}

export function clearSession() {
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("auth-change"));
}
