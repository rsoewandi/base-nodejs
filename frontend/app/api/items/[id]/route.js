const API_BASE_URL = process.env.API_BASE_URL + "/items";

export async function GET(_req, { params }) {
  const { id } = await params;
  const res = await fetch(`${API_BASE_URL}/${id}`, { cache: "no-store" });
  if (!res.ok) {
    return Response.json({ error: "Not found" }, { status: res.status });
  }
  return Response.json(await res.json());
}

export async function PUT(req, { params }) {
  const { id } = await params;
  const body = await req.json();
  const res = await fetch(`${API_BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    return Response.json({ error: "Failed to update" }, { status: res.status });
  }
  return Response.json(await res.json());
}

export async function DELETE(_req, { params }) {
  const { id } = await params;
  const res = await fetch(`${API_BASE_URL}/${id}`, { method: "DELETE" });
  if (!res.ok) {
    return Response.json({ error: "Failed to delete" }, { status: res.status });
  }
  return Response.json(await res.json());
}
