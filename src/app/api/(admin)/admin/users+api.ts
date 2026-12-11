import { and, desc, eq, ilike, inArray, isNull, or } from "drizzle-orm";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { taskforces, users } from "@/server/db/schema";
import { isRole } from "@/utils/roles";

export async function GET(request: Request) {
  const caller = await requireRole(request, ["admin"]);
  if (caller instanceof Response) return caller;

  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "").trim();
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const candidates = params.get("candidates") === "1"; // could become a leader

  const roleParam = params.get("role");
  const role = isRole(roleParam) ? roleParam : undefined;
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      disabled: users.disabled,
      taskforceName: taskforces.name,
      taskforceId: taskforces.id,
      lastSeenAt: users.lastSeenAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .leftJoin(taskforces, eq(taskforces.leaderId, users.id))
    .where(
      and(
        candidates
          ? and(
              inArray(users.role, ["customer", "taskforce"]),
              eq(users.disabled, false),
              isNull(taskforces.id),
            )
          : undefined,
        q
          ? or(ilike(users.name, pattern), ilike(users.email, pattern))
          : undefined,
        role ? eq(users.role, role) : undefined,
      ),
    )
    .orderBy(desc(users.createdAt))
    .limit(200);
  return Response.json(rows);
}
