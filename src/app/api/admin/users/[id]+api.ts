import { eq } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { taskforces, users } from "@/server/db/schema";
import { fail, notFound, readJson } from "@/server/http";
import { type Role, isRole } from "@/utils/roles";

export async function PATCH(request: Request, { id }: Record<string, string>) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;

  const body = await readJson(request);
  if (!body) return fail("Request body must be valid JSON", 400);
  if (id === caller.userId)
    return fail("You cannot change your own role or access.", 409);

  const patch: { role?: Role; disabled?: boolean } = {};

  if ("role" in body) {
    if (!isRole(body.role)) return fail("Unknown role", 400);
    if (body.role === "taskforce") {
      return fail(
        "Create a taskforce and choose this user as its leader instead.",
        409,
      );
    }
    const [leads] = await db
      .select({ id: taskforces.id })
      .from(taskforces)
      .where(eq(taskforces.leaderId, id))
      .limit(1);
    if (leads)
      return fail(
        "This user leads a taskforce. Replace the leader or delete the taskforce first.",
        409,
      );
    patch.role = body.role;
  }

  if ("disabled" in body) {
    if (typeof body.disabled !== "boolean")
      return fail("disabled must be true or false", 400);
    patch.disabled = body.disabled;
  }
  if (Object.keys(patch).length === 0) return fail("Nothing to change", 400);

  const [user] = await db
    .update(users)
    .set(patch)
    .where(eq(users.id, id))
    .returning({ id: users.id, role: users.role, disabled: users.disabled });
  return user ? Response.json(user) : notFound("User");
}
