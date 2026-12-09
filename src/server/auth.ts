import { createClerkClient } from "@clerk/backend";
import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { taskforces, users } from "@/server/db/schema";
import { type Role } from "@/utils/roles";

const secretKey = process.env.CLERK_SECRET_KEY;
if (!secretKey)
  throw new Error("Add CLERK_SECRET_KEY to the server environment");
const clerk = createClerkClient({ secretKey });

export type Caller = {
  userId: string;
  role: Role;
  disabled: boolean;
  taskforceId: string | null;
};

async function ensureUser(userId: string) {
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (existing) return existing;
  const clerkUser = await clerk.users.getUser(userId);
  const email = clerkUser.primaryEmailAddress?.emailAddress ?? null;
  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null;
  const [created] = await db
    .insert(users)
    .values({ id: userId, email, name, imageUrl: clerkUser.imageUrl })
    .onConflictDoNothing()
    .returning();
  if (created) return created;
  const [raced] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!raced) throw new Error("Could not create the user profile");
  return raced;
}

export async function getCaller(request: Request): Promise<Caller | null> {
  const state = await clerk.authenticateRequest(request);
  if (!state.isAuthenticated) return null;
  const userId = state.toAuth()?.userId;
  if (!userId) return null;
  const user = await ensureUser(userId);
  let taskforceId: string | null = null;
  if (user.role === "taskforce") {
    const [taskforce] = await db
      .select({ id: taskforces.id })
      .from(taskforces)
      .where(and(eq(taskforces.leaderId, userId), eq(taskforces.active, true)))
      .limit(1);
    taskforceId = taskforce?.id ?? null;
  }
  return { userId, role: user.role, disabled: user.disabled, taskforceId };
}

export async function requireRole(
  request: Request,
  allowed: readonly Role[],
): Promise<Caller | Response> {
  const caller = await getCaller(request);
  if (!caller)
    return Response.json({ error: "Sign in is required." }, { status: 401 });
  if (caller.disabled)
    return Response.json(
      { error: "This account is disabled." },
      { status: 403 },
    );
  if (!allowed.includes(caller.role))
    return Response.json(
      { error: "You do not have access to this." },
      { status: 403 },
    );
  return caller;
}

export async function requireTaskforce(
  request: Request,
): Promise<(Caller & { taskforceId: string }) | Response> {
  const caller = await requireRole(request, ["taskforce"]);
  if (caller instanceof Response) return caller;
  if (!caller.taskforceId)
    return Response.json(
      { error: "Your taskforce is not active. Contact the admin." },
      { status: 403 },
    );
  return { ...caller, taskforceId: caller.taskforceId };
}
