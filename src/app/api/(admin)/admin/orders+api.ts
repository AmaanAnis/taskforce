import { desc } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { orders, taskforces } from "@/server/db/schema";
import { summaryColumns, withTaskforce } from "@/server/orders";

export async function GET(request: Request) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;
  const rows = await db
    .select(summaryColumns)
    .from(orders)
    .leftJoin(taskforces, withTaskforce)
    .orderBy(desc(orders.createdAt))
    .limit(200);
  return Response.json(rows);
}
