import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { orders, orderStatuses } from "@/server/db/schema";

const PHONE = /^\+?[0-9][0-9\s-]{6,19}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";
const notFound = () =>
  Response.json({ error: "Order not found" }, { status: 404 });

export async function GET(_request: Request, { id }: Record<string, string>) {
  if (!UUID.test(id)) return notFound();

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  if (!order) return notFound();
  return Response.json(order);
}

export async function PATCH(request: Request, { id }: Record<string, string>) {
  if (!UUID.test(id)) return notFound();

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json(
      { error: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  const [existing] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  if (!existing) return notFound();

  // Any field missing from the request keeps its current value.
  const pick = (key: string, current: string) =>
    key in body ? text(body[key]) : current;

  const next = {
    title: pick("title", existing.title),
    description: pick("description", existing.description),
    city: pick("city", existing.city),
    contactPhone: pick("contactPhone", existing.contactPhone),
    assignedTo: pick("assignedTo", existing.assignedTo ?? "") || null,
    statusNote: pick("statusNote", existing.statusNote ?? "") || null,
    status:
      "status" in body
        ? orderStatuses.find((s) => s === body.status)
        : existing.status,
  };

  const fields: Record<string, string> = {};
  if (next.title.length < 3 || next.title.length > 120) {
    fields.title = "Title must be 3 to 120 characters";
  }
  if (next.description.length < 10 || next.description.length > 2000) {
    fields.description = "Details must be 10 to 2000 characters";
  }
  if (next.city.length < 2 || next.city.length > 80) {
    fields.city = "Enter the city";
  }
  if (!PHONE.test(next.contactPhone)) {
    fields.contactPhone =
      "Enter a number with country code, like +44 7700 900123";
  }
  if (!next.status) fields.status = "Choose a valid status";
  if (next.assignedTo && next.assignedTo.length > 80) {
    fields.assignedTo = "Keep the name under 80 characters";
  }
  if (next.statusNote && next.statusNote.length > 500) {
    fields.statusNote = "Keep the note under 500 characters";
  }
  if (
    (next.status === "declined" || next.status === "cancelled") &&
    !next.statusNote
  ) {
    fields.statusNote = "Add a short reason";
  }
  if (Object.keys(fields).length > 0 || !next.status) {
    return Response.json(
      { error: "Check the highlighted fields", fields },
      { status: 400 },
    );
  }

  try {
    const [order] = await db
      .update(orders)
      .set({ ...next, status: next.status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return Response.json(order);
  } catch (e) {
    console.error(
      "Order update failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return Response.json(
      { error: "Could not save the changes. Try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { id }: Record<string, string>,
) {
  if (!UUID.test(id)) return notFound();

  const [deleted] = await db
    .delete(orders)
    .where(eq(orders.id, id))
    .returning({ id: orders.id });
  if (!deleted) return notFound();
  return Response.json({ ok: true });
}
