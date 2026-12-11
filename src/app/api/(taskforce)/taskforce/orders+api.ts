import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { requireTaskforce } from "@/server/auth";
import { db } from "@/server/db";
import { orderDeclines, orders, taskforces } from "@/server/db/schema";
import { summaryColumns, withTaskforce } from "@/server/orders";

export async function GET(request: Request) {
  const caller = await requireTaskforce(request);
  if (caller instanceof Response) return caller;

  const scope = new URL(request.url).searchParams.get("scope");

  if (scope === "mine") {
    const rows = await db
      .select(summaryColumns)
      .from(orders)
      .leftJoin(taskforces, withTaskforce)
      .where(eq(orders.taskforceId, caller.taskforceId))
      .orderBy(desc(orders.createdAt))
      .limit(100);
    return Response.json(rows);
  }

  // Available: pending orders this taskforce has not passed on.
  const rows = await db
    .select(summaryColumns)
    .from(orders)
    .leftJoin(taskforces, withTaskforce)
    .leftJoin(
      orderDeclines,
      and(
        eq(orderDeclines.orderId, orders.id),
        eq(orderDeclines.taskforceId, caller.taskforceId),
      ),
    )
    .where(and(eq(orders.status, "pending"), isNull(orderDeclines.orderId)))
    .orderBy(asc(orders.createdAt))
    .limit(100);
  return Response.json(rows);
}
