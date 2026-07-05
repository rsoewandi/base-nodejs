const API_BASE_URL = process.env.API_BASE_URL + "/items";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const url = new URL(API_BASE_URL);
  searchParams.forEach((value, key) => url.searchParams.set(key, value));

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    return Response.json({ error: "Failed to fetch" }, { status: res.status });
  }
  return Response.json(await res.json());
}

export async function POST(req) {
  const body = await req.json();
  const res = await fetch(API_BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    return Response.json({ error: "Failed to create" }, { status: res.status });
  }
  return Response.json(await res.json(), { status: 201 });
}
