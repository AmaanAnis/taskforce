import { db } from "@/db";
import { orders } from "@/db/schema";

const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{6,19}$/;

function readOrder(input: unknown) {
  const raw =
    typeof input === "object" && input !== null
      ? (input as Record<string, unknown>)
      : {};
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const value = {
    title: text(raw.title),
    description: text(raw.description),
    city: text(raw.city),
    contactPhone: text(raw.contactPhone),
  };

  const errors: Partial<Record<keyof typeof value, string>> = {};

  if (value.title.length < 3) errors.title = "Give your task a short title";
  else if (value.title.length > 120)
    errors.title = "Keep the title under 120 characters";

  if (value.description.length < 10) {
    errors.description = "Add a few details so we know what to do";
  } else if (value.description.length > 2000) {
    errors.description = "Keep the details under 2000 characters";
  }

  if (value.city.length < 2 || value.city.length > 80) {
    errors.city = "Enter the city in Pakistan";
  }

  if (!PHONE_PATTERN.test(value.contactPhone)) {
    errors.contactPhone =
      "Enter a number with country code, like +44 7700 900123";
  }

  return { value, errors };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  const { value, errors } = readOrder(body);
  if (Object.keys(errors).length > 0) {
    return Response.json(
      { error: "Check the highlighted fields", fields: errors },
      { status: 400 },
    );
  }
  try {
    const [order] = await db.insert(orders).values(value).returning();
    return Response.json(order, { status: 201 });
  } catch (e) {
    console.error(
      "Order insert failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return Response.json(
      { error: "Could not save your order. Try again." },
      { status: 500 },
    );
  }
}
