"use client";

import { useEffect, useState } from "react";
import { fetchItems, createItem, deleteItem } from "@/utils/api";

export default function ItemsView() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function load() {
    try {
      setError(null);
      setLoading(true);
      setItems(await fetchItems());
    } catch (err) {
      setError(err.message || "Gagal memuat items");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    try {
      await createItem({ name: trimmed });
      setName("");
      await load();
    } catch (err) {
      setError(err.message || "Gagal menambah item");
      setSubmitting(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setError(null);
    try {
      await deleteItem(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch (err) {
      setError(err.message || "Gagal menghapus item");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <h1 className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-4xl font-bold text-transparent">
          Items
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Kelola item yang tersimpan di backend.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mb-6 flex gap-2 rounded-xl border border-gray-200 bg-white p-2 shadow-sm"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama item baru..."
          className="flex-1 rounded-lg border-0 bg-transparent px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-0"
          disabled={submitting}
          maxLength={255}
        />
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
        >
          {submitting ? "Menambahkan..." : "Tambah"}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span className="font-semibold">Error:</span>
          <span>{error}</span>
          <button
            onClick={load}
            className="ml-auto rounded px-2 py-0.5 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="mt-3 text-sm text-gray-500">Memuat items...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-16 text-center">
          <p className="text-gray-500">Belum ada item.</p>
          <p className="mt-1 text-xs text-gray-400">
            Tambahkan item pertama lewat form di atas.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((it) => (
            <li
              key={it.id}
              className="group relative flex items-start justify-between overflow-hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-gray-900">
                  {it.name}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  <span className="font-mono">#{it.id}</span>
                  {it.created_at && (
                    <> · {new Date(it.created_at).toLocaleString("id-ID")}</>
                  )}
                </p>
              </div>
              <button
                onClick={() => handleDelete(it.id)}
                disabled={deletingId === it.id}
                className="ml-3 rounded-md border border-transparent px-2 py-1 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                aria-label={`Hapus ${it.name}`}
              >
                {deletingId === it.id ? "..." : "Hapus"}
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-8 text-center text-xs text-gray-400">
        {items.length} item{items.length === 1 ? "" : "s"} dimuat dari backend
      </footer>
    </div>
  );
}
