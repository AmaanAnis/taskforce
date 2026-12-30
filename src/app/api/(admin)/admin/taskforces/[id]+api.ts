import { and, eq } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { orderDeclines, orders, taskforces, users } from "@/server/db/schema";
import { fail, isUuid, notFound, readJson, text } from "@/server/http";

export async function PATCH(request: Request, { id }: Record<string, string>) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;
  if (!isUuid(id)) return notFound("Taskforce");

  const body = await readJson(request);
  if (!body) return fail("Request body must be valid JSON", 400);

  const [existing] = await db
    .select()
    .from(taskforces)
    .where(eq(taskforces.id, id))
    .limit(1);
  if (!existing) return notFound("Taskforce");

  const name = "name" in body ? text(body.name) : existing.name;
  const phone = "phone" in body ? text(body.phone) || null : existing.phone;
  const city = "city" in body ? text(body.city) || null : existing.city;
  const active =
    typeof body.active === "boolean" ? body.active : existing.active;
  const newLeaderId = text(body.leaderId);

  const fields: Record<string, string> = {};
  if (name.length < 2 || name.length > 80)
    fields.name = "Name must be 2 to 80 characters";
  if (phone && phone.length > 30)
    fields.phone = "Keep the phone under 30 characters";
  if (city && city.length > 80)
    fields.city = "Keep the city under 80 characters";

  if (newLeaderId && newLeaderId !== existing.leaderId) {
    const [leader] = await db
      .select({ role: users.role, disabled: users.disabled })
      .from(users)
      .where(eq(users.id, newLeaderId))
      .limit(1);
    if (!leader || leader.disabled || leader.role === "admin") {
      fields.leaderId = "Choose an active, non-admin user";
    }
  }
  if (Object.keys(fields).length > 0)
    return fail("Check the highlighted fields", 400, fields);

  try {
    const leaderId = newLeaderId || existing.leaderId;
    const taskforce = await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(taskforces)
        .set({ name, phone, city, active, leaderId })
        .where(eq(taskforces.id, id))
        .returning();

      if (leaderId !== existing.leaderId) {
        await tx
          .update(users)
          .set({ role: "customer" })
          .where(eq(users.id, existing.leaderId));
        await tx
          .update(users)
          .set({ role: "taskforce" })
          .where(eq(users.id, leaderId));
      }
      return updated;
    });
    return Response.json(taskforce);
  } catch (e) {
    const code = (e as { cause?: { code?: string } }).cause?.code;
    if (code === "23505")
      return fail(
        "That name is taken, or that user already leads a taskforce.",
        409,
      );
    console.error(
      "Taskforce update failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return fail("Could not save the taskforce. Try again.", 500);
  }
}

export async function DELETE(request: Request, { id }: Record<string, string>) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;
  if (!isUuid(id)) return notFound("Taskforce");

  const result = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(taskforces)
      .where(eq(taskforces.id, id))
      .limit(1);
    if (!existing) return "not_found" as const;

    const [used] = await tx
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.taskforceId, id))
      .limit(1);
    if (used) return "in_use" as const;

    await tx.delete(orderDeclines).where(eq(orderDeclines.taskforceId, id));
    await tx.delete(taskforces).where(eq(taskforces.id, id));
    await tx
      .update(users)
      .set({ role: "customer" })
      .where(and(eq(users.id, existing.leaderId), eq(users.role, "taskforce")));
    return "deleted" as const;
  });

  if (result === "not_found") return notFound("Taskforce");
  if (result === "in_use")
    return fail("This taskforce has orders. Deactivate it instead.", 409);
  return Response.json({ ok: true });
}
