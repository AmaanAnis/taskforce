const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: string) => UUID_PATTERN.test(value);
export const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

export function fail(error: string, status: number, fields?: object) {
  return Response.json({ error, fields }, { status });
}

export const notFound = (what = "Order") => fail(`${what} not found`, 404);

export async function readJson(request: Request) {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
