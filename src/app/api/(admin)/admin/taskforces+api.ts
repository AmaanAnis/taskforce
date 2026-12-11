import { asc, eq } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { taskforces, users } from "@/server/db/schema";
import { fail, readJson, text } from "@/server/http";

export async function GET(request: Request) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;

  const activeOnly = new URL(request.url).searchParams.get("active") === "1";

  const rows = await db
    .select({
      id: taskforces.id,
      name: taskforces.name,
      phone: taskforces.phone,
      city: taskforces.city,
      active: taskforces.active,
      leaderId: taskforces.leaderId,
      leaderName: users.name,
      leaderEmail: users.email,
      createdAt: taskforces.createdAt,
    })
    .from(taskforces)
    .innerJoin(users, eq(taskforces.leaderId, users.id))
    .where(activeOnly ? eq(taskforces.active, true) : undefined)
    .orderBy(asc(taskforces.name));
  return Response.json(rows);
}

export async function POST(request: Request) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;

  const body = await readJson(request);
  if (!body) return fail("Request body must be valid JSON", 400);

  const name = text(body.name);
  const phone = text(body.phone) || null;
  const city = text(body.city) || null;
  const leaderId = text(body.leaderId);

  const fields: Record<string, string> = {};
  if (name.length < 2 || name.length > 80)
    fields.name = "Name must be 2 to 80 characters";
  if (phone && phone.length > 30)
    fields.phone = "Keep the phone under 30 characters";
  if (city && city.length > 80)
    fields.city = "Keep the city under 80 characters";
  if (!leaderId) fields.leaderId = "Choose the leader";
  if (Object.keys(fields).length > 0)
    return fail("Check the highlighted fields", 400, fields);

  const [leader] = await db
    .select({ role: users.role, disabled: users.disabled })
    .from(users)
    .where(eq(users.id, leaderId))
    .limit(1);
  if (!leader || leader.disabled || leader.role === "admin") {
    return fail("Choose an active, non-admin user", 400, {
      leaderId: "Choose an active, non-admin user",
    });
  }

  try {
    const [taskforce] = await db
      .insert(taskforces)
      .values({ name, phone, city, leaderId })
      .returning();
    try {
      await db
        .update(users)
        .set({ role: "taskforce" })
        .where(eq(users.id, leaderId));
    } catch (e) {
      await db.delete(taskforces).where(eq(taskforces.id, taskforce.id)); // undo
      throw e;
    }
    return Response.json(taskforce, { status: 201 });
  } catch (e) {
    const code = (e as { cause?: { code?: string } }).cause?.code;
    if (code === "23505") {
      return fail(
        "That name is taken, or this user already leads a taskforce.",
        409,
      );
    }
    console.error(
      "Taskforce create failed:",
      (e as { cause?: unknown }).cause ?? e,
    );
    return fail("Could not create the taskforce. Try again.", 500);
  }
}
