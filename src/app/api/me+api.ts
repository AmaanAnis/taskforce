import { eq } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { taskforces, users } from "@/server/db/schema";
import { roles } from "@/utils/roles";

export async function POST(request: Request) {
  const caller = await requireRole(request, roles);
  if (caller instanceof Response) return caller;

  const [me] = await db
    .update(users)
    .set({ lastSeenAt: new Date() })
    .where(eq(users.id, caller.userId))
    .returning({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
    });

  let taskforce: { id: string; name: string } | null = null;
  if (caller.taskforceId) {
    const [row] = await db
      .select({ id: taskforces.id, name: taskforces.name })
      .from(taskforces)
      .where(eq(taskforces.id, caller.taskforceId))
      .limit(1);
    taskforce = row ?? null;
  }
  return Response.json({ ...me, taskforce });
}
