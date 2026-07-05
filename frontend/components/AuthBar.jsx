"use client";

import { useEffect, useState } from "react";
import { login, register } from "@/utils/api";
import { getUser, setSession, clearSession } from "@/utils/auth";

export default function AuthBar() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setUser(getUser());
    const sync = () => setUser(getUser());
    window.addEventListener("auth-change", sync);
    return () => window.removeEventListener("auth-change", sync);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const fn = mode === "login" ? login : register;
      const data = await fn(email, password);
      setSession(data);
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err.message || "Auth failed");
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    clearSession();
  }

  if (user) {
    return (
      <div className="mx-auto mb-6 flex max-w-3xl items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <div className="text-sm">
          <span className="text-gray-500">Signed in as</span>{" "}
          <span className="font-semibold text-emerald-800">{user.email}</span>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-md border border-emerald-300 bg-white px-3 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto mb-6 max-w-3xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">
          {mode === "login" ? "Login" : "Register"}
        </h2>
        <button
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError(null);
          }}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
        >
          {mode === "login"
            ? "Belum punya akun? Register"
            : "Sudah punya akun? Login"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          disabled={submitting}
        />
        <input
          type="password"
          required
          minLength={mode === "register" ? 6 : undefined}
          placeholder={mode === "register" ? "Password (min 6)" : "Password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          disabled={submitting}
        />
        <button
          type="submit"
          disabled={submitting || !email || !password}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {submitting ? "..." : mode === "login" ? "Login" : "Register"}
        </button>
      </form>

      {error && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
