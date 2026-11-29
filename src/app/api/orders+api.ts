import { desc } from "drizzle-orm";
import { db } from "@/server/db";
import { orders } from "@/server/db/schema";

const PHONE = /^\+?[0-9][0-9\s-]{6,19}$/;
const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

export async function GET() {
  const rows = await db
    .select({
      id: orders.id,
      title: orders.title,
      city: orders.city,
      status: orders.status,
      assignedTo: orders.assignedTo,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(200);
  return Response.json(rows);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json(
      { error: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  const input = {
    title: text(body.title),
    description: text(body.description),
    city: text(body.city),
    contactPhone: text(body.contactPhone),
  };

  const fields: Record<string, string> = {};
  if (input.title.length < 3 || input.title.length > 120) {
    fields.title = "Title must be 3 to 120 characters";
  }
  if (input.description.length < 10 || input.description.length > 2000) {
    fields.description = "Details must be 10 to 2000 characters";
  }
  if (input.city.length < 2 || input.city.length > 80) {
    fields.city = "Enter the city";
  }
  if (!PHONE.test(input.contactPhone)) {
    fields.contactPhone =
      "Enter a number with country code, like +44 7700 900123";
  }
  if (Object.keys(fields).length > 0) {
    return Response.json(
      { error: "Check the highlighted fields", fields },
      { status: 400 },
    );
  }

  try {
    const [order] = await db.insert(orders).values(input).returning();
    return Response.json(order, { status: 201 });
  } catch (e) {
    console.error(
      "Order insert failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return Response.json(
      { error: "Could not save the order. Try again." },
      { status: 500 },
    );
  }
}
