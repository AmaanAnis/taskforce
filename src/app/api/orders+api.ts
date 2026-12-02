import { desc } from "drizzle-orm";
import { db } from "@/server/db";
import { orders } from "@/server/db/schema";
import { fail, readJson } from "@/server/http";
import { readOrder, summaryColumns } from "@/server/orders";

export async function GET() {
  const rows = await db
    .select(summaryColumns)
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(200);
  return Response.json(rows);
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("Request body must be valid JSON", 400);

  const { value, errors } = readOrder(body);
  if (Object.keys(errors).length > 0)
    return fail("Check the highlighted fields", 400, errors);

  try {
    const [order] = await db.insert(orders).values(value).returning();
    return Response.json(order, { status: 201 });
  } catch (e) {
    console.error(
      "Order insert failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return fail("Could not save the order. Try again.", 500);
  }
}
