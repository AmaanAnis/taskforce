import { eq } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { orderDeclines, orders, taskforces, users } from "@/server/db/schema";
import { isUuid, notFound } from "@/server/http";
import { withTaskforce } from "@/server/orders";
import { roles } from "@/utils/roles";

export async function GET(request: Request, { id }: Record<string, string>) {
  const caller = await requireRole(request, roles);
  if (caller instanceof Response) return caller;
  if (!isUuid(id)) return notFound();

  const [row] = await db
    .select({
      id: orders.id,
      title: orders.title,
      description: orders.description,
      city: orders.city,
      contactPhone: orders.contactPhone,
      status: orders.status,
      statusNote: orders.statusNote,
      customerId: orders.customerId,
      taskforceId: orders.taskforceId,
      taskforceName: taskforces.name,
      createdAt: orders.createdAt,
      updatedAt: orders.updatedAt,
    })
    .from(orders)
    .leftJoin(taskforces, withTaskforce)
    .where(eq(orders.id, id))
    .limit(1);
  if (!row) return notFound();

  const allowed =
    caller.role === "admin" ||
    (caller.role === "customer" && row.customerId === caller.userId) ||
    (caller.role === "taskforce" &&
      caller.taskforceId !== null &&
      (row.status === "pending" || row.taskforceId === caller.taskforceId));
  if (!allowed) return notFound(); // do not reveal that the order exists

  let customerName: string | null = null;
  if (caller.role !== "customer" && row.customerId) {
    const [customer] = await db
      .select({ name: users.name, email: users.email })
      .from(users)
      .where(eq(users.id, row.customerId))
      .limit(1);
    customerName = customer?.name ?? customer?.email ?? null;
  }

  let declines:
    { taskforceName: string; reason: string; createdAt: Date }[] | undefined;
  if (caller.role === "admin") {
    declines = await db
      .select({
        taskforceName: taskforces.name,
        reason: orderDeclines.reason,
        createdAt: orderDeclines.createdAt,
      })
      .from(orderDeclines)
      .innerJoin(taskforces, eq(orderDeclines.taskforceId, taskforces.id))
      .where(eq(orderDeclines.orderId, id));
  }

  const { customerId, ...rest } = row;
  return Response.json({
    ...rest,
    customerName,
    ...(caller.role === "admin" ? { customerId, declines } : {}),
  });
}
