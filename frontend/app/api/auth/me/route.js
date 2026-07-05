const API = process.env.API_BASE_URL + "/auth/me";

export async function GET(req) {
  const res = await fetch(API, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      // Forward the browser's Authorization header to the backend.
      ...(req.headers.get("authorization")
        ? { Authorization: req.headers.get("authorization") }
        : {}),
    },
    cache: "no-store",
  });
  const data = await res.json();
  return Response.json(data, { status: res.status });
}
