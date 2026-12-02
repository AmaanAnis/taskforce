import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orders } from "@/server/db/schema";
import { fail, isUuid, notFound, readJson } from "@/server/http";
import { clearedLocation, isActive, readOrder } from "@/server/orders";

export async function GET(_request: Request, { id }: Record<string, string>) {
  if (!isUuid(id)) return notFound();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  return order ? Response.json(order) : notFound();
}

export async function PATCH(request: Request, { id }: Record<string, string>) {
  if (!isUuid(id)) return notFound();

  const body = await readJson(request);
  if (!body) return fail("Request body must be valid JSON", 400);

  const [existing] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  if (!existing) return notFound();

  const { value, errors } = readOrder(body, existing);
  if (Object.keys(errors).length > 0)
    return fail("Check the highlighted fields", 400, errors);

  try {
    const [order] = await db
      .update(orders)
      .set({
        ...value,
        ...(isActive(value.status) ? {} : clearedLocation),
        updatedAt: new Date(),
      })
      .where(eq(orders.id, id))
      .returning();
    return Response.json(order);
  } catch (e) {
    console.error(
      "Order update failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return fail("Could not save the changes. Try again.", 500);
  }
}

export async function DELETE(
  _request: Request,
  { id }: Record<string, string>,
) {
  if (!isUuid(id)) return notFound();
  const [deleted] = await db
    .delete(orders)
    .where(eq(orders.id, id))
    .returning({ id: orders.id });
  return deleted ? Response.json({ ok: true }) : notFound();
}
