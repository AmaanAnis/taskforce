import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { requireTaskforce } from "@/server/auth";
import { db } from "@/server/db";
import { orderDeclines, orders, taskforces } from "@/server/db/schema";
import { fail, isUuid, notFound, readJson, text } from "@/server/http";

// Accept an order, or pass on it.
export async function POST(request: Request, { id }: Record<string, string>) {
  const caller = await requireTaskforce(request);
  if (caller instanceof Response) return caller;
  if (!isUuid(id)) return notFound();

  const body = await readJson(request);

  if (body?.action === "accept") {
    const [taken] = await db
      .update(orders)
      .set({
        status: "accepted",
        taskforceId: caller.taskforceId,
        updatedAt: new Date(),
      })
      .where(and(eq(orders.id, id), eq(orders.status, "pending")))
      .returning({ id: orders.id });
    return taken
      ? Response.json({ ok: true })
      : fail("This order is no longer pending.", 409);
  }

  if (body?.action === "decline") {
    const reason = text(body.reason);
    if (reason.length < 5 || reason.length > 500) {
      return fail("Add a reason", 400, {
        reason: "Give a reason of 5 to 500 characters",
      });
    }

    const result = await db.transaction(async (tx) => {
      const [order] = await tx
        .select({ status: orders.status })
        .from(orders)
        .where(eq(orders.id, id))
        .limit(1);
      if (!order) return "not_found" as const;
      if (order.status !== "pending") return "not_pending" as const;

      await tx
        .insert(orderDeclines)
        .values({ orderId: id, taskforceId: caller.taskforceId, reason })
        .onConflictDoNothing();

      // If every active taskforce has passed, close the order for the customer.
      const [left] = await tx
        .select({ remaining: sql<number>`count(*)::int` })
        .from(taskforces)
        .leftJoin(
          orderDeclines,
          and(
            eq(orderDeclines.taskforceId, taskforces.id),
            eq(orderDeclines.orderId, id),
          ),
        )
        .where(and(eq(taskforces.active, true), isNull(orderDeclines.orderId)));

      if (left?.remaining === 0) {
        await tx
          .update(orders)
          .set({
            status: "declined",
            statusNote: "No taskforce was able to take this order.",
            updatedAt: new Date(),
          })
          .where(and(eq(orders.id, id), eq(orders.status, "pending")));
      }
      return "ok" as const;
    });

    if (result === "not_found") return notFound();
    if (result === "not_pending")
      return fail("This order is no longer pending.", 409);
    return Response.json({ ok: true });
  }

  return fail("Unknown action", 400);
}

// Move your taskforce's own order forward.
export async function PATCH(request: Request, { id }: Record<string, string>) {
  const caller = await requireTaskforce(request);
  if (caller instanceof Response) return caller;
  if (!isUuid(id)) return notFound();

  const body = await readJson(request);
  const status = body?.status;
  const note = text(body?.statusNote) || null;
  if (status !== "in_progress" && status !== "completed") {
    return fail("You can set In progress or Completed", 400, {
      status: "Choose In progress or Completed",
    });
  }
  if (note && note.length > 500)
    return fail("Keep the note under 500 characters", 400, {
      statusNote: "Too long",
    });

  const [updated] = await db
    .update(orders)
    .set({
      status,
      ...(note ? { statusNote: note } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(orders.id, id),
        eq(orders.taskforceId, caller.taskforceId),
        inArray(orders.status, ["accepted", "in_progress"]),
      ),
    )
    .returning({ id: orders.id });

  return updated
    ? Response.json({ ok: true })
    : fail("This is not one of your open orders.", 409);
}
