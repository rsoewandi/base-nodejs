const API = process.env.API_BASE_URL + "/auth/register";

export async function POST(req) {
  const body = await req.json();
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return Response.json(data, { status: res.status });
}
