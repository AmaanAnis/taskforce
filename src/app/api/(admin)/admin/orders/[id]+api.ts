import { and, eq } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { orderDeclines, orders, taskforces } from "@/server/db/schema";
import { fail, isUuid, notFound, readJson, text } from "@/server/http";
import { readOrder } from "@/server/orders";

export async function PATCH(request: Request, { id }: Record<string, string>) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;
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

  let taskforceId = existing.taskforceId;
  if ("taskforceId" in body) {
    const wanted = text(body.taskforceId);
    if (!wanted) {
      taskforceId = null;
    } else {
      const [target] = await db
        .select({ id: taskforces.id })
        .from(taskforces)
        .where(and(eq(taskforces.id, wanted), eq(taskforces.active, true)))
        .limit(1);
      if (!target) {
        return fail("Choose an active taskforce", 400, {
          taskforceId: "Choose an active taskforce",
        });
      }
      taskforceId = wanted;
    }
  }

  // Assigning a pending order counts as accepting it.
  let status = value.status;
  if (
    !("status" in body) &&
    taskforceId &&
    taskforceId !== existing.taskforceId &&
    existing.status === "pending"
  ) {
    status = "accepted";
  }
  // Reopening an order starts it fresh: unassigned, with earlier passes cleared.
  const reopened = status === "pending" && existing.status !== "pending";
  if (status === "pending") taskforceId = null;

  try {
    const order = await db.transaction(async (tx) => {
      if (reopened)
        await tx.delete(orderDeclines).where(eq(orderDeclines.orderId, id));

      const [updated] = await tx
        .update(orders)
        .set({ ...value, status, taskforceId, updatedAt: new Date() })
        .where(eq(orders.id, id))
        .returning({ id: orders.id });
      return updated;
    });
    return Response.json(order);
  } catch (e) {
    console.error(
      "Order update failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return fail("Could not save the changes. Try again.", 500);
  }
}

export async function DELETE(request: Request, { id }: Record<string, string>) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;
  if (!isUuid(id)) return notFound();

  const [deleted] = await db
    .delete(orders)
    .where(eq(orders.id, id))
    .returning({ id: orders.id });
  return deleted ? Response.json({ ok: true }) : notFound();
}
